const mongoose = require('mongoose');

const RequestSchema = new mongoose.Schema({
  donation: {
    type: mongoose.Schema.ObjectId,
    ref: 'Donation',
    required: true
  },
  ngo: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  donor: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'declined'],
    default: 'pending'
  },
  message: {
    type: String,
    default: 'We would love to pick this up!'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Prevent same NGO from requesting same donation multiple times
RequestSchema.index({ donation: 1, ngo: 1 }, { unique: true });

module.exports = mongoose.model('Request', RequestSchema);
