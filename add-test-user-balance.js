const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

async function addBalanceToUser() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');

    const user = await User.findOne({ email: 'testuser@test.com' });
    if (!user) {
      console.log('❌ User not found');
      return;
    }

    user.balance += 50;
    await user.save();

    console.log(`✅ Added $50 to ${user.email}. New balance: $${user.balance}`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

addBalanceToUser();