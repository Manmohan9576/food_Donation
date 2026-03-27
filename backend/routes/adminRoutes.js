const express = require('express');
const { 
  getPlatformStats, 
  getAllUsers, 
  verifyUser, 
  updateUserStatus, 
  deleteUser 
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Apply auth and admin authorization to ALL routes in this file
router.use(protect);
router.use(authorize('admin'));

router.get('/stats', getPlatformStats);
router.get('/users', getAllUsers);
router.patch('/users/:id/verify', verifyUser);
router.patch('/users/:id/status', updateUserStatus);
router.delete('/users/:id', deleteUser);

module.exports = router;
