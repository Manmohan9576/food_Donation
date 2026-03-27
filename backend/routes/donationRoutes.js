const express = require('express');
const { 
  createDonation, 
  getNearbyDonations, 
  getMyDonations,
  updateDonationStatus 
} = require('../controllers/donationController');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, authorize('donor'), createDonation);
router.get('/nearby', getNearbyDonations);
router.get('/me', protect, authorize('donor'), getMyDonations);
router.patch('/:id/status', protect, updateDonationStatus);

module.exports = router;
