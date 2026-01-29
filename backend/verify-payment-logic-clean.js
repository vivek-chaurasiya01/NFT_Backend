const mongoose = require('mongoose');
const SuperUser = require('./models/SuperUser');
const Transaction = require('./models/Transaction');
require('dotenv').config();

// 🔥 PAYMENT LOGIC VERIFICATION SCRIPT
async function verifyPaymentLogic() {
  try {
    console.log('🚀 PAYMENT LOGIC VERIFICATION STARTED');
    console.log('=====================================');
    
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');
    
    await SuperUser.deleteMany({ email: { $regex: /verify.*@test\.com/ } });
    console.log('🧹 Cleared test data\n');
    
    console.log('📋 VERIFYING PAYMENT RULES:');
    console.log('💵 Registration Amount = $10 (FIXED)');
    console.log('🏦 Super User Wallet = FIXED CENTRAL WALLET');
    console.log('✅ PARENT LIMIT RULE:');
    console.log('   🔹 Maximum 10 parents get payout');
    console.log('   🔹 Each valid parent = $1');
    console.log('   🔹 11th parent and beyond → $0 (NO PAYOUT)');
    console.log('\n' + '='.repeat(60) + '\n');
    
    // TEST CASE 1: 3 Parents
    console.log('🧪 TEST CASE 1: User with 3 Parents');
    const parents1 = await createParentChain(3, 'case1');
    const user1 = await createTestUser('User Case 1', 'usercase1@verify.test.com', parents1[2].referralCode);
    const result1 = await simulateMLMDistribution(user1, parents1[2]);
    
    console.log('✅ RESULT 1:');
    console.log(`   - Parents found: ${result1.parentsFound}`);
    console.log(`   - Eligible parents: ${result1.eligibleParents}`);
    console.log(`   - Parent payout: $${result1.totalParentPayout}`);
    console.log(`   - Super User share: $${result1.superUserShare}`);
    
    const passed1 = result1.eligibleParents === 3 && result1.totalParentPayout === 3 && result1.superUserShare === 7;
    console.log(`   ${passed1 ? '✅ PASSED' : '❌ FAILED'}\n`);
    
    // TEST CASE 2: 10 Parents
    console.log('🧪 TEST CASE 2: User with 10 Parents');
    const parents2 = await createParentChain(10, 'case2');
    const user2 = await createTestUser('User Case 2', 'usercase2@verify.test.com', parents2[9].referralCode);
    const result2 = await simulateMLMDistribution(user2, parents2[9]);
    
    console.log('✅ RESULT 2:');
    console.log(`   - Parents found: ${result2.parentsFound}`);
    console.log(`   - Eligible parents: ${result2.eligibleParents}`);
    console.log(`   - Parent payout: $${result2.totalParentPayout}`);
    console.log(`   - Super User share: $${result2.superUserShare}`);
    
    const passed2 = result2.eligibleParents === 10 && result2.totalParentPayout === 10 && result2.superUserShare === 0;
    console.log(`   ${passed2 ? '✅ PASSED' : '❌ FAILED'}\n`);
    
    // TEST CASE 3: 15 Parents (Over limit)
    console.log('🧪 TEST CASE 3: User with 15 Parents (Over Limit)');
    const parents3 = await createParentChain(15, 'case3');
    const user3 = await createTestUser('User Case 3', 'usercase3@verify.test.com', parents3[14].referralCode);
    const result3 = await simulateMLMDistribution(user3, parents3[14]);
    
    console.log('✅ RESULT 3:');
    console.log(`   - Parents found: ${result3.parentsFound}`);
    console.log(`   - Eligible parents: ${result3.eligibleParents}`);
    console.log(`   - Parent payout: $${result3.totalParentPayout}`);
    console.log(`   - Super User share: $${result3.superUserShare}`);
    console.log(`   - Unpaid parents: ${result3.parentsFound - result3.eligibleParents}`);
    
    const passed3 = result3.eligibleParents === 10 && result3.totalParentPayout === 10 && result3.superUserShare === 0;
    console.log(`   ${passed3 ? '✅ PASSED' : '❌ FAILED'}\n`);
    
    // FINAL SUMMARY
    console.log('🎯 VERIFICATION SUMMARY:');
    console.log('========================');
    console.log(`Test Case 1 (3 Parents): ${passed1 ? '✅ PASSED' : '❌ FAILED'}`);
    console.log(`Test Case 2 (10 Parents): ${passed2 ? '✅ PASSED' : '❌ FAILED'}`);
    console.log(`Test Case 3 (15 Parents): ${passed3 ? '✅ PASSED' : '❌ FAILED'}`);
    
    const allPassed = passed1 && passed2 && passed3;
    console.log(`\n🏆 OVERALL RESULT: ${allPassed ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED'}`);
    
  } catch (error) {
    console.error('❌ Verification failed:', error);
  } finally {
    await mongoose.disconnect();
  }
}

async function createParentChain(count, testCase) {
  const parents = [];
  for (let i = 1; i <= count; i++) {
    const parent = await SuperUser.create({
      name: `Parent ${i} ${testCase}`,
      email: `parent${i}${testCase}@verify.test.com`,
      mobile: `${testCase}${i.toString().padStart(3, '0')}`,
      referralCode: `${testCase.toUpperCase()}P${i}`,
      referredBy: i > 1 ? `${testCase.toUpperCase()}P${i-1}` : null,
      cryptoWalletAddress: `0x${testCase}${i.toString().padStart(39, '0')}`,
      password: 'test123'
    });
    parents.push(parent);
  }
  return parents;
}

async function createTestUser(name, email, referralCode) {
  return await SuperUser.create({
    name,
    email,
    mobile: '9999999999',
    referralCode: `USER${Date.now()}`,
    referredBy: referralCode,
    cryptoWalletAddress: `0x${Date.now().toString(16).padStart(40, '0')}`,
    password: 'test123'
  });
}

async function simulateMLMDistribution(newAdmin, directParent) {
  const REGISTRATION_AMOUNT = 10;
  const PARENT_BONUS = 1;
  const MAX_PARENTS = 10;
  
  if (!directParent) {
    return { parentsFound: 0, eligibleParents: 0, totalParentPayout: 0, superUserShare: REGISTRATION_AMOUNT };
  }
  
  const parentChain = await findParentChain(directParent, 100);
  const eligibleParents = Math.min(parentChain.length, MAX_PARENTS);
  
  let totalParentPayout = 0;
  for (let i = 0; i < eligibleParents; i++) {
    const parent = parentChain[i];
    parent.wallet.balance += PARENT_BONUS;
    await parent.save();
    totalParentPayout += PARENT_BONUS;
  }
  
  const superUserShare = REGISTRATION_AMOUNT - totalParentPayout;
  
  return {
    parentsFound: parentChain.length,
    eligibleParents,
    totalParentPayout,
    superUserShare
  };
}

async function findParentChain(startParent, maxLevels) {
  const parentChain = [];
  let currentParent = startParent;
  
  while (currentParent && parentChain.length < maxLevels) {
    parentChain.push(currentParent);
    
    if (currentParent.referredBy) {
      const nextParent = await SuperUser.findOne({ 
        referralCode: currentParent.referredBy
      }).exec();
      currentParent = nextParent;
    } else {
      currentParent = null;
    }
  }
  
  return parentChain;
}

verifyPaymentLogic();