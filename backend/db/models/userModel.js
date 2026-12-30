const mongoose = require('mongoose');

const educationSchema = new mongoose.Schema({
  degree: String,
  institute: String,
  year: Number,
});

const experienceSchema = new mongoose.Schema({
  role: String,
  company: String,
  duration: String,
});

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['student', 'recruiter'], default: 'student' },

    profileImage: { type: String },
    resume: { type: String },

    bio: String,
    location: String,
    github: String,
    linkedin: String,

    skills: [String],
    education: [educationSchema],
    experience: [experienceSchema],
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);
module.exports = User;
