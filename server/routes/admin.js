const express = require('express');
const VehicleRegistration = require('../models/VehicleRegistration');
const User = require('../models/User');
const { auth, adminAuth, approverAuth, reviewerAuth, adminOrApproverAuth } = require('../middleware/auth');

const router = express.Router();

// Get dashboard statistics (accessible by admin, approver, reviewer)
router.get('/dashboard-stats', [auth, adminOrApproverAuth], async (req, res) => {
  try {
    const totalRegistrations = await VehicleRegistration.countDocuments();
    const pendingRegistrations = await VehicleRegistration.countDocuments({ status: 'pending' });
    const approvedRegistrations = await VehicleRegistration.countDocuments({ status: 'approved' });
    const rejectedRegistrations = await VehicleRegistration.countDocuments({ status: 'rejected' });
    const completedRegistrations = await VehicleRegistration.countDocuments({ status: 'completed' });
    
    const totalUsers = await User.countDocuments();
    const pendingUsers = await User.countDocuments({ accountStatus: 'pending' });
    
    const recentRegistrations = await VehicleRegistration.find()
      .populate('userId', 'name email office')
      .populate('approvedBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    const statusStats = [
      { status: 'pending', count: pendingRegistrations },
      { status: 'approved', count: approvedRegistrations },
      { status: 'rejected', count: rejectedRegistrations },
      { status: 'completed', count: completedRegistrations }
    ];

    res.json({
      totalRegistrations,
      pendingRegistrations,
      approvedRegistrations,
      rejectedRegistrations,
      completedRegistrations,
      totalUsers,
      pendingUsers,
      recentRegistrations,
      statusStats
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all registrations with pagination and filtering (accessible by admin, approver, reviewer)
router.get('/registrations', [auth, adminOrApproverAuth], async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const status = req.query.status;
    const skip = (page - 1) * limit;

    let query = {};
    if (status && status !== 'all') {
      query.status = status;
    }

    const registrations = await VehicleRegistration.find(query)
      .populate('userId', 'name email office')
      .populate('approvedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await VehicleRegistration.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    res.json({
      registrations,
      totalPages,
      currentPage: page,
      total
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Approve registration (approver and admin only)
router.put('/registrations/:id/approve', [auth, adminOrApproverAuth], async (req, res) => {
  try {
    // Only approvers and admins can approve
    if (!['admin', 'approver'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied. Approver or Admin role required.' });
    }

    const registration = await VehicleRegistration.findById(req.params.id);
    
    if (!registration) {
      return res.status(404).json({ message: 'Registration not found' });
    }

    if (registration.status !== 'pending') {
      return res.status(400).json({ message: 'Only pending registrations can be approved' });
    }

    registration.status = 'approved';
    registration.approvedBy = req.user._id;
    registration.approvedAt = new Date();
    
    await registration.save();
    await registration.populate('userId', 'name email office');
    await registration.populate('approvedBy', 'name email');

    res.json(registration);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Reject registration (approver and admin only)
router.put('/registrations/:id/reject', [auth, adminOrApproverAuth], async (req, res) => {
  try {
    // Only approvers and admins can reject
    if (!['admin', 'approver'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied. Approver or Admin role required.' });
    }

    const { rejectionReason } = req.body;
    
    if (!rejectionReason) {
      return res.status(400).json({ message: 'Rejection reason is required' });
    }

    const registration = await VehicleRegistration.findById(req.params.id);
    
    if (!registration) {
      return res.status(404).json({ message: 'Registration not found' });
    }

    if (registration.status !== 'pending') {
      return res.status(400).json({ message: 'Only pending registrations can be rejected' });
    }

    registration.status = 'rejected';
    registration.approvedBy = req.user._id;
    registration.approvedAt = new Date();
    registration.rejectionReason = rejectionReason;
    
    await registration.save();
    await registration.populate('userId', 'name email office');
    await registration.populate('approvedBy', 'name email');

    res.json(registration);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Mark registration as completed (reviewer and admin only)
router.put('/registrations/:id/complete', [auth, adminOrApproverAuth], async (req, res) => {
  try {
    // Only reviewers and admins can mark as completed
    if (!['admin', 'reviewer'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied. Reviewer or Admin role required.' });
    }

    const registration = await VehicleRegistration.findById(req.params.id);
    
    if (!registration) {
      return res.status(404).json({ message: 'Registration not found' });
    }

    if (registration.status !== 'approved') {
      return res.status(400).json({ message: 'Only approved registrations can be marked as completed' });
    }

    registration.status = 'completed';
    
    await registration.save();
    await registration.populate('userId', 'name email office');
    await registration.populate('approvedBy', 'name email');

    res.json(registration);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all users (admin only)
router.get('/users', [auth, adminAuth], async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .populate('approvedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Approve user account (admin only)
router.put('/users/:id/approve', [auth, adminAuth], async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.accountStatus !== 'pending') {
      return res.status(400).json({ message: 'Only pending accounts can be approved' });
    }

    user.accountStatus = 'approved';
    user.approvedBy = req.user._id;
    user.approvedAt = new Date();
    
    await user.save();
    await user.populate('approvedBy', 'name email');

    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Reject user account (admin only)
router.put('/users/:id/reject', [auth, adminAuth], async (req, res) => {
  try {
    const { rejectionReason } = req.body;
    
    if (!rejectionReason) {
      return res.status(400).json({ message: 'Rejection reason is required' });
    }

    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.accountStatus !== 'pending') {
      return res.status(400).json({ message: 'Only pending accounts can be rejected' });
    }

    user.accountStatus = 'rejected';
    user.approvedBy = req.user._id;
    user.approvedAt = new Date();
    user.rejectionReason = rejectionReason;
    
    await user.save();
    await user.populate('approvedBy', 'name email');

    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
