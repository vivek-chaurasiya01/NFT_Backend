const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const addBalance = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');

    const email = process.argv[2] || 'test@example.com';
    const amount = parseInt(process.argv[3]) || 50;

    // Add balance to user
    const result = await User.updateOne(
      { email: email },
      { $inc: { balance: amount } }
    );

    if (result.matchedCount === 0) {
      console.log('❌ User not found:', email);
    } else {
      console.log(`✅ Added $${amount} balance to ${email}`);
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error adding balance:', error);
    process.exit(1);
  }
};

addBalance();