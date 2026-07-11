
const BankingTransaction = require('../models/BankingTransaction');
const Loan = require('../models/Loan');

const getBankingTransactions = async (req, res) => {
  try {
    let query = {};
    
    // Handle date filtering
    if (req.query.startDate && req.query.endDate) {
      query.createdAt = {
        $gte: new Date(req.query.startDate),
        $lte: new Date(req.query.endDate)
      };
    } else if (req.query.filter) {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      
      if (req.query.filter === 'today') {
        query.createdAt = { $gte: today };
      } else if (req.query.filter === 'thisWeek') {
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        query.createdAt = { $gte: startOfWeek };
      } else if (req.query.filter === 'thisMonth') {
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        query.createdAt = { $gte: startOfMonth };
      }
    }

    const transactions = await BankingTransaction.find(query)
      .populate('customerId', 'name mobileNumber')
      .populate('employeeId', 'name');
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createBankingTransaction = async (req, res) => {
  try {
    const transaction = await BankingTransaction.create({
      ...req.body,
      employeeId: req.user._id
    });
    await transaction.populate('customerId', 'name mobileNumber');
    res.status(201).json(transaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateBankingTransaction = async (req, res) => {
  try {
    const transaction = await BankingTransaction.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate('customerId', 'name mobileNumber');
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }
    res.json(transaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getLoans = async (req, res) => {
  try {
    const loans = await Loan.find().populate('customerId', 'name mobileNumber');
    res.json(loans);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createLoan = async (req, res) => {
  try {
    const loan = await Loan.create(req.body);
    await loan.populate('customerId', 'name mobileNumber');
    res.status(201).json(loan);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateLoan = async (req, res) => {
  try {
    const loan = await Loan.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('customerId', 'name mobileNumber');
    if (!loan) {
      return res.status(404).json({ message: 'Loan not found' });
    }
    res.json(loan);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getBankingTransactions, createBankingTransaction, updateBankingTransaction, getLoans, createLoan, updateLoan };
