
const express = require('express');
const {
  getCSCServices,
  createCSCService,
  updateCSCService
} = require('../controllers/cscController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/')
  .get(protect, getCSCServices)
  .post(protect, createCSCService);

router.route('/:id')
  .put(protect, updateCSCService);

module.exports = router;
