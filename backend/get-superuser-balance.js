const mongoose = require('mongoose');
const SuperUser = require('./models/SuperUser');
require('dotenv').config();

const getSuperUserBalance = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');

    const superUser = await SuperUser.findOne({ email: 'avdmin@test.com' });
    
    if (!superUser) {
      console.log('❌ SuperUser not found');
      process.exit(1);
    }

    console.log('🎯 SuperUser Balance Information:');
    console.log('📧 Email:', superUser.email);
    console.log('👤 Name:', superUser.name);
    console.log('💰 Wallet Balance:', superUser.wallet.balance);
    console.log('📱 Mobile:', superUser.mobile);
    console.log('🏦 Crypto Wallet:', superUser.cryptoWalletAddress);
    console.log('✅ Active Status:', superUser.isActive);
    console.log('💳 Payment Status:', superUser.paymentStatus);
    console.log('🔗 Referral Code:', superUser.referralCode);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error getting balance:', error);
    process.exit(1);
  }
};

getSuperUserBalance();