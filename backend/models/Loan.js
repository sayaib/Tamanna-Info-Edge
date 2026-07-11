
const mongoose = require('mongoose');

const loanSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true
  },
  loanAmount: {
    type: Number,
    required: true
  },
  interestRate: Number,
  tenure: Number,
  emiAmount: Number,
  disbursementDate: Date,
  status: {
    type: String,
    enum: ['active', 'closed', 'pending'],
    default: 'pending'
  },
  transactions: [{
    date: Date,
    amount: Number,
    type: {
      type: String,
      enum: ['disbursement', 'collection']
    }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Loan', loanSchema);
