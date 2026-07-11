
const express = require('express');
const {
  getBankingTransactions,
  createBankingTransaction,
  updateBankingTransaction,
  getLoans,
  createLoan,
  updateLoan
} = require('../controllers/bankingController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/transactions')
  .get(protect, getBankingTransactions)
  .post(protect, createBankingTransaction);

router.route('/transactions/:id')
  .put(protect, updateBankingTransaction);

router.route('/loans')
  .get(protect, getLoans)
  .post(protect, createLoan);

router.route('/loans/:id')
  .put(protect, updateLoan);

module.exports = router;
