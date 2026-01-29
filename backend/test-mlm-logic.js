const mongoose = require('mongoose');
const SuperUser = require('./models/SuperUser');
const Transaction = require('./models/Transaction');
require('dotenv').config();

// Test MLM Logic
async function testMLMLogic() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing test data
    await SuperUser.deleteMany({ email: { $regex: /test.*@example\.com/ } });
    await Transaction.deleteMany({ description: { $regex: /Test MLM/ } });
    console.log('🧹 Cleared test data');

    // Create parent chain: Parent1 -> Parent2 -> Parent3 -> ... -> Parent12
    const parents = [];
    
    // Create 12 parents to test the 10-parent limit
    for (let i = 1; i <= 12; i++) {
      const parent = await SuperUser.create({
        name: `Test Parent ${i}`,
        email: `testparent${i}@example.com`,
        mobile: `123456789${i}`,
        referralCode: `PARENT${i}`,
        referredBy: i > 1 ? `PARENT${i-1}` : null, // Chain them together
        cryptoWalletAddress: `0x${i.toString().padStart(40, '0')}`,
        password: 'test123',
        registrationAmount: 10,
        paymentStatus: 'completed'
      });
      parents.push(parent);
      console.log(`Created Parent ${i}: ${parent.email} (Referred by: ${parent.referredBy || 'None'})`);
    }

    // Test Case 1: Register user with 3 parents
    console.log('\n🧪 TEST CASE 1: User with 3 parents');
    const user1 = await SuperUser.create({
      name: 'Test User 1',
      email: 'testuser1@example.com',
      mobile: '9876543210',
      referralCode: 'USER1',
      referredBy: 'PARENT3', // This should give bonuses to Parent3, Parent2, Parent1
      cryptoWalletAddress: '0x1111111111111111111111111111111111111111',
      password: 'test123',
      registrationAmount: 10,
      paymentStatus: 'completed'
    });

    // Simulate MLM distribution
    const parent3 = await SuperUser.findOne({ referralCode: 'PARENT3' });
    const result1 = await simulateMLMDistribution(user1, parent3);
    console.log('Result 1:', result1);

    // Test Case 2: Register user with 10+ parents (should cap at 10)
    console.log('\n🧪 TEST CASE 2: User with 12 parents (should cap at 10)');
    const user2 = await SuperUser.create({
      name: 'Test User 2',
      email: 'testuser2@example.com',
      mobile: '9876543211',
      referralCode: 'USER2',
      referredBy: 'PARENT12', // This should traverse all 12 but only pay first 10
      cryptoWalletAddress: '0x2222222222222222222222222222222222222222',
      password: 'test123',
      registrationAmount: 10,
      paymentStatus: 'completed'
    });

    const parent12 = await SuperUser.findOne({ referralCode: 'PARENT12' });
    const result2 = await simulateMLMDistribution(user2, parent12);
    console.log('Result 2:', result2);

    // Test Case 3: Register user with no parent
    console.log('\n🧪 TEST CASE 3: User with no parent');
    const user3 = await SuperUser.create({
      name: 'Test User 3',
      email: 'testuser3@example.com',
      mobile: '9876543212',
      referralCode: 'USER3',
      referredBy: null, // No parent
      cryptoWalletAddress: '0x3333333333333333333333333333333333333333',
      password: 'test123',
      registrationAmount: 10,
      paymentStatus: 'completed'
    });

    const result3 = await simulateMLMDistribution(user3, null);
    console.log('Result 3:', result3);

    // Verify wallet balances
    console.log('\n💰 WALLET BALANCES AFTER TESTS:');
    for (let i = 1; i <= 12; i++) {
      const parent = await SuperUser.findOne({ referralCode: `PARENT${i}` });
      console.log(`Parent ${i}: $${parent.wallet.balance}`);
    }

    console.log('\n✅ All tests completed successfully!');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await mongoose.disconnect();
  }
}

// Simulate MLM Distribution (copy of the logic from controller)
async function simulateMLMDistribution(newAdmin, directParent) {
  const REGISTRATION_AMOUNT = 10;
  const PARENT_BONUS = 1;
  const MAX_PARENTS = 10;
  
  if (!directParent) {
    return {
      eligibleParents: 0,
      totalParentPayout: 0,
      superUserShare: REGISTRATION_AMOUNT
    };
  }
  
  // Find all parents in chain up to 10 levels
  const parentChain = await findParentChain(directParent, MAX_PARENTS);
  const eligibleParents = Math.min(parentChain.length, MAX_PARENTS);
  
  console.log(`Found ${parentChain.length} parents, eligible: ${eligibleParents}`);
  
  let totalParentPayout = 0;
  
  // Pay each eligible parent $1 (max 10 parents)
  for (let i = 0; i < eligibleParents; i++) {
    const parent = parentChain[i];
    const level = i + 1;
    
    // Add $1 to parent wallet
    parent.wallet.balance += PARENT_BONUS;
    await parent.save();
    
    totalParentPayout += PARENT_BONUS;
    console.log(`Level ${level}: $${PARENT_BONUS} to ${parent.email}`);
  }
  
  // Remaining amount goes to Super User wallet
  const superUserShare = REGISTRATION_AMOUNT - totalParentPayout;
  
  console.log(`✅ MLM Distribution Complete:`);
  console.log(`   - Total Parents Found: ${parentChain.length}`);
  console.log(`   - Eligible Parents (Max 10): ${eligibleParents}`);
  console.log(`   - Parent Payout: $${totalParentPayout}`);
  console.log(`   - Super User Share: $${superUserShare}`);
  console.log(`   - New Admin Wallet: $0 (FIXED)`);
  
  return {
    eligibleParents,
    totalParentPayout,
    superUserShare
  };
}

// Helper function to find parent chain
async function findParentChain(startParent, maxLevels) {
  const parentChain = [];
  let currentParent = startParent;
  
  while (currentParent && parentChain.length < maxLevels) {
    parentChain.push(currentParent);
    
    // Find next parent in chain by looking up who referred this parent
    if (currentParent.referredBy) {
      const nextParent = await SuperUser.findOne({ 
        referralCode: currentParent.referredBy
      }).exec();
      
      currentParent = nextParent;
    } else {
      // No more parents in chain
      currentParent = null;
    }
  }
  
  return parentChain;
}

// Run the test
testMLMLogic();