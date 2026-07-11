const express = require('express');
const {
  getAttendanceRecords,
  createAttendanceRecord,
  updateAttendanceRecord,
  deleteAttendanceRecord
} = require('../controllers/attendanceController');
const { protect, admin } = require('../middleware/authMiddleware');
const router = express.Router();

router.route('/')
  .get(protect, getAttendanceRecords)
  .post(protect, admin, createAttendanceRecord);

router.route('/:id')
  .put(protect, admin, updateAttendanceRecord)
  .delete(protect, admin, deleteAttendanceRecord);

module.exports = router;
