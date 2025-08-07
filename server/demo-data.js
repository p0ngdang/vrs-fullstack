const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import models
const User = require('./models/User');
const VehicleRegistration = require('./models/VehicleRegistration');

const createDemoData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await VehicleRegistration.deleteMany({});

    // Create demo users
    const adminUser = new User({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'admin123',
      office: 'Head Office',
      role: 'admin'
    });

    const regularUser = new User({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'user123',
      office: 'Branch Office',
      role: 'user'
    });

    const regularUser2 = new User({
      name: 'Jane Smith',
      email: 'jane@example.com',
      password: 'user123',
      office: 'Regional Office',
      role: 'user'
    });

    await adminUser.save();
    await regularUser.save();
    await regularUser2.save();

    // Create demo registrations
    const registrations = [
      {
        employeeName: 'John Doe',
        office: 'Branch Office',
        email: 'john@example.com',
        dateTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
        pickupLocation: 'Branch Office',
        destination: 'Client Meeting Location',
        purpose: 'Business Meeting',
        details: 'Meeting with potential client to discuss new project requirements',
        status: 'pending',
        userId: regularUser._id
      },
      {
        employeeName: 'John Doe',
        office: 'Branch Office',
        email: 'john@example.com',
        dateTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // Day after tomorrow
        pickupLocation: 'Branch Office',
        destination: 'Training Center',
        purpose: 'Training',
        details: 'Attending advanced technical training session',
        status: 'approved',
        userId: regularUser._id,
        approvedBy: adminUser._id,
        approvedAt: new Date()
      },
      {
        employeeName: 'Jane Smith',
        office: 'Regional Office',
        email: 'jane@example.com',
        dateTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        pickupLocation: 'Regional Office',
        destination: 'Site Inspection Location',
        purpose: 'Site Inspection',
        details: 'Quarterly site inspection and quality assessment',
        status: 'completed',
        userId: regularUser2._id,
        approvedBy: adminUser._id,
        approvedAt: new Date(Date.now() - 24 * 60 * 60 * 1000)
      },
      {
        employeeName: 'Jane Smith',
        office: 'Regional Office',
        email: 'jane@example.com',
        dateTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        pickupLocation: 'Regional Office',
        destination: 'Conference Center',
        purpose: 'Conference',
        details: 'Annual industry conference and networking event',
        status: 'rejected',
        userId: regularUser2._id,
        approvedBy: adminUser._id,
        approvedAt: new Date(),
        rejectionReason: 'Vehicle not available for the requested date'
      }
    ];

    await VehicleRegistration.insertMany(registrations);

    console.log('✅ Demo data created successfully!');
    console.log('\n📋 Demo Accounts:');
    console.log('Admin: admin@example.com / admin123');
    console.log('User 1: john@example.com / user123');
    console.log('User 2: jane@example.com / user123');
    console.log('\n🚗 Sample registrations created with different statuses');

    process.exit(0);
  } catch (error) {
    console.error('Error creating demo data:', error);
    process.exit(1);
  }
};

createDemoData();
