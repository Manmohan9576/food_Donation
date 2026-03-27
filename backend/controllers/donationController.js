const Donation = require('../models/Donation');

// @desc    Create new donation
// @route   POST /api/donations
// @access  Private (Donor only)
exports.createDonation = async (req, res, next) => {
  try {
    // Add user to req.body
    req.body.donor = req.user.id;

    // Use user's location if not explicitly provided
    if (!req.body.location || !req.body.location.coordinates) {
      if (req.user.location && req.user.location.coordinates.length === 2) {
        req.body.location = req.user.location;
      } else {
        return res.status(400).json({ success: false, error: 'Location coordinates must be provided' });
      }
    }

    const donation = await Donation.create(req.body);

    res.status(201).json({
      success: true,
      data: donation
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Get all active nearby donations
// @route   GET /api/donations/nearby
// @access  Private (NGO only)
exports.getNearbyDonations = async (req, res, next) => {
  try {
    const { lng, lat, distance } = req.query;

    if (!lng || !lat) {
      return res.status(400).json({ success: false, error: 'Please provide lng and lat' });
    }

    // Default distance to 10 miles (in radians: distance / earth radius)
    // Earth radius in miles is approx 3963.2
    let radius = 10 / 3963.2; 
    
    if (distance) {
      radius = parseInt(distance) / 3963.2;
    }

    const donations = await Donation.find({
      status: 'available',
      location: {
        $geoWithin: {
          $centerSphere: [[parseFloat(lng), parseFloat(lat)], radius]
        }
      }
    }).populate('donor', 'name');

    res.status(200).json({
      success: true,
      count: donations.length,
      data: donations
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Get donations by current donor
// @route   GET /api/donations/me
// @access  Private (Donor only)
exports.getMyDonations = async (req, res, next) => {
  try {
    const donations = await Donation.find({ donor: req.user.id });

    res.status(200).json({
      success: true,
      count: donations.length,
      data: donations
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Update donation status
// @route   PATCH /api/donations/:id/status
// @access  Private
exports.updateDonationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    
    let donation = await Donation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({ success: false, error: 'Donation not found' });
    }

    // Authorization logic could be added here (only NGO can accept, only Donor can mark completed)
    if (status === 'accepted') {
      donation.acceptedBy = req.user.id;
    }

    donation.status = status;
    await donation.save();

    res.status(200).json({
      success: true,
      data: donation
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
