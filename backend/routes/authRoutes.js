
const express = require('express');
const multer = require('multer');
const { register, login, getMe, updateProfile } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 4 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, WEBP, and GIF images are allowed'));
    }
  }
});

const ensureBody = (req, res, next) => {
  req.body = req.body || {};
  next();
};

const handleUpload = (req, res, next) => {
  upload.single('profileImage')(req, res, (error) => {
    if (error) {
      return res.status(400).json({ message: error.message });
    }

    req.body = req.body || {};
    next();
  });
};

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/profile', protect, ensureBody, handleUpload, updateProfile);

module.exports = router;
