const mongoose = require('mongoose');
const SuperUser = require('./models/SuperUser');
require('dotenv').config();

async function testSuperUserUpdate() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');
    
    // Find SuperUser
    const superUser = await SuperUser.findOne({});
    console.log('SuperUser found:', superUser ? 'Yes' : 'No');
    
    if (superUser) {
      console.log('Current balance:', superUser.wallet.balance);
      
      // Update balance
      superUser.wallet.balance += 10;
      await superUser.save();
      
      console.log('Updated balance:', superUser.wallet.balance);
      
      // Verify update
      const updatedUser = await SuperUser.findById(superUser._id);
      console.log('Verified balance:', updatedUser.wallet.balance);
    }
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.disconnect();
  }
}

testSuperUserUpdate();