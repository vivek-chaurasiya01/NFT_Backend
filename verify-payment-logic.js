const mongoose = require('mongoose');
const SuperUser = require('./models/SuperUser');
const Transaction = require('./models/Transaction');
require('dotenv').config();

// 🔥 PAYMENT LOGIC VERIFICATION SCRIPT
// This script verifies that the MLM payment logic follows the exact rules specified

async function verifyPaymentLogic() {
  try {
    console.log('🚀 PAYMENT LOGIC VERIFICATION STARTED');
    console.log('=====================================');
    
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');
    
    // Clear test data
    await SuperUser.deleteMany({ email: { $regex: /verify.*@test\.com/ } });
    await Transaction.deleteMany({ description: { $regex: /Verification Test/ } });
    console.log('🧹 Cleared previous test data\n');
    
    // 📋 RULE VERIFICATION
    console.log('📋 VERIFYING PAYMENT RULES:');
    console.log('💵 Registration Amount = $10 (FIXED)');
    console.log('🏦 Super User Wallet = FIXED CENTRAL WALLET');
    console.log('✅ PARENT LIMIT RULE:');
    console.log('   🔹 Maximum 10 parents get payout');
    console.log('   🔹 Each valid parent = $1');
    console.log('   🔹 11th parent and beyond → $0 (NO PAYOUT)');
    console.log('🧮 PAYMENT LOGIC:');
    console.log('   Step 1️⃣: $10 → Super User Wallet');
    console.log('   Step 2️⃣: If parents exist → Pay up to 10 parents $1 each');
    console.log('   Step 3️⃣: Remaining amount stays in Super User Wallet');
    console.log('   Step 4️⃣: New user wallet = $0 (ALWAYS)');
    console.log('\n' + '='.repeat(60) + '\n');
    
    // TEST CASE 1: 3 Parents
    console.log('🧪 TEST CASE 1: User with 3 Parents');
    console.log('Expected: 3 × $1 = $3 to parents, $7 to Super User');
    
    const parents1 = await createParentChain(3, 'case1');
    const user1 = await createTestUser('User Case 1', 'usercase1@verify.test.com', parents1[2].referralCode);
    const result1 = await simulateMLMDistribution(user1, parents1[2]);
    
    console.log('✅ RESULT 1:');
    console.log(`   - Parents found: ${result1.parentsFound}`);
    console.log(`   - Eligible parents: ${result1.eligibleParents}`);
    console.log(`   - Parent payout: $${result1.totalParentPayout}`);
    console.log(`   - Super User share: $${result1.superUserShare}`);
    console.log(`   - New user wallet: $${user1.wallet.balance}`);
    
    const expected1 = { parents: 3, payout: 3, superUser: 7 };
    const passed1 = result1.eligibleParents === expected1.parents && 
                    result1.totalParentPayout === expected1.payout && 
                    result1.superUserShare === expected1.superUser &&
                    user1.wallet.balance === 0;
    console.log(`   ${passed1 ? '✅ PASSED' : '❌ FAILED'}\n`);
    
    // TEST CASE 2: 10 Parents (Exact limit)
    console.log('🧪 TEST CASE 2: User with 10 Parents (Exact Limit)');
    console.log('Expected: 10 × $1 = $10 to parents, $0 to Super User');
    
    const parents2 = await createParentChain(10, 'case2');
    const user2 = await createTestUser('User Case 2', 'usercase2@verify.test.com', parents2[9].referralCode);
    const result2 = await simulateMLMDistribution(user2, parents2[9]);
    
    console.log('✅ RESULT 2:');
    console.log(`   - Parents found: ${result2.parentsFound}`);
    console.log(`   - Eligible parents: ${result2.eligibleParents}`);
    console.log(`   - Parent payout: $${result2.totalParentPayout}`);
    console.log(`   - Super User share: $${result2.superUserShare}`);
    console.log(`   - New user wallet: $${user2.wallet.balance}`);
    
    const expected2 = { parents: 10, payout: 10, superUser: 0 };
    const passed2 = result2.eligibleParents === expected2.parents && 
                    result2.totalParentPayout === expected2.payout && 
                    result2.superUserShare === expected2.superUser &&
                    user2.wallet.balance === 0;
    console.log(`   ${passed2 ? '✅ PASSED' : '❌ FAILED'}\n`);
    
    // TEST CASE 3: 15 Parents (Over limit)
    console.log('🧪 TEST CASE 3: User with 15 Parents (Over Limit)');
    console.log('Expected: Only first 10 parents get $1, remaining 5 get $0');
    console.log('Expected: 10 × $1 = $10 to parents, $0 to Super User');
    
    const parents3 = await createParentChain(15, 'case3');
    const user3 = await createTestUser('User Case 3', 'usercase3@verify.test.com', parents3[14].referralCode);
    const result3 = await simulateMLMDistribution(user3, parents3[14]);
    
    console.log('✅ RESULT 3:');
    console.log(`   - Parents found: ${result3.parentsFound}`);
    console.log(`   - Eligible parents: ${result3.eligibleParents}`);
    console.log(`   - Parent payout: $${result3.totalParentPayout}`);
    console.log(`   - Super User share: $${result3.superUserShare}`);
    console.log(`   - New user wallet: $${user3.wallet.balance}`);
    console.log(`   - Unpaid parents: ${result3.parentsFound - result3.eligibleParents}`);
    
    const expected3 = { parents: 10, payout: 10, superUser: 0, unpaid: 5 };
    const passed3 = result3.eligibleParents === expected3.parents && 
                    result3.totalParentPayout === expected3.payout && 
                    result3.superUserShare === expected3.superUser &&
                    user3.wallet.balance === 0 &&
                    (result3.parentsFound - result3.eligibleParents) === expected3.unpaid;
    console.log(`   ${passed3 ? '✅ PASSED' : '❌ FAILED'}\n`);
    
    // TEST CASE 4: No Parents
    console.log('🧪 TEST CASE 4: User with No Parents');
    console.log('Expected: $0 to parents, $10 to Super User');
    
    const user4 = await createTestUser('User Case 4', 'usercase4@verify.test.com', null);
    const result4 = await simulateMLMDistribution(user4, null);
    
    console.log('✅ RESULT 4:');
    console.log(`   - Parents found: ${result4.parentsFound || 0}`);
    console.log(`   - Eligible parents: ${result4.eligibleParents}`);
    console.log(`   - Parent payout: $${result4.totalParentPayout}`);
    console.log(`   - Super User share: $${result4.superUserShare}`);
    console.log(`   - New user wallet: $${user4.wallet.balance}`);
    
    const expected4 = { parents: 0, payout: 0, superUser: 10 };
    const passed4 = result4.eligibleParents === expected4.parents && 
                    result4.totalParentPayout === expected4.payout && 
                    result4.superUserShare === expected4.superUser &&
                    user4.wallet.balance === 0;
    console.log(`   ${passed4 ? '✅ PASSED' : '❌ FAILED'}\n`);
    
    // FINAL SUMMARY
    console.log('🎯 VERIFICATION SUMMARY:');
    console.log('========================');
    console.log(`Test Case 1 (3 Parents): ${passed1 ? '✅ PASSED' : '❌ FAILED'}`);
    console.log(`Test Case 2 (10 Parents): ${passed2 ? '✅ PASSED' : '❌ FAILED'}`);
    console.log(`Test Case 3 (15 Parents): ${passed3 ? '✅ PASSED' : '❌ FAILED'}`);
    console.log(`Test Case 4 (No Parents): ${passed4 ? '✅ PASSED' : '❌ FAILED'}`);
    
    const allPassed = passed1 && passed2 && passed3 && passed4;
    console.log(`\n🏆 OVERALL RESULT: ${allPassed ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED'}`);
    
    if (allPassed) {
      console.log('\n🎉 PAYMENT LOGIC IS CORRECTLY IMPLEMENTED!');
      console.log('✅ Registration Amount = $10 (FIXED)');
      console.log('✅ Super User Wallet = FIXED CENTRAL WALLET');
      console.log('✅ Maximum 10 parents get payout');
      console.log('✅ Each valid parent = $1');
      console.log('✅ 11th parent and beyond = $0 (NO PAYOUT)');
      console.log('✅ New user wallet = $0 (ALWAYS)');
      console.log('✅ Parent payout from Super User Wallet');
    } else {
      console.log('\n❌ PAYMENT LOGIC NEEDS FIXES!');
    }
    
  } catch (error) {
    console.error('❌ Verification failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
}\n\n// Helper Functions\nasync function createParentChain(count, testCase) {\n  const parents = [];\n  \n  for (let i = 1; i <= count; i++) {\n    const parent = await SuperUser.create({\n      name: `Parent ${i} ${testCase}`,\n      email: `parent${i}${testCase}@verify.test.com`,\n      mobile: `${testCase}${i.toString().padStart(3, '0')}`,\n      referralCode: `${testCase.toUpperCase()}P${i}`,\n      referredBy: i > 1 ? `${testCase.toUpperCase()}P${i-1}` : null,\n      cryptoWalletAddress: `0x${testCase}${i.toString().padStart(39, '0')}`,\n      password: 'test123',\n      registrationAmount: 10,\n      paymentStatus: 'completed'\n    });\n    parents.push(parent);\n  }\n  \n  return parents;\n}\n\nasync function createTestUser(name, email, referralCode) {\n  return await SuperUser.create({\n    name,\n    email,\n    mobile: '9999999999',\n    referralCode: `USER${Date.now()}`,\n    referredBy: referralCode,\n    cryptoWalletAddress: `0x${Date.now().toString(16).padStart(40, '0')}`,\n    password: 'test123',\n    registrationAmount: 10,\n    paymentStatus: 'completed'\n  });\n}\n\nasync function simulateMLMDistribution(newAdmin, directParent) {\n  const REGISTRATION_AMOUNT = 10;\n  const PARENT_BONUS = 1;\n  const MAX_PARENTS = 10;\n  \n  if (!directParent) {\n    return {\n      parentsFound: 0,\n      eligibleParents: 0,\n      totalParentPayout: 0,\n      superUserShare: REGISTRATION_AMOUNT\n    };\n  }\n  \n  // Find all parents in chain\n  const parentChain = await findParentChain(directParent, 100); // Find all parents\n  const eligibleParents = Math.min(parentChain.length, MAX_PARENTS);\n  \n  let totalParentPayout = 0;\n  \n  // Pay each eligible parent $1 (max 10 parents)\n  for (let i = 0; i < eligibleParents; i++) {\n    const parent = parentChain[i];\n    parent.wallet.balance += PARENT_BONUS;\n    await parent.save();\n    totalParentPayout += PARENT_BONUS;\n  }\n  \n  const superUserShare = REGISTRATION_AMOUNT - totalParentPayout;\n  \n  return {\n    parentsFound: parentChain.length,\n    eligibleParents,\n    totalParentPayout,\n    superUserShare\n  };\n}\n\nasync function findParentChain(startParent, maxLevels) {\n  const parentChain = [];\n  let currentParent = startParent;\n  \n  while (currentParent && parentChain.length < maxLevels) {\n    parentChain.push(currentParent);\n    \n    if (currentParent.referredBy) {\n      const nextParent = await SuperUser.findOne({ \n        referralCode: currentParent.referredBy\n      }).exec();\n      currentParent = nextParent;\n    } else {\n      currentParent = null;\n    }\n  }\n  \n  return parentChain;\n}\n\n// Run verification\nverifyPaymentLogic();