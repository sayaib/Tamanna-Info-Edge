
const mongoose = require('mongoose');

const commissionSchema = new mongoose.Schema({
  employeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee'
  },
  transactionId: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'transactionType'
  },
  transactionType: {
    type: String,
    enum: ['BankingTransaction', 'CSCService', 'Premium']
  },
  amount: {
    type: Number,
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

module.exports = mongoose.model('Commission', commissionSchema);
