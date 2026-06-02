const mongoose = require("mongoose");
const plm = require("passport-local-mongoose").default;

mongoose.connect("mongodb://127.0.0.1:27017/pinDB");

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true
    },
    profilePic: {
      type: String,
      default: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&q=80"
    },
    bio: {
      type: String,
      trim: true,
      default: ""
    },
    pins: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pin"
    }]
  },
  {
    timestamps: true
  }
);
userSchema.plugin(plm);

module.exports = mongoose.model("User", userSchema);
