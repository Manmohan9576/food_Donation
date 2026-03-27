const mongoose = require('mongoose');

const DonationSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a title for the donation']
  },
  quantity: {
    type: String,
    required: [true, 'Please specify the quantity']
  },
  expiresIn: {
    type: String,
    required: [true, 'Please specify when this food expires']
  },
  type: {
    type: String,
    default: 'Prepared Meals'
  },
  dietaryTags: [String],
  urgent: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['available', 'accepted', 'completed'],
    default: 'available'
  },
  donor: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  acceptedBy: {
    type: mongoose.Schema.ObjectId,
    ref: 'User'
  },
  image: {
    type: String,
    default: 'https://images.unsplash.com/photo-1593113592332-6019b88950d8?auto=format&fit=crop&w=800&q=80'
  },
  // GeoJSON Point
  location: {
    type: {
      type: String, 
      enum: ['Point'], 
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    },
    formattedAddress: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Create 2dsphere index for location-based queries
DonationSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Donation', DonationSchema);
