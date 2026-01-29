const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { NFT, NFTBatch } = require('../models/NFT');
const userController = require('../controllers/userController');

const adminAuth = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (user.email !== 'admin@growtradenfts.com') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    next();
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// ========== ADMIN IMPERSONATION ENDPOINTS ==========
// Admin can view any user's data without user token

// Get User Dashboard (Admin View)
router.get('/user/:userId/dashboard', auth, adminAuth, async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId).populate('teamMembers', 'isActive');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const totalTransactions = await Transaction.countDocuments({ userId });
    const recentTransactions = await Transaction.find({ userId })
      .sort({ createdAt: -1 })
      .limit(5);
    
    const userNFTs = await NFT.countDocuments({ userId, status: 'sold' });
    
    const stats = {
      balance: user.balance,
      totalEarnings: user.totalEarnings,
      teamSize: user.teamMembers.length,
      activeTeamMembers: user.teamMembers.filter(member => member.isActive).length,
      totalTransactions,
      recentTransactions,
      nftCount: userNFTs,
      dailyInvestment: user.dailyInvestment,
      totalInvestment: user.totalInvestment,
      currentPlan: user.currentPlan,
      userInfo: {
        name: user.name,
        email: user.email,
        referralCode: user.referralCode,
        isActive: user.isActive
      }
    };
    
    res.json({ stats, message: 'Admin viewing user dashboard' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get User NFTs (Admin View)
router.get('/user/:userId/nfts', auth, adminAuth, async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const nfts = await NFT.find({ userId }).sort({ createdAt: -1 });
    
    const stats = {
      total: nfts.length,
      holding: nfts.filter(n => n.status === 'hold').length,
      sold: nfts.filter(n => n.status === 'sold').length,
      holdNFTs: nfts.filter(n => n.holdStatus === 'hold').length,
      sellNFTs: nfts.filter(n => n.holdStatus === 'sell').length,
      totalProfit: nfts.reduce((sum, n) => sum + (n.profit || 0), 0),
      totalValue: nfts.reduce((sum, n) => sum + (n.buyPrice || 0), 0)
    };
    
    res.json({ 
      nfts, 
      stats,
      userInfo: { name: user.name, email: user.email },
      message: 'Admin viewing user NFTs'
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get User Transactions (Admin View)
router.get('/user/:userId/transactions', auth, adminAuth, async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const transactions = await Transaction.find({ userId })
      .sort({ createdAt: -1 })
      .limit(100);
    
    res.json({ 
      transactions,
      userInfo: { name: user.name, email: user.email },
      message: 'Admin viewing user transactions'
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get User MLM Tree (Admin View)
router.get('/user/:userId/mlm-tree', auth, adminAuth, async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId)
      .populate('teamMembers', 'name email isActive createdAt teamMembers totalEarnings');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const directReferrals = await User.find({ referredBy: user.referralCode })
      .select('name email isActive createdAt teamMembers totalEarnings')
      .populate('teamMembers', 'name');
    
    res.json({ 
      tree: {
        user: {
          name: user.name,
          email: user.email,
          referralCode: user.referralCode,
          totalEarnings: user.totalEarnings
        },
        directReferrals
      },
      message: 'Admin viewing user MLM tree'
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get User MLM Earnings (Admin View)
router.get('/user/:userId/mlm-earnings', auth, adminAuth, async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const levelEarnings = await Transaction.aggregate([
      { $match: { userId: user._id, type: 'referral_bonus', status: 'completed' } },
      { $group: { 
        _id: '$referralLevel', 
        amount: { $sum: '$amount' },
        count: { $sum: 1 }
      }},
      { $sort: { _id: 1 } }
    ]);
    
    const earnings = levelEarnings.map(item => ({
      level: item._id,
      amount: item.amount,
      count: item.count
    }));
    
    const stats = {
      totalReferrals: user.mlmStats.totalReferrals,
      activeReferrals: user.mlmStats.activeReferrals,
      totalEarnings: user.totalEarnings,
      missedEarnings: user.mlmStats.missedEarnings,
      referralCode: user.referralCode
    };
    
    res.json({ 
      earnings, 
      stats,
      userInfo: { name: user.name, email: user.email },
      message: 'Admin viewing user MLM earnings'
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get User Profile (Admin View)
router.get('/user/:userId/profile', auth, adminAuth, async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId)
      .populate('teamMembers', 'name email isActive')
      .select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json({ 
      user,
      message: 'Admin viewing user profile'
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ========== ORIGINAL ADMIN ENDPOINTS ==========

// Get Dashboard Stats
router.get('/dashboard', auth, adminAuth, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const totalNFTs = await NFT.countDocuments();
    const totalTransactions = await Transaction.countDocuments();
    
    res.json({
      success: true,
      data: {
        totalUsers,
        activeUsers,
        totalNFTs,
        totalTransactions
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get All Users
router.get('/users', auth, adminAuth, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Freeze/Unfreeze User
router.patch('/users/:userId/freeze', auth, adminAuth, async (req, res) => {
  try {
    const { isFrozen } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { isFrozen },
      { new: true }
    );
    res.json({ success: true, message: 'User updated', data: user });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Control Trading
router.patch('/users/:userId/trading', auth, adminAuth, async (req, res) => {
  try {
    const { canTrade } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { canTrade },
      { new: true }
    );
    res.json({ success: true, message: 'Trading permission updated', data: user });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Control Withdrawal
router.patch('/users/:userId/withdrawal', auth, adminAuth, async (req, res) => {
  try {
    const { canWithdraw } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { canWithdraw },
      { new: true }
    );
    res.json({ success: true, message: 'Withdrawal permission updated', data: user });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get All NFTs
router.get('/nfts', auth, adminAuth, async (req, res) => {
  try {
    const nfts = await NFT.find().populate('userId', 'name email');
    res.json({ success: true, data: nfts });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create NFT Batch
router.post('/nft-batch', auth, adminAuth, async (req, res) => {
  try {
    const { batchNumber, totalNFTs, basePrice } = req.body;
    const batch = new NFTBatch({
      batchNumber,
      totalNFTs: totalNFTs || 4,
      basePrice: basePrice || 10
    });
    await batch.save();
    res.json({ success: true, message: 'NFT batch created', data: batch });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Unlock NFT Batch
router.patch('/nft-batch/:batchId/unlock', auth, adminAuth, async (req, res) => {
  try {
    const batch = await NFTBatch.findByIdAndUpdate(
      req.params.batchId,
      { isUnlocked: true },
      { new: true }
    );
    res.json({ success: true, message: 'Batch unlocked', data: batch });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get MLM Stats
router.get('/mlm-stats', auth, adminAuth, async (req, res) => {
  try {
    const users = await User.find().select('mlmStats name email');
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get Company Wallet Balance
router.get('/company-balance', auth, adminAuth, async (req, res) => {
  try {
    const totalEarnings = await Transaction.aggregate([
      { $match: { type: 'company_earning' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    
    const sourceBreakdown = await Transaction.aggregate([
      { $match: { type: 'company_earning' } },
      { 
        $group: {
          _id: {
            $cond: [
              { $regex: ['$description', 'MLM'] }, 'MLM Distribution',
              { $cond: [
                { $regex: ['$description', 'Package upgrade'] }, 'Package Upgrades',
                { $cond: [
                  { $regex: ['$description', 'NFT sale -'] }, 'NFT Sales (40%)',
                  'Parent Share (20%)'
                ]}
              ]}
            ]
          },
          amount: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]);
    
    res.json({ 
      success: true, 
      data: {
        companyWallet: process.env.COMPANY_WALLET,
        totalBalance: totalEarnings[0]?.total || 0,
        sourceBreakdown,
        lastUpdated: new Date()
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get Company Wallet Transactions
router.get('/company-transactions', auth, adminAuth, async (req, res) => {
  try {
    const companyTransactions = await Transaction.find({ 
      type: 'company_earning' 
    })
    .populate('userId', 'name email')
    .sort({ createdAt: -1 });
    
    const totalEarnings = await Transaction.aggregate([
      { $match: { type: 'company_earning' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    
    res.json({ 
      success: true, 
      data: {
        transactions: companyTransactions,
        totalEarnings: totalEarnings[0]?.total || 0,
        companyWallet: process.env.COMPANY_WALLET
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// DEMO PAYMENT - Add Balance (Fake Payment)
router.post('/demo-add-balance', auth, async (req, res) => {
  try {
    const { amount } = req.body;
    
    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Invalid amount' });
    }
    
    const user = await User.findById(req.user._id);
    
    // Add balance directly (fake payment)
    user.balance += parseFloat(amount);
    await user.save();
    
    // Create transaction record
    const transaction = new Transaction({
      userId: user._id,
      type: 'demo_payment',
      amount: parseFloat(amount),
      status: 'completed',
      description: `Demo payment - Balance added $${amount}`,
      txHash: `DEMO_${Date.now()}_${Math.random().toString(36).substring(7)}`
    });
    await transaction.save();
    
    res.json({
      success: true,
      message: `$${amount} added to your balance successfully!`,
      newBalance: user.balance,
      transaction: {
        id: transaction._id,
        amount: transaction.amount,
        txHash: transaction.txHash
      }
    });
    
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;