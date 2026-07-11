
const LICPolicy = require('../models/LICPolicy');
const Premium = require('../models/Premium');

const getPolicies = async (req, res) => {
  try {
    const policies = await LICPolicy.find().populate('customerId', 'name mobileNumber');
    res.json(policies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createPolicy = async (req, res) => {
  try {
    const policy = await LICPolicy.create(req.body);
    await policy.populate('customerId', 'name mobileNumber');
    res.status(201).json(policy);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updatePolicy = async (req, res) => {
  try {
    const policy = await LICPolicy.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('customerId', 'name mobileNumber');
    if (!policy) {
      return res.status(404).json({ message: 'Policy not found' });
    }
    res.json(policy);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getPremiums = async (req, res) => {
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

    const premiums = await Premium.find(query)
      .populate('policyId', 'policyNumber planName')
      .populate('customerId', 'name mobileNumber');
    res.json(premiums);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createPremium = async (req, res) => {
  try {
    const premium = await Premium.create(req.body);
    await premium.populate('policyId', 'policyNumber planName');
    await premium.populate('customerId', 'name mobileNumber');
    res.status(201).json(premium);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updatePremium = async (req, res) => {
  try {
    const premium = await Premium.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('policyId', 'policyNumber planName')
      .populate('customerId', 'name mobileNumber');
    if (!premium) {
      return res.status(404).json({ message: 'Premium not found' });
    }
    res.json(premium);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getPolicies, createPolicy, updatePolicy, getPremiums, createPremium, updatePremium };
