const Attendance = require('../models/Attendance');
const Employee = require('../models/Employee');

const getAttendanceRecords = async (req, res) => {
  try {
    let query = {};
    
    if (req.query.employeeId) {
      query.employeeId = req.query.employeeId;
    }
    if (req.query.startDate && req.query.endDate) {
      query.date = {
        $gte: new Date(req.query.startDate),
        $lte: new Date(req.query.endDate)
      };
    }

    const records = await Attendance.find(query)
      .populate('employeeId', 'name email');
    
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createAttendanceRecord = async (req, res) => {
  try {
    // Normalize date to start of day
    const date = new Date(req.body.date);
    date.setHours(0, 0, 0, 0);
    
    const record = await Attendance.create({
      ...req.body,
      date
    });
    await record.populate('employeeId', 'name email');
    res.status(201).json(record);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Attendance already recorded for this employee on this date' });
    }
    res.status(500).json({ message: error.message });
  }
};

const updateAttendanceRecord = async (req, res) => {
  try {
    const record = await Attendance.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate('employeeId', 'name email');
    
    if (!record) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }
    res.json(record);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteAttendanceRecord = async (req, res) => {
  try {
    const record = await Attendance.findByIdAndDelete(req.params.id);
    if (!record) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }
    res.json({ message: 'Attendance record deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAttendanceRecords,
  createAttendanceRecord,
  updateAttendanceRecord,
  deleteAttendanceRecord
};
