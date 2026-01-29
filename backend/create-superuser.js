const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const SuperUser = require('./models/SuperUser');
require('dotenv').config();

async function createSuperUser() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');

    // Delete existing SuperUser
    await SuperUser.deleteMany({});
    console.log('🗑️ Cleared existing SuperUsers');

    const hashedPassword = await bcrypt.hash('123456', 12);

    const superUser = await SuperUser.create({
      name: 'Super Admin',
      email: 'avdmin@test.com',
      mobile: '1234567890',
      referralCode: 'COMPANY_ROOT',
      cryptoWalletAddress: '0x742d35Cc6634C0532925a3b8D4C9db96590c6C87',
      password: hashedPassword,
      wallet: { balance: 0 }
    });

    console.log('✅ SuperUser created successfully');
    console.log('📧 Email:', superUser.email);
    console.log('🔑 Password: 123456');
    console.log('🏷️ Referral Code:', superUser.referralCode);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

createSuperUser();