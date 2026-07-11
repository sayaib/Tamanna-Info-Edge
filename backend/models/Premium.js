
const mongoose = require('mongoose');

const premiumSchema = new mongoose.Schema({
  policyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LICPolicy',
    required: true
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  dueDate: Date,
  paymentDate: Date,
  status: {
    type: String,
    enum: ['pending', 'paid', 'overdue'],
    default: 'pending'
  },
  paymentMethod: String
}, { timestamps: true });

module.exports = mongoose.model('Premium', premiumSchema);
