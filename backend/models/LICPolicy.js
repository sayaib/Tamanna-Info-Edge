
const mongoose = require('mongoose');

const licPolicySchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true
  },
  policyNumber: {
    type: String,
    required: true,
    unique: true
  },
  planName: {
    type: String,
    required: true
  },
  premiumAmount: {
    type: Number,
    required: true
  },
  dueDate: {
    type: Date,
    required: true
  },
  sumAssured: Number,
  term: Number,
  status: {
    type: String,
    enum: ['active', 'lapsed', 'matured'],
    default: 'active'
  }
}, { timestamps: true });

module.exports = mongoose.model('LICPolicy', licPolicySchema);
