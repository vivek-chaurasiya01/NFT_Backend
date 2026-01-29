// Test script to create 15-level parent chain
const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const createParentChain = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/growtradenfts');
    console.log('Connected to MongoDB');

    const users = [];
    let previousReferralCode = null;

    // Create 15 users in chain
    for (let i = 1; i <= 15; i++) {
      const user = new User({
        name: `Parent ${i}`,
        email: `parent${i}@test.com`,
        mobile: `${1000000000 + i}`,
        password: 'hashedpassword',
        walletAddress: `0x${i.toString().padStart(40, '0')}`,
        referralCode: `P${i.toString().padStart(3, '0')}`,
        referredBy: previousReferralCode,
        isActive: true,
        balance: 0
      });

      await user.save();
      users.push(user);
      previousReferralCode = user.referralCode;
      console.log(`Created Parent ${i} with referral code: ${user.referralCode}`);
    }

    console.log('\\n15-level parent chain created successfully!');
    console.log(`Last referral code for testing: ${previousReferralCode}`);
    
    mongoose.disconnect();
  } catch (error) {
    console.error('Error:', error);
    mongoose.disconnect();
  }
};

createParentChain();