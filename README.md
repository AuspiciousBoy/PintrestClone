# Pinterest Clone - Express.js

A full-featured Pinterest clone built with Express.js, MongoDB, and Passport.js authentication.

## Features

✅ **User Authentication**
- Register & Login functionality
- Passport.js with local strategy
- Session management

✅ **Pin Management**
- Create, Read, Update, Delete pins
- Like/Unlike pins
- Pin count tracking

✅ **User Profiles**
- User profile page with all pins
- View other users' profiles
- Profile customization options

✅ **User Interface**
- Responsive grid layout (Pinterest-style)
- Modal forms for authentication
- Modern UI with Bootstrap 5
- Interactive pin cards

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (running locally on port 27017)
- npm

## Installation

1. **Clone/Extract the project**
   ```bash
   cd Pin
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start MongoDB**
   Make sure MongoDB is running on `mongodb://127.0.0.1:27017/pinDB`

   On Windows:
   ```bash
   mongod
   ```

   Or using MongoDB Atlas (update connection string in `routes/users.js`)

4. **Start the server**
   ```bash
   npm start
   ```

5. **Open in browser**
   Visit `http://localhost:3000`

## Project Structure

```
Pin/
├── bin/
│   └── www                 # Server entry point
├── models/
│   └── Pin.js             # Pin schema & model
├── routes/
│   ├── index.js           # Main routes & auth
│   └── users.js           # User model & DB connection
├── views/
│   ├── index.ejs          # Home/Feed page
│   ├── profile.ejs        # User profile page
│   ├── pindetail.ejs      # Single pin detail
│   ├── editpin.ejs        # Edit pin form
│   ├── userprofile.ejs    # Other user's profile
│   └── error.ejs          # Error page
├── app.js                 # Express app config
└── package.json           # Dependencies
```

## Available Routes

### Authentication
- `GET /` - Home/Feed page
- `POST /register` - Register new user
- `POST /login` - Login user
- `GET /logout` - Logout user

### Pins
- `GET /profile` - View your profile
- `POST /pin/create` - Create new pin
- `GET /pin/:id` - View pin details
- `POST /pin/:id/like` - Like/Unlike pin
- `GET /pin/:id/edit` - Edit pin page
- `POST /pin/:id/update` - Update pin
- `POST /pin/:id/delete` - Delete pin

### Users
- `GET /user/:username` - View user profile

## Usage

### Creating a Pin
1. Login to your account
2. Go to your profile
3. Click "+ Create Pin"
4. Fill in Title, Description, and Image URL
5. Click "Create Pin"

### Liking a Pin
1. Click on any pin to view details
2. Click the "❤️ Like" button to like/unlike

### Editing Your Pin
1. Go to your profile
2. Hover over your pin
3. Click "Edit" to modify
4. Click "Delete" to remove

## Database Schema

### User
```javascript
{
  username: String (unique),
  email: String (unique),
  password: String,
  profilePic: String,
  bio: String,
  pins: [Pin._id],
  createdAt: Date,
  updatedAt: Date
}
```

### Pin
```javascript
{
  title: String,
  description: String,
  imageUrl: String,
  owner: User._id,
  likes: [User._id],
  likeCount: Number,
  createdAt: Date,
  updatedAt: Date
}
```

## Future Enhancements

- [ ] Image upload to cloud storage
- [ ] Search functionality
- [ ] Follow/Unfollow users
- [ ] Save pins to boards
- [ ] Comments on pins
- [ ] Real-time notifications
- [ ] Social sharing
- [ ] Mobile app

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running: `mongod`
- Check connection string in `routes/users.js`

### Port Already in Use
- Change port in `bin/www` file or set `PORT=3001 npm start`

### Password Issues
- Clear browser cache and cookies, try logging in again
- Ensure you're using Passport-Local-Mongoose correctly

## License

MIT

---

Made with ❤️ using Express.js
