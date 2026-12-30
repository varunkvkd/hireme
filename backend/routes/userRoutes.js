const express = require('express');
const {
  register,
  login,
  getProfile,
} = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

const router = express.Router();

router.post('/register', upload.single('profileImage'), register);
router.post('/login', login);
router.get('/me', authMiddleware, getProfile);

module.exports = router;
