const User = require('../models/User');
const Transaction = require('../models/Transaction');

exports.activateWallet = async (req, res) => {
  try {
    console.log('Wallet activation request:', req.body);
    
    const { txHash, walletAddress } = req.body;
    
    if (!txHash || !walletAddress) {
      return res.status(400).json({ message: 'Transaction hash and wallet address required' });
    }

    const user = await User.findById(req.user._id);
    
    if (user.isActive) {
      return res.status(400).json({ message: 'Account already activated' });
    }

    console.log(`Processing activation for user: ${user.email}`);
    console.log(`Dummy payment accepted - TxHash: ${txHash}`);

    const transaction = new Transaction({
      userId: user._id,
      type: 'activation',
      amount: 10,
      status: 'completed',
      txHash,
      walletAddress,
      description: 'Account activation payment (dummy)'
    });

    await transaction.save();
    console.log('Activation transaction saved');

    // User gets $0 balance (as per new rule)
    user.isActive = true;
    user.activationPaid = true;
    user.balance = 0; // User wallet = $0
    await user.save();
    console.log(`User ${user.email} activated successfully with $0 balance`);

    await processReferralBonuses(user);
    console.log('Referral bonuses processed');

    res.json({ 
      message: 'Account activated successfully',
      user: {
        id: user._id,
        isActive: user.isActive,
        balance: user.balance // Always $0
      }
    });
  } catch (error) {
    console.error('Activation error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const processReferralBonuses = async (newUser) => {
  try {
    const registrationAmount = 10;
    
    // Step 1: $10 goes to Super User Wallet
    const superUserInitialTransaction = new Transaction({
      userId: newUser._id,
      type: 'company_earning',
      amount: registrationAmount,
      status: 'completed',
      walletAddress: process.env.COMPANY_WALLET,
      description: `Registration payment ($${registrationAmount}) to Super User wallet from ${newUser.name}`
    });
    await superUserInitialTransaction.save();
    console.log(`Step 1: $${registrationAmount} sent to Super User wallet`);
    
    // Step 2: Find eligible parents (max 10)
    const parents = [];
    let currentUser = newUser;
    
    for (let level = 1; level <= 10; level++) {
      if (!currentUser.referredBy) break;
      
      const parent = await User.findOne({ referralCode: currentUser.referredBy });
      if (!parent) break;
      
      if (parent.isActive) {
        parents.push({ user: parent, level });
      }
      
      currentUser = parent;
    }
    
    const eligibleParents = Math.min(parents.length, 10);
    console.log(`Found ${parents.length} parents, eligible: ${eligibleParents}`);
    
    // Step 3: Pay eligible parents $1 each from Super User wallet
    for (let i = 0; i < eligibleParents; i++) {
      const { user: parent, level } = parents[i];
      
      parent.balance += 1;
      parent.totalEarnings += 1;
      parent.mlmStats.levelEarnings[level - 1] = (parent.mlmStats.levelEarnings[level - 1] || 0) + 1;
      await parent.save();

      const bonusTransaction = new Transaction({
        userId: parent._id,
        type: 'referral_bonus',
        amount: 1,
        status: 'completed',
        description: `Level ${level} MLM bonus from ${newUser.name} (Parent ${i + 1}/${eligibleParents})`,
        referralLevel: level
      });
      await bonusTransaction.save();
      
      console.log(`Level ${level}: $1 given to parent ${i + 1} (${parent.email})`);
    }
    
    // Step 4: Deduct parent payouts from Super User wallet
    const totalParentPayout = eligibleParents * 1;
    if (totalParentPayout > 0) {
      const parentPayoutTransaction = new Transaction({
        userId: newUser._id,
        type: 'company_earning',
        amount: -totalParentPayout,
        status: 'completed',
        walletAddress: process.env.COMPANY_WALLET,
        description: `Parent payouts deduction (-$${totalParentPayout}) from Super User wallet - ${eligibleParents} parents paid`
      });
      await parentPayoutTransaction.save();
      console.log(`Step 4: $${totalParentPayout} deducted from Super User wallet for parent payouts`);
    }
    
    // Log unpaid parents (11th onwards)
    const unpaidParents = parents.length - eligibleParents;
    if (unpaidParents > 0) {
      console.log(`${unpaidParents} parents (11th onwards) received $0 as per 10-parent limit rule`);
    }
    
    const remainingInSuperWallet = registrationAmount - totalParentPayout;
    console.log(`Final: $${totalParentPayout} to ${eligibleParents} parents, $${remainingInSuperWallet} remains in Super User wallet`);
    
  } catch (error) {
    console.error('Error processing referral bonuses:', error);
  }
};

exports.withdraw = async (req, res) => {
  try {
    const { amount, walletAddress } = req.body;
    
    if (!amount || !walletAddress) {
      return res.status(400).json({ message: 'Amount and wallet address required' });
    }

    const user = await User.findById(req.user._id);
    
    if (user.balance < amount) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    if (amount < 5) {
      return res.status(400).json({ message: 'Minimum withdrawal amount is $5' });
    }

    const transaction = new Transaction({
      userId: user._id,
      type: 'withdrawal',
      amount,
      status: 'pending',
      walletAddress,
      description: 'Withdrawal request'
    });

    await transaction.save();

    user.balance -= amount;
    await user.save();

    res.json({ 
      message: 'Withdrawal request submitted',
      transaction: {
        id: transaction._id,
        amount,
        status: transaction.status
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getBalance = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ 
      balance: user.balance,
      totalEarnings: user.totalEarnings,
      isActive: user.isActive
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
