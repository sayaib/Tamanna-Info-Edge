
const Employee = require('../models/Employee');
const User = require('../models/User');
const Attendance = require('../models/Attendance');

const getEmployees = async (req, res) => {
  try {
    const employees = await Employee.find().populate('userId', '-password');
    res.json(employees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getEmployeeById = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id).populate('userId', '-password');
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    res.json(employee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createEmployee = async (req, res) => {
  try {
    const { name, email, password, phone, address } = req.body;
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: 'employee'
    });

    const employee = await Employee.create({
      name,
      email,
      phone,
      address,
      userId: user._id
    });

    res.status(201).json(employee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateEmployee = async (req, res) => {
  try {
    const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    res.json(employee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    await User.findByIdAndDelete(employee.userId);
    await Employee.findByIdAndDelete(req.params.id);
    res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const markAttendance = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    
    // Normalize date to start of day for consistency
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Check if attendance already exists for today in Attendance collection
    let existingAttendance = await Attendance.findOne({
      employeeId: employee._id,
      date: today
    });
    
    // Also check if there's already a record in employee's internal array for today
    let existingInEmployeeArray = employee.attendance.some(
      a => {
        const aDate = new Date(a.date);
        aDate.setHours(0, 0, 0, 0);
        return aDate.getTime() === today.getTime();
      }
    );
    
    // Handle Attendance collection
    if (existingAttendance) {
      // If status is changing to present and wasn't before, increment workCount
      if (existingAttendance.status !== 'present' && req.body.status === 'present') {
        employee.workCount = (employee.workCount || 0) + 1;
      }
      // Update existing attendance record
      existingAttendance.status = req.body.status;
      await existingAttendance.save();
    } else {
      // Create new attendance record in our Attendance collection
      await Attendance.create({
        employeeId: employee._id,
        date: today,
        status: req.body.status
      });
      // If status is present, increment workCount
      if (req.body.status === 'present') {
        employee.workCount = (employee.workCount || 0) + 1;
      }
    }
    
    // Also update the employee's internal attendance array for backward compatibility (only if not already there)
    if (!existingInEmployeeArray) {
      employee.attendance.push({
        date: new Date(),
        status: req.body.status
      });
    }
    
    await employee.save();
    
    res.json(employee);
  } catch (error) {
    console.error('Error marking attendance:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getEmployees, getEmployeeById, createEmployee, updateEmployee, deleteEmployee, markAttendance };
