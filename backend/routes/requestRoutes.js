const express = require('express');
const { createRequest, respondToRequest, getMyRequests } = require('../controllers/requestController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, authorize('ngo'), createRequest);
router.patch('/:id/respond', protect, authorize('donor'), respondToRequest);
router.get('/me', protect, getMyRequests);

module.exports = router;
