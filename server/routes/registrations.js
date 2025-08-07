const express = require('express');
const { body, validationResult } = require('express-validator');
const VehicleRegistration = require('../models/VehicleRegistration');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Create new vehicle registration
router.post('/', [
  auth,
  body('employeeName').notEmpty().withMessage('Employee name is required'),
  body('office').notEmpty().withMessage('Office is required'),
  body('email').isEmail().withMessage('Please include a valid email'),
  body('contactNumber').notEmpty().withMessage('Contact number is required'),
  body('dateTime').isISO8601().withMessage('Please provide a valid date and time'),
  body('pickupLocation').notEmpty().withMessage('Pickup location is required'),
  body('destination').notEmpty().withMessage('Destination is required'),
  body('numberOfPersons').isInt({ min: 1, max: 50 }).withMessage('Number of persons must be between 1 and 50'),
  body('purpose').notEmpty().withMessage('Purpose is required'),
  body('details').notEmpty().withMessage('Details are required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      employeeName,
      office,
      email,
      contactNumber,
      dateTime,
      pickupLocation,
      destination,
      numberOfPersons,
      purpose,
      details
    } = req.body;

    const registration = new VehicleRegistration({
      employeeName,
      office,
      email,
      contactNumber,
      dateTime,
      pickupLocation,
      destination,
      numberOfPersons,
      purpose,
      details,
      userId: req.user.id
    });

    await registration.save();
    await registration.populate('userId', 'name email office');

    res.status(201).json(registration);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's registrations
router.get('/my-registrations', auth, async (req, res) => {
  try {
    const registrations = await VehicleRegistration.find({ userId: req.user.id })
      .populate('userId', 'name email office')
      .populate('approvedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(registrations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single registration
router.get('/:id', auth, async (req, res) => {
  try {
    const registration = await VehicleRegistration.findById(req.params.id)
      .populate('userId', 'name email office')
      .populate('approvedBy', 'name email');

    if (!registration) {
      return res.status(404).json({ message: 'Registration not found' });
    }

    // Check if user owns this registration or is admin
    if (registration.userId._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(registration);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update registration (only if pending and user owns it)
router.put('/:id', [
  auth,
  body('employeeName').notEmpty().withMessage('Employee name is required'),
  body('office').notEmpty().withMessage('Office is required'),
  body('email').isEmail().withMessage('Please include a valid email'),
  body('contactNumber').notEmpty().withMessage('Contact number is required'),
  body('dateTime').isISO8601().withMessage('Please provide a valid date and time'),
  body('pickupLocation').notEmpty().withMessage('Pickup location is required'),
  body('destination').notEmpty().withMessage('Destination is required'),
  body('numberOfPersons').isInt({ min: 1, max: 50 }).withMessage('Number of persons must be between 1 and 50'),
  body('purpose').notEmpty().withMessage('Purpose is required'),
  body('details').notEmpty().withMessage('Details are required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const registration = await VehicleRegistration.findById(req.params.id);

    if (!registration) {
      return res.status(404).json({ message: 'Registration not found' });
    }

    // Check if user owns this registration
    if (registration.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if registration is still pending
    if (registration.status !== 'pending') {
      return res.status(400).json({ message: 'Can only update pending registrations' });
    }

    const {
      employeeName,
      office,
      email,
      contactNumber,
      dateTime,
      pickupLocation,
      destination,
      numberOfPersons,
      purpose,
      details
    } = req.body;

    const updatedRegistration = await VehicleRegistration.findByIdAndUpdate(
      req.params.id,
      {
        employeeName,
        office,
        email,
        contactNumber,
        dateTime,
        pickupLocation,
        destination,
        numberOfPersons,
        purpose,
        details
      },
      { new: true }
    ).populate('userId', 'name email office')
     .populate('approvedBy', 'name email');

    res.json(updatedRegistration);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete registration (only if pending and user owns it)
router.delete('/:id', auth, async (req, res) => {
  try {
    const registration = await VehicleRegistration.findById(req.params.id);

    if (!registration) {
      return res.status(404).json({ message: 'Registration not found' });
    }

    // Check if user owns this registration
    if (registration.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if registration is still pending
    if (registration.status !== 'pending') {
      return res.status(400).json({ message: 'Can only delete pending registrations' });
    }

    await VehicleRegistration.findByIdAndDelete(req.params.id);

    res.json({ message: 'Registration deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
