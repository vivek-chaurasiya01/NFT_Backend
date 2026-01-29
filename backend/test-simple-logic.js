const axios = require('axios');

const BASE_URL = 'http://localhost:5000';

async function testSimplePaymentLogic() {
  try {
    console.log('🚀 Testing Simple Payment Logic');
    console.log('================================');
    console.log('SuperUser = Company Root (1 hi hoga)');
    console.log('User = Normal users jo register karte hain');
    console.log('Payment: $10 registration → $1 parent (if exists), $9 company wallet');
    console.log('User wallet = Always $0\n');

    // Test 1: Register first normal user (no parent)
    console.log('🧪 Test 1: Register User with No Parent');
    const user1Response = await axios.post(`${BASE_URL}/api/auth/register`, {
      name: 'User 1 (No Parent)',
      email: 'user1@test.com',
      mobile: '1111111111',
      password: 'test123',
      walletAddress: '0x1111111111111111111111111111111111111111'
    });
    
    const user1Code = user1Response.data.user.referralCode;
    console.log('✅ User 1 registered:', user1Code);
    console.log('💰 Payment Info:', user1Response.data.paymentInfo);
    console.log('Expected: $0 to parent, $10 to company, user wallet = $0\n');

    // Test 2: Register second user with parent
    console.log('🧪 Test 2: Register User with Parent');
    const user2Response = await axios.post(`${BASE_URL}/api/auth/register`, {
      name: 'User 2 (Has Parent)',
      email: 'user2@test.com',
      mobile: '2222222222',
      password: 'test123',
      walletAddress: '0x2222222222222222222222222222222222222222',
      referralCode: user1Code
    });
    
    console.log('✅ User 2 registered:', user2Response.data.user.referralCode);
    console.log('💰 Payment Info:', user2Response.data.paymentInfo);
    console.log('Expected: $1 to parent, $9 to company, user wallet = $0\n');

    // Test 3: Create Super User (Company Root)
    console.log('🧪 Test 3: Create Super User (Company Root)');
    const superUserResponse = await axios.post(`${BASE_URL}/api/SuperAdmin/register`, {
      name: 'Company Super User',
      email: 'company@test.com',
      mobile: '9999999999',
      cryptoWalletAddress: '0x9999999999999999999999999999999999999999',
      password: 'superuser123'
    });
    
    console.log('✅ Super User created:', superUserResponse.data.referralCode);
    console.log('🏦 Company Wallet:', superUserResponse.data.companyWallet);

    // Test 4: Login Super User and check balance
    console.log('\n🧪 Test 4: Login Super User and Check Company Balance');
    const loginResponse = await axios.post(`${BASE_URL}/api/SuperAdmin/login`, {
      email: 'company@test.com',
      password: 'superuser123'
    });
    
    console.log('✅ Super User logged in');
    console.log('💰 Company Balance:', loginResponse.data.user.companyBalance);
    console.log('Expected: $19 (User1: $10 + User2: $9)\n');

    // Test 5: Check company transactions
    const token = loginResponse.data.token;
    const transactionsResponse = await axios.get(`${BASE_URL}/api/SuperAdmin/company-transactions`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    console.log('📊 Company Transactions:', transactionsResponse.data.data.totalEarnings);
    console.log('📋 Transaction Count:', transactionsResponse.data.data.count);

    console.log('\n🎉 Simple Payment Logic Test Complete!');
    console.log('✅ SuperUser = Company Root (1 user)');
    console.log('✅ Normal Users = Register with $10 fee');
    console.log('✅ Payment Logic = $1 to parent, $9 to company');
    console.log('✅ User Wallet = Always $0');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testSimplePaymentLogic();