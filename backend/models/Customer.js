
const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  mobileNumber: {
    type: String,
    required: true
  },
  address: String,
  photo: String,
  signature: String,
  aadhaar: String,
  pan: String,
  voter: String,
  otherDocuments: [String]
}, { timestamps: true });

module.exports = mongoose.model('Customer', customerSchema);
