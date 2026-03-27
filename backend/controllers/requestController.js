const Request = require('../models/Request');
const Donation = require('../models/Donation');
const Notification = require('../models/Notification');

// @desc    NGO requests a donation pickup
// @route   POST /api/requests
// @access  Private (NGO only)
exports.createRequest = async (req, res, next) => {
  try {
    const { donationId, message } = req.body;

    const donation = await Donation.findById(donationId);
    if (!donation) {
      return res.status(404).json({ success: false, error: 'Donation not found' });
    }

    if (donation.status !== 'available') {
      return res.status(400).json({ success: false, error: 'Donation is no longer available' });
    }

    const request = await Request.create({
      donation: donationId,
      ngo: req.user.id,
      donor: donation.donor,
      message
    });

    // Send Notification to Donor
    await Notification.create({
      recipient: donation.donor,
      message: `You have a new pickup request from ${req.user.name} for "${donation.title}"`,
      type: 'request_received',
      relatedDonation: donationId
    });

    res.status(201).json({
      success: true,
      data: request
    });
  } catch (err) {
    // Check for duplicate key error (already requested)
    if (err.code === 11000) {
      return res.status(400).json({ success: false, error: 'You have already requested this donation' });
    }
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Donor responds to a request (accept/decline)
// @route   PATCH /api/requests/:id
// @access  Private (Donor only)
exports.respondToRequest = async (req, res, next) => {
  try {
    const { status } = req.body; // 'accepted' or 'declined'

    if (!['accepted', 'declined'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status' });
    }

    const request = await Request.findById(req.params.id).populate('donation ngo');

    if (!request) {
      return res.status(404).json({ success: false, error: 'Request not found' });
    }

    // Ensure only the donor of the donation can respond
    if (request.donor.toString() !== req.user.id) {
      return res.status(401).json({ success: false, error: 'Not authorized to respond to this request' });
    }

    request.status = status;
    await request.save();

    // If accepted, update the donation status to accepted and set acceptedBy
    if (status === 'accepted') {
      await Donation.findByIdAndUpdate(request.donation._id, {
        status: 'accepted',
        acceptedBy: request.ngo._id
      });

      // Decline all other pending requests for this donation automatically 
      await Request.updateMany(
        { donation: request.donation._id, _id: { $ne: request._id }, status: 'pending' },
        { status: 'declined' }
      );
    }

    // Notify the NGO
    await Notification.create({
      recipient: request.ngo._id,
      message: `Your request for "${request.donation.title}" was ${status}.`,
      type: status === 'accepted' ? 'request_accepted' : 'request_declined',
      relatedDonation: request.donation._id
    });

    res.status(200).json({
      success: true,
      data: request
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Get requests for current user (NGO sent requests OR Donor received requests)
// @route   GET /api/requests/me
// @access  Private
exports.getMyRequests = async (req, res, next) => {
  try {
    let requests;

    if (req.user.role === 'ngo') {
      // NGO: GET requests they made
      requests = await Request.find({ ngo: req.user.id }).populate('donation donor', 'title name');
    } else {
      // Donor: GET requests they received
      requests = await Request.find({ donor: req.user.id }).populate('donation ngo', 'title name');
    }

    res.status(200).json({
      success: true,
      count: requests.length,
      data: requests
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
