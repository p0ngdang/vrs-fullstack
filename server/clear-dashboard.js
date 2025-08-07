const mongoose = require('mongoose');
const VehicleRegistration = require('./models/VehicleRegistration');
require('dotenv').config();

const clearDashboard = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Delete all vehicle registrations
    const result = await VehicleRegistration.deleteMany({});
    console.log(`✅ Cleared ${result.deletedCount} vehicle registrations from dashboard`);

    console.log('\n🎯 Dashboard Content Cleared Successfully!');
    console.log('📊 All users now have empty dashboards');
    console.log('🔄 Users can start creating new registrations');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error clearing dashboard:', error);
    process.exit(1);
  }
};

clearDashboard();
