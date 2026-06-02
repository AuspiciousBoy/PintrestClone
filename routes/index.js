var express = require('express');
var router = express.Router();
const localStrategy = require("passport-local");
const passport = require("passport");
const User = require("./users");
const Pin = require("../models/Pin");

passport.use(new localStrategy(User.authenticate()));

function isLoggedIn(req, res, next) {
  if(req.isAuthenticated()) {
    return next();
  }
  res.redirect("/");
}

/* GET home page */
router.get('/', async function(req, res, next) {
  try {
    const pins = await Pin.find().populate("owner", "username profilePic").sort({ createdAt: -1 });
    const user = req.user ? await User.findById(req.user._id) : null;
    res.render('index', { pins, user, isLoggedIn: req.isAuthenticated(), error: null, showAuth: null });
  } catch(err) {
    console.log(err);
    res.render('index', { pins: [], user: null, isLoggedIn: false, error: null, showAuth: null });
  }
});

/* GET profile page */
router.get("/profile", isLoggedIn, async function(req, res) {
  try {
    const user = await User.findById(req.user._id).populate("pins");
    const userPins = await Pin.find({ owner: req.user._id });
    res.render("profile", { user, pins: userPins });
  } catch(err) {
    console.log(err);
    res.render("profile", { user: req.user, pins: [] });
  }
});

/* GET user profile by username */
router.get("/user/:username", async function(req, res) {
  try {
    const user = await User.findOne({ username: req.params.username }).populate("pins");
    const userPins = await Pin.find({ owner: user._id });
    res.render("userprofile", { user, pins: userPins, isLoggedIn: req.isAuthenticated(), currentUser: req.user });
  } catch(err) {
    res.status(404).render("error");
  }
});

/* POST register */
router.post("/register", async function(req, res) {
  try {
    const { username, email, password } = req.body;
    const user = new User({ username, email });
    User.register(user, password, async function(err, registeredUser) {
      if(err) {
        console.log(err);
        const pins = await Pin.find().populate("owner", "username profilePic").sort({ createdAt: -1 });
        return res.render("index", { pins, user: null, isLoggedIn: false, error: err.message, showAuth: 'register' });
      }
      passport.authenticate("local")(req, res, function() {
        res.redirect("/profile");
      });
    });
  } catch(err) {
    const pins = await Pin.find().populate("owner", "username profilePic").sort({ createdAt: -1 });
    res.render("index", { pins, user: null, isLoggedIn: false, error: err.message, showAuth: 'register' });
  }
});

/* POST login */
router.post("/login", function(req, res, next) {
  passport.authenticate("local", async function(err, user, info) {
    if(err) {
      console.log(err);
      const pins = await Pin.find().populate("owner", "username profilePic").sort({ createdAt: -1 });
      return res.render("index", { pins, user: null, isLoggedIn: false, error: "Login failed. Please try again.", showAuth: 'login' });
    }
    if(!user) {
      const pins = await Pin.find().populate("owner", "username profilePic").sort({ createdAt: -1 });
      return res.render("index", { pins, user: null, isLoggedIn: false, error: info ? info.message : "Invalid username or password.", showAuth: 'login' });
    }
    req.logIn(user, function(err) {
      if(err) {
        console.log(err);
        return res.redirect("/");
      }
      return res.redirect("/profile");
    });
  })(req, res, next);
});

/* GET logout */
router.get("/logout", function(req, res) {
  req.logout(function(err) {
    if(err) console.log(err);
    res.redirect("/");
  });
});

/* POST create pin */
router.post("/pin/create", isLoggedIn, async function(req, res) {
  try {
    const { title, description, imageUrl } = req.body;
    const pin = new Pin({
      title,
      description,
      imageUrl,
      owner: req.user._id
    });
    await pin.save();
    await User.findByIdAndUpdate(req.user._id, { $push: { pins: pin._id } });
    res.redirect("/profile");
  } catch(err) {
    console.log(err);
    res.redirect("/profile");
  }
});

/* GET pin detail */
router.get("/pin/:id", async function(req, res) {
  try {
    const pin = await Pin.findById(req.params.id).populate("owner", "username profilePic");
    res.render("pindetail", { pin, isLoggedIn: req.isAuthenticated(), user: req.user });
  } catch(err) {
    res.status(404).render("error");
  }
});

/* POST like pin */
router.post("/pin/:id/like", isLoggedIn, async function(req, res) {
  try {
    const pin = await Pin.findById(req.params.id);
    if(pin.likes.includes(req.user._id)) {
      pin.likes = pin.likes.filter(id => !id.equals(req.user._id));
      pin.likeCount--;
    } else {
      pin.likes.push(req.user._id);
      pin.likeCount++;
    }
    await pin.save();
    res.json({ likes: pin.likes.length, isLiked: pin.likes.includes(req.user._id) });
  } catch(err) {
    console.log(err);
    res.status(500).json({ error: err.message });
  }
});

/* POST delete pin */
router.post("/pin/:id/delete", isLoggedIn, async function(req, res) {
  try {
    const pin = await Pin.findById(req.params.id);
    if(!pin.owner.equals(req.user._id)) {
      return res.status(403).json({ error: "Unauthorized" });
    }
    await Pin.findByIdAndDelete(req.params.id);
    await User.findByIdAndUpdate(req.user._id, { $pull: { pins: req.params.id } });
    res.redirect("/profile");
  } catch(err) {
    console.log(err);
    res.status(500).json({ error: err.message });
  }
});

/* GET edit pin page */
router.get("/pin/:id/edit", isLoggedIn, async function(req, res) {
  try {
    const pin = await Pin.findById(req.params.id);
    if(!pin.owner.equals(req.user._id)) {
      return res.status(403).json({ error: "Unauthorized" });
    }
    res.render("editpin", { pin });
  } catch(err) {
    res.status(404).render("error");
  }
});

/* POST update pin */
router.post("/pin/:id/update", isLoggedIn, async function(req, res) {
  try {
    const { title, description, imageUrl } = req.body;
    const pin = await Pin.findById(req.params.id);
    if(!pin.owner.equals(req.user._id)) {
      return res.status(403).json({ error: "Unauthorized" });
    }
    pin.title = title;
    pin.description = description;
    pin.imageUrl = imageUrl;
    await pin.save();
    res.redirect("/profile");
  } catch(err) {
    console.log(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
