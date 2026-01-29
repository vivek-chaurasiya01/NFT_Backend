const User = require("../models/User");
const NFTModel = require("../models/NFT");
const NFT = NFTModel.NFT;
const Package = require("../models/Package");
const Transaction = require("../models/Transaction");

// SYSTEM SETTINGS CONTROLLER
exports.getSystemSettings = async (req, res) => {
  try {
    const settings = {
      mlmSettings: {
        registrationFee: 10,
        maxLevels: 10,
        bonusPerLevel: 1,
        nftSaleDistribution: {
          userShare: 40,
          companyShare: 40,
          parentShare: 20
        }
      },
      nftSettings: {
        basePrice: 10,
        sellMultiplier: 2,
        batchSize: 4,
        autoUnlockBatch: true
      },
      packageSettings: {
        plans: {
          basic: { amount: 10, dailyLimit: 100, totalLimit: 1000 },
          plan25: { amount: 25, dailyLimit: 250, totalLimit: 2500 },
          plan50: { amount: 50, dailyLimit: 500, totalLimit: 5000 },
          plan100: { amount: 100, dailyLimit: 1000, totalLimit: 10000 },
          plan250: { amount: 250, dailyLimit: 2500, totalLimit: 25000 },
          plan500: { amount: 500, dailyLimit: 5000, totalLimit: 50000 }
        }
      },
      withdrawalSettings: {
        minimumAmount: 5,
        processingFee: 0,
        autoApprove: false,
        dailyLimit: 1000
      },
      systemStatus: {
        registrationEnabled: true,
        tradingEnabled: true,
        withdrawalEnabled: true,
        maintenanceMode: false
      }
    };

    res.status(200).json({
      success: true,
      data: settings
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE SYSTEM SETTINGS
exports.updateSystemSettings = async (req, res) => {
  try {
    const { settingType, settings } = req.body;

    // Validate setting type
    const validTypes = ['mlm', 'nft', 'package', 'withdrawal', 'system'];
    if (!validTypes.includes(settingType)) {
      return res.status(400).json({ message: "Invalid setting type" });
    }

    // Here you would typically save to database
    // For now, we'll just return success
    
    res.status(200).json({
      success: true,
      message: `${settingType} settings updated successfully`,
      updatedSettings: settings
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// USER MANAGEMENT
exports.getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;

    let filter = {};
    if (status) filter.isActive = status === 'active';
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { referralCode: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(filter)
      .select('name email referralCode isActive balance totalEarnings createdAt')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: {
        users,
        pagination: {
          current: parseInt(page),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// FREEZE/UNFREEZE USER
exports.toggleUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const { action } = req.body; // 'freeze' or 'unfreeze'

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (action === 'freeze') {
      user.isFrozen = true;
      user.canWithdraw = false;
      user.canTrade = false;
    } else if (action === 'unfreeze') {
      user.isFrozen = false;
      user.canWithdraw = true;
      user.canTrade = true;
    }

    await user.save();

    // Log admin action
    await Transaction.create({
      userId: user._id,
      type: 'admin_action',
      amount: 0,
      status: 'completed',
      description: `Account ${action}d by admin`
    });

    res.status(200).json({
      success: true,
      message: `User ${action}d successfully`,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isFrozen: user.isFrozen,
        canWithdraw: user.canWithdraw,
        canTrade: user.canTrade
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ADD/DEDUCT USER BALANCE
exports.adjustUserBalance = async (req, res) => {
  try {
    const { userId } = req.params;
    const { amount, type, reason } = req.body; // type: 'add' or 'deduct'

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const oldBalance = user.balance;
    
    if (type === 'add') {
      user.balance += parseFloat(amount);
    } else if (type === 'deduct') {
      if (user.balance < parseFloat(amount)) {
        return res.status(400).json({ message: "Insufficient balance" });
      }
      user.balance -= parseFloat(amount);
    }

    await user.save();

    // Log transaction
    await Transaction.create({
      userId: user._id,
      type: 'admin_adjustment',
      amount: type === 'add' ? parseFloat(amount) : -parseFloat(amount),
      status: 'completed',
      description: `Admin ${type}ed $${amount}. Reason: ${reason || 'No reason provided'}`
    });

    res.status(200).json({
      success: true,
      message: `Balance ${type}ed successfully`,
      data: {
        userId: user._id,
        oldBalance,
        newBalance: user.balance,
        adjustment: type === 'add' ? `+$${amount}` : `-$${amount}`
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// NFT MANAGEMENT
exports.getNFTStats = async (req, res) => {
  try {
    const totalNFTs = await NFT.countDocuments();
    const availableNFTs = await NFT.countDocuments({ status: 'available' });
    const soldNFTs = await NFT.countDocuments({ status: 'sold' });
    const lockedNFTs = await NFT.countDocuments({ status: 'locked' });

    const nftsByBatch = await NFT.aggregate([
      { $group: { _id: '$batchId', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        overview: {
          total: totalNFTs,
          available: availableNFTs,
          sold: soldNFTs,
          locked: lockedNFTs
        },
        batchDistribution: nftsByBatch
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// CREATE NFT BATCH
exports.createNFTBatch = async (req, res) => {
  try {
    const { batchSize = 4, basePrice = 10 } = req.body;

    // Get next batch number
    const lastBatch = await NFT.findOne().sort({ batchId: -1 });
    const nextBatchId = lastBatch ? lastBatch.batchId + 1 : 1;

    const nfts = [];
    for (let i = 1; i <= batchSize; i++) {
      const nft = await NFT.create({
        userId: null, // Admin NFTs have null userId
        nftId: `ADMIN_BATCH_${nextBatchId}_${i}_${Date.now()}`,
        batchId: nextBatchId,
        batchPosition: i, // Add required batchPosition
        buyPrice: basePrice,
        sellPrice: basePrice * 2,
        status: 'available', // Use correct enum value
        generation: 1
      });
      nfts.push(nft);
    }

    res.status(201).json({
      success: true,
      message: `Created batch ${nextBatchId} with ${batchSize} NFTs`,
      data: {
        batchId: nextBatchId,
        nftsCreated: nfts.length,
        basePrice,
        nfts
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// WITHDRAWAL MANAGEMENT
exports.getPendingWithdrawals = async (req, res) => {
  try {
    const withdrawals = await Transaction.find({
      type: 'withdrawal',
      status: 'pending'
    })
    .populate('userId', 'name email')
    .sort({ createdAt: -1 });

    const totalPending = withdrawals.reduce((sum, w) => sum + Math.abs(w.amount), 0);

    res.status(200).json({
      success: true,
      data: {
        withdrawals,
        summary: {
          count: withdrawals.length,
          totalAmount: totalPending
        }
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// APPROVE/REJECT WITHDRAWAL
exports.processWithdrawal = async (req, res) => {
  try {
    const { transactionId } = req.params;
    const { action, reason, txHash } = req.body; // action: 'approve' or 'reject'

    const withdrawal = await Transaction.findById(transactionId)
      .populate('userId', 'name email');

    if (!withdrawal) {
      return res.status(404).json({ message: "Withdrawal not found" });
    }

    if (withdrawal.status !== 'pending') {
      return res.status(400).json({ message: "Withdrawal already processed" });
    }

    if (action === 'approve') {
      withdrawal.status = 'completed';
      withdrawal.txHash = txHash;
      withdrawal.description += ` | Approved by admin`;
    } else if (action === 'reject') {
      withdrawal.status = 'failed';
      withdrawal.description += ` | Rejected: ${reason || 'No reason provided'}`;
      
      // Refund balance to user
      const user = await User.findById(withdrawal.userId._id);
      user.balance += Math.abs(withdrawal.amount);
      await user.save();
    }

    await withdrawal.save();

    res.status(200).json({
      success: true,
      message: `Withdrawal ${action}ed successfully`,
      data: {
        transactionId: withdrawal._id,
        amount: Math.abs(withdrawal.amount),
        user: withdrawal.userId.name,
        status: withdrawal.status
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// SYSTEM STATISTICS
exports.getSystemStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const frozenUsers = await User.countDocuments({ isFrozen: true });

    const totalBalance = await User.aggregate([
      { $group: { _id: null, total: { $sum: '$balance' } } }
    ]);

    const totalEarnings = await User.aggregate([
      { $group: { _id: null, total: { $sum: '$totalEarnings' } } }
    ]);

    const companyEarnings = await Transaction.aggregate([
      { $match: { type: 'company_earning' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const todayTransactions = await Transaction.countDocuments({
      createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) }
    });

    const packageStats = await Package.aggregate([
      { $group: { _id: '$packageType', count: { $sum: 1 } } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          active: activeUsers,
          frozen: frozenUsers,
          inactive: totalUsers - activeUsers
        },
        financial: {
          totalUserBalance: totalBalance[0]?.total || 0,
          totalUserEarnings: totalEarnings[0]?.total || 0,
          companyEarnings: companyEarnings[0]?.total || 0
        },
        activity: {
          todayTransactions,
          packageDistribution: packageStats
        },
        lastUpdated: new Date()
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// BULK OPERATIONS
exports.bulkUserAction = async (req, res) => {
  try {
    const { userIds, action, data } = req.body;
    // action: 'freeze', 'unfreeze', 'add_balance', 'deduct_balance'

    if (!Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({ message: "User IDs array required" });
    }

    const results = [];

    for (const userId of userIds) {
      try {
        const user = await User.findById(userId);
        if (!user) continue;

        switch (action) {
          case 'freeze':
            user.isFrozen = true;
            user.canWithdraw = false;
            user.canTrade = false;
            break;
          case 'unfreeze':
            user.isFrozen = false;
            user.canWithdraw = true;
            user.canTrade = true;
            break;
          case 'add_balance':
            user.balance += parseFloat(data.amount || 0);
            break;
          case 'deduct_balance':
            if (user.balance >= parseFloat(data.amount || 0)) {
              user.balance -= parseFloat(data.amount || 0);
            }
            break;
        }

        await user.save();
        results.push({ userId, status: 'success' });

        // Log action
        await Transaction.create({
          userId: user._id,
          type: 'admin_bulk_action',
          amount: 0,
          status: 'completed',
          description: `Bulk ${action} by admin`
        });

      } catch (err) {
        results.push({ userId, status: 'failed', error: err.message });
      }
    }

    res.status(200).json({
      success: true,
      message: `Bulk ${action} completed`,
      results
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};