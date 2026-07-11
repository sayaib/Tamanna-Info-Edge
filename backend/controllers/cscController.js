
const CSCService = require('../models/CSCService');

const getCSCServices = async (req, res) => {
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

    const services = await CSCService.find(query)
      .populate('customerId', 'name mobileNumber')
      .populate('employeeId', 'name');
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createCSCService = async (req, res) => {
  try {
    const service = await CSCService.create({
      ...req.body,
      employeeId: req.user._id
    });
    await service.populate('customerId', 'name mobileNumber');
    res.status(201).json(service);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateCSCService = async (req, res) => {
  try {
    const service = await CSCService.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate('customerId', 'name mobileNumber');
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }
    res.json(service);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getCSCServices, createCSCService, updateCSCService };
