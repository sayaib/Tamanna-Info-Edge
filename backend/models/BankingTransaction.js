
const mongoose = require('mongoose');

const bankingTransactionSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true
  },
  transactionType: {
    type: String,
    enum: ['deposit', 'withdrawal', 'fundTransfer', 'newAccount', 'kyc', 'apy', 'pmjjby', 'pmsby'],
    required: true
  },
  amount: Number,
  accountNumber: String,
  description: String,
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending'
  },
  employeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee'
  }
}, { timestamps: true });

module.exports = mongoose.model('BankingTransaction', bankingTransactionSchema);
