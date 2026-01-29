const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

async function addBalance() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/growtradenfts');
    
    // Add $50 to parent user
    const parent = await User.findOne({ email: 'parent@example.com' });
    if (parent) {
      parent.balance += 50;
      await parent.save();
      console.log(`Added $50 to ${parent.email}. New balance: $${parent.balance}`);
    }
    
    // Add $30 to child1 user
    const child1 = await User.findOne({ email: 'child1@example.com' });
    if (child1) {
      child1.balance += 30;
      await child1.save();
      console.log(`Added $30 to ${child1.email}. New balance: $${child1.balance}`);
    }
    
    // Add $40 to child2 user
    const child2 = await User.findOne({ email: 'child2@example.com' });
    if (child2) {
      child2.balance += 40;
      await child2.save();
      console.log(`Added $40 to ${child2.email}. New balance: $${child2.balance}`);
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

addBalance();