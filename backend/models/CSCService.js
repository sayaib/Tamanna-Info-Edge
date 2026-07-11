
const mongoose = require('mongoose');

const cscServiceSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true
  },
  serviceType: {
    type: String,
    enum: ['panApply', 'aadhaarWork', 'voterWork', 'other'],
    required: true
  },
  serviceName: String,
  documents: [String],
  status: {
    type: String,
    enum: ['pending', 'inProgress', 'completed', 'failed'],
    default: 'pending'
  },
  amount: Number,
  employeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee'
  }
}, { timestamps: true });

module.exports = mongoose.model('CSCService', cscServiceSchema);
