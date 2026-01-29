const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

async function addTestBalance() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/growtradenfts');
    
    // Add balance to users
    const user1 = await User.findOne({ email: 'user1@test.com' });
    if (user1) {
      user1.balance += 50;
      await user1.save();
      console.log(`Added $50 to ${user1.email}. New balance: $${user1.balance}`);
    }
    
    const user2 = await User.findOne({ email: 'user2@test.com' });
    if (user2) {
      user2.balance += 50;
      await user2.save();
      console.log(`Added $50 to ${user2.email}. New balance: $${user2.balance}`);
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

addTestBalance();