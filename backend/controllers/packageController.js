const Package = require('../models/Package');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

const INVESTMENT_PLANS = {
  basic: { amount: 10, purchaseLimit: 500, unlimited: false },
  premium: { amount: 20, purchaseLimit: null, unlimited: true }
};

exports.getPlans = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    // Only show upgrade option for basic plan users
    const availablePlans = user.currentPlan === 'basic' ? 
      { premium: INVESTMENT_PLANS.premium } : 
      {};
    
    res.json({
      plans: INVESTMENT_PLANS,
      availablePlans: availablePlans,
      currentPlan: user.currentPlan,
      totalPurchased: user.totalInvestment,
      purchaseLimit: user.purchaseLimit,
      remainingLimit: user.purchaseLimit ? (user.purchaseLimit - user.totalInvestment) : 'Unlimited',
      canUpgrade: user.currentPlan === 'basic',
      userBalance: user.balance
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.upgradePlan = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    // Only basic plan users can upgrade
    if (user.currentPlan !== 'basic') {
      return res.status(400).json({ message: 'Upgrade not available for your plan' });
    }
    
    const upgradeAmount = 20; // Fixed $20 upgrade cost
    
    if (user.balance < upgradeAmount) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    // Expire old package
    await Package.updateMany(
      { userId: user._id, status: 'active' },
      { status: 'expired' }
    );

    // Create new premium package
    const newPackage = new Package({
      userId: user._id,
      packageType: 'premium',
      amount: upgradeAmount
    });
    await newPackage.save();

    // Update user
    user.balance -= upgradeAmount;
    user.currentPlan = 'premium';
    user.purchaseLimit = null; // Unlimited
    await user.save();

    // User upgrade transaction
    const transaction = new Transaction({
      userId: user._id,
      type: 'package_upgrade',
      amount: upgradeAmount,
      status: 'completed',
      description: 'Upgraded to premium plan ($20)'
    });
    await transaction.save();

    // Company gets full $20 (no parent distribution for upgrades)
    const companyTransaction = new Transaction({
      userId: user._id,
      type: 'company_earning',
      amount: upgradeAmount,
      status: 'completed',
      walletAddress: process.env.COMPANY_WALLET,
      description: `Package upgrade payment - Full $${upgradeAmount} to company wallet`
    });
    await companyTransaction.save();

    res.json({
      message: 'Plan upgraded successfully to Premium',
      package: newPackage,
      newBalance: user.balance,
      newPlan: 'premium',
      purchaseLimit: 'Unlimited'
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getCurrentPackage = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const currentPackage = await Package.findOne({ 
      userId: user._id, 
      status: 'active' 
    }).sort({ createdAt: -1 });
    
    res.json({
      currentPlan: user.currentPlan,
      purchaseLimit: user.purchaseLimit,
      totalPurchased: user.totalInvestment,
      remainingLimit: user.purchaseLimit ? (user.purchaseLimit - user.totalInvestment) : 'Unlimited',
      canUpgrade: user.currentPlan === 'basic',
      registrationAmount: user.registrationAmount,
      package: currentPackage
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
