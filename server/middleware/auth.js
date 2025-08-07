const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verify JWT token
const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({ message: 'Token is not valid' });
    }

    // Check if account is approved (except for admin accessing user management)
    if (user.accountStatus !== 'approved') {
      return res.status(403).json({ 
        message: 'Account pending approval', 
        accountStatus: user.accountStatus,
        rejectionReason: user.rejectionReason 
      });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

// Check if user is admin
const adminAuth = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }
    next();
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Check if user is approver
const approverAuth = async (req, res, next) => {
  try {
    if (req.user.role !== 'approver') {
      return res.status(403).json({ message: 'Access denied. Approver only.' });
    }
    next();
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Check if user is reviewer
const reviewerAuth = async (req, res, next) => {
  try {
    if (req.user.role !== 'reviewer') {
      return res.status(403).json({ message: 'Access denied. Reviewer only.' });
    }
    next();
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Check if user has admin, approver, or reviewer role
const adminOrApproverAuth = async (req, res, next) => {
  try {
    if (!['admin', 'approver', 'reviewer'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied. Admin, Approver, or Reviewer role required.' });
    }
    next();
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Auth middleware that allows pending users (for checking status)
const authWithPending = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({ message: 'Token is not valid' });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

module.exports = { auth, adminAuth, approverAuth, reviewerAuth, adminOrApproverAuth, authWithPending };
