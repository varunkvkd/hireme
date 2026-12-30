const express = require('express');
const profileController = require('../controllers/profileController');
const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

const router = express.Router();

router.patch('/update', authMiddleware, profileController.updateProfile);

router.post(
  '/resume',
  authMiddleware,
  upload.single('resume'),
  profileController.uploadResume
);

router.patch(
  '/photo',
  authMiddleware,
  upload.single('profileImage'),
  profileController.uploadProfileImage
);

module.exports = router;
