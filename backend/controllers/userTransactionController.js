const User = require('../models/User');
const Transaction = require('../models/Transaction');

// Get All User Registration Transactions
exports.getUserRegistrationTransactions = async (req, res) => {
  try {
    // Get all users with their registration info
    const users = await User.find({})
      .select('name email mobile referralCode referredBy currentPlan registrationAmount createdAt isActive')
      .sort({ createdAt: -1 });

    const userTransactions = [];

    for (const user of users) {
      // Find parent transactions for this user's registration
      const parentTransactions = await Transaction.find({
        type: 'referral_bonus',
        description: { $regex: new RegExp(user.name, 'i') }
      }).populate('userId', 'name email referralCode');

      // Find company transaction for this user's registration
      const companyTransaction = await Transaction.findOne({
        userId: user._id,
        type: 'company_earning',
        description: { $regex: /User registration|Registration payment/ }
      });

      // Calculate values
      const registrationAmount = user.registrationAmount || (user.currentPlan === 'basic' ? 10 : 20);
      const totalParents = parentTransactions.length;
      const totalToParents = parentTransactions.reduce((sum, tx) => sum + tx.amount, 0);
      const companyProfit = companyTransaction ? companyTransaction.amount : registrationAmount;

      // Get parent details
      const parentDetails = parentTransactions.map(tx => ({
        name: tx.userId.name,
        email: tx.userId.email,
        referralCode: tx.userId.referralCode,
        bonus: tx.amount,
        level: tx.referralLevel || 1
      }));

      userTransactions.push({
        userId: user._id,
        userName: user.name,
        userEmail: user.email,
        referralCode: user.referralCode,
        mobileNumber: user.mobile,
        registrationAmount: registrationAmount,
        totalParents: totalParents,
        totalToParents: totalToParents,
        companyProfit: companyProfit,
        status: user.isActive ? 'Active' : 'Inactive',
        registrationDate: user.createdAt,
        currentPlan: user.currentPlan,
        parentDetails: parentDetails,
        distribution: {
          parentsPercentage: totalParents > 0 ? ((totalToParents / registrationAmount) * 100).toFixed(1) : '0.0',
          companyPercentage: ((companyProfit / registrationAmount) * 100).toFixed(1)
        }
      });
    }

    // Calculate summary
    const summary = {
      totalUsers: userTransactions.length,
      totalRegistrationAmount: userTransactions.reduce((sum, tx) => sum + tx.registrationAmount, 0),
      totalToParents: userTransactions.reduce((sum, tx) => sum + tx.totalToParents, 0),
      totalCompanyProfit: userTransactions.reduce((sum, tx) => sum + tx.companyProfit, 0),
      activeUsers: userTransactions.filter(tx => tx.status === 'Active').length,
      usersWithParents: userTransactions.filter(tx => tx.totalParents > 0).length
    };

    res.json({
      success: true,
      data: {
        userTransactions,
        summary,
        message: `${summary.totalUsers} users registered. Total: $${summary.totalRegistrationAmount}, Parents: $${summary.totalToParents}, Company: $${summary.totalCompanyProfit}`
      }
    });

  } catch (error) {
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
};

// Get Single User Registration Transaction
exports.getSingleUserRegistrationTransaction = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId)
      .select('name email mobile referralCode referredBy currentPlan registrationAmount createdAt isActive');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Find parent transactions
    const parentTransactions = await Transaction.find({
      type: 'referral_bonus',
      description: { $regex: new RegExp(user.name, 'i') }
    }).populate('userId', 'name email referralCode');

    // Find company transaction
    const companyTransaction = await Transaction.findOne({
      userId: user._id,
      type: 'company_earning',
      description: { $regex: /User registration|Registration payment/ }
    });

    // Calculate values
    const registrationAmount = user.registrationAmount || (user.currentPlan === 'basic' ? 10 : 20);
    const totalParents = parentTransactions.length;
    const totalToParents = parentTransactions.reduce((sum, tx) => sum + tx.amount, 0);
    const companyProfit = companyTransaction ? companyTransaction.amount : registrationAmount;

    // Get parent details
    const parentDetails = parentTransactions.map(tx => ({
      name: tx.userId.name,
      email: tx.userId.email,
      referralCode: tx.userId.referralCode,
      bonus: tx.amount,
      level: tx.referralLevel || 1,
      transactionId: tx._id,
      date: tx.createdAt
    }));

    const userTransaction = {
      userId: user._id,
      userName: user.name,
      userEmail: user.email,
      referralCode: user.referralCode,
      mobileNumber: user.mobile,
      registrationAmount: registrationAmount,
      totalParents: totalParents,
      totalToParents: totalToParents,
      companyProfit: companyProfit,
      status: user.isActive ? 'Active' : 'Inactive',
      registrationDate: user.createdAt,
      currentPlan: user.currentPlan,
      parentDetails: parentDetails,
      distribution: {
        parentsPercentage: totalParents > 0 ? ((totalToParents / registrationAmount) * 100).toFixed(1) : '0.0',
        companyPercentage: ((companyProfit / registrationAmount) * 100).toFixed(1)
      },
      transactions: {
        companyTransaction,
        parentTransactions
      }
    };

    res.json({
      success: true,
      data: userTransaction
    });

  } catch (error) {
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
};