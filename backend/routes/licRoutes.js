
const express = require('express');
const {
  getPolicies,
  createPolicy,
  updatePolicy,
  getPremiums,
  createPremium,
  updatePremium
} = require('../controllers/licController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/policies')
  .get(protect, getPolicies)
  .post(protect, createPolicy);

router.route('/policies/:id')
  .put(protect, updatePolicy);

router.route('/premiums')
  .get(protect, getPremiums)
  .post(protect, createPremium);

router.route('/premiums/:id')
  .put(protect, updatePremium);

module.exports = router;
