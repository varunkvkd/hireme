const User = require('../db/models/userModel');
const multer = require('multer');
const path = require('path');

exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const allowedFields = [
      'name',
      'bio',
      'location',
      'github',
      'linkedin',
      'skills',
      'education',
      'experience',
    ];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { returnDocument: 'after' }
    ).select('-password');
    
    res.json(updatedUser);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

exports.uploadResume = async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res
        .status(403)
        .json({ error: 'Only students can upload resumes' });
    }

    if (!req.file) {
      const user = await User.findById(req.user.id);
      return res.json(user);
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { resume: req.file.filename },
      { returnDocument: 'after' }
    );

    res.json(updatedUser);
  } catch (err) {
    res.status(500).json({ error: 'Failed to upload resume' });
  }
};

exports.uploadProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      const user = await User.findById(req.user.id);
      return res.json(user);
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { profileImage: req.file.filename },
      { returnDocument: 'after' }
    );
    res.json(updatedUser);
  } catch (err) {
    res.status(500).json({ error: 'Failed to upload profile image' });
  }
};
