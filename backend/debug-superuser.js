const mongoose = require('mongoose');
const SuperUser = require('./models/SuperUser');
require('dotenv').config();

async function checkSuperUser() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');

    const superUsers = await SuperUser.find({});
    console.log('SuperUsers found:', superUsers.length);
    
    superUsers.forEach(user => {
      console.log('---');
      console.log('ID:', user._id);
      console.log('Name:', user.name);
      console.log('Email:', user.email);
      console.log('Password (first 20 chars):', user.password.substring(0, 20) + '...');
      console.log('Referral Code:', user.referralCode);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

checkSuperUser();