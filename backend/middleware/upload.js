const multer = require('multer');
const crypto = require('crypto');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    const safeName = file.originalname
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9.\-]/g, '');
    cb(null, crypto.randomUUID() + '-' + safeName);
  },
});

const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'resume') {
    if (!file.originalname.match(/\.(pdf)$/)) {
      return cb(new Error('Only PDF files allowed for resume'), false);
    }
  }
  if (file.fieldname === 'profileImage') {
    if (!file.originalname.match(/\.(jpg|jpeg|png)$/)) {
      return cb(new Error('Only image files allowed for profile image'), false);
    }
  }
  cb(null, true);
};

const upload = multer({ storage, fileFilter });
module.exports = upload;
