const SuperUser = require("../models/SuperUser");
const User = require("../models/User");
const Transaction = require("../models/Transaction");
const jwt = require("jsonwebtoken");

exports.register = async (req, res) => {
  try {
    const { name, email, mobile, cryptoWalletAddress, password } = req.body;

    if (!name || !email || !mobile || !cryptoWalletAddress || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const exists = await SuperUser.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: "Super User already exists" });
    }

    const superUser = await SuperUser.create({
      name,
      email,
      mobile,
      referralCode: 'COMPANY_ROOT',
      cryptoWalletAddress,
      password,
      wallet: { balance: 0 }
    });

    return res.status(201).json({
      message: "Super User created successfully",
      userId: superUser._id,
      referralCode: superUser.referralCode,
      companyWallet: process.env.COMPANY_WALLET
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log('Login attempt:', { email, password });

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await SuperUser.findOne({ email });
    console.log('User found:', user ? 'Yes' : 'No');
    
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Simple password comparison for testing
    if (user.password !== password) {
      console.log('Password mismatch:', { provided: password, stored: user.password });
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET_ADMIN,
      { expiresIn: process.env.JWT_EXPIRE || "1d" }
    );

    const companyBalance = await Transaction.aggregate([
      { $match: { type: 'company_earning' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const totalCompanyBalance = companyBalance[0]?.total || 0;

    console.log('Login successful for:', email);
    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        walletBalance: user.wallet?.balance || 0,
        companyBalance: totalCompanyBalance,
        companyWallet: process.env.COMPANY_WALLET
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: err.message });
  }
};

// GET SUPER USER TRANSACTIONS - OPTIMIZED
exports.getCompanyTransactions = async (req, res) => {
  try {
    const User = require('../models/User');
    
    // Get all users in one query for better performance
    const allUsers = await User.find({}).select('name email referralCode referredBy isActive').lean();
    const userMap = {};
    allUsers.forEach(user => {
      userMap[user.referralCode] = user;
    });
    
    // Get transactions with populated user data - exclude duplicate registration entries
    const transactions = await Transaction.find({ 
      type: 'company_earning',
      $or: [
        { description: { $not: /^User registration - Full amount/ } },
        { description: { $regex: /Registration payment/ } }
      ]
    })
      .populate('userId', 'name email referralCode referredBy')
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    
    // Calculate totals
    const totalEarnings = await Transaction.aggregate([
      { $match: { type: 'company_earning' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    
    // Format transactions efficiently
    const formattedTransactions = transactions.map(tx => {
      const user = tx.userId;
      const parentUser = user?.referredBy ? userMap[user.referredBy] : null;
      
      let type, description, parentCount = 0, companyShare = 0;
      
      if (tx.amount > 0) {
        if (tx.description.includes('Registration payment')) {
          type = 'Registration';
          companyShare = parentUser ? 10 - 1 : 10; // $10 - $1 parent bonus or full $10
          description = `${user?.name} registered ($10). ${parentUser ? `Parent: ${parentUser.name} gets $1` : 'No parent'}`;
        } else if (tx.description.includes('Package upgrade')) {
          type = 'Upgrade';
          companyShare = tx.amount;
          description = `${user?.name} upgraded plan ($${tx.amount})`;
        } else if (tx.description.includes('NFT sale')) {
          type = 'NFT Sale';
          companyShare = tx.amount;
          description = `${user?.name} sold NFT. Company 40% = $${tx.amount}`;
        } else {
          type = 'Other';
          companyShare = tx.amount;
          description = tx.description;
        }
      } else {
        type = 'Parent Payout';
        parentCount = Math.abs(tx.amount);
        companyShare = 10 - parentCount;
        description = `Paid $${Math.abs(tx.amount)} to ${parentCount} parents from ${user?.name}'s registration`;
      }
      
      return {
        id: tx._id,
        user: {
          name: user?.name || 'Unknown',
          email: user?.email || 'Unknown',
          code: user?.referralCode || 'N/A'
        },
        parent: parentUser ? {
          name: parentUser.name,
          email: parentUser.email,
          code: parentUser.referralCode
        } : null,
        type,
        amount: tx.amount,
        companyShare,
        parentCount,
        status: tx.status,
        description,
        date: tx.createdAt
      };
    });
    
    // Build simple graph structure for UI
    const graphData = buildUIGraph(allUsers);
    
    return res.status(200).json({
      success: true,
      transactions: formattedTransactions,
      summary: {
        totalEarnings: totalEarnings[0]?.total || 0,
        totalIncome: formattedTransactions.filter(t => t.amount > 0).reduce((sum, t) => sum + t.amount, 0),
        totalPayouts: Math.abs(formattedTransactions.filter(t => t.amount < 0).reduce((sum, t) => sum + t.amount, 0)),
        transactionCount: formattedTransactions.length
      },
      graph: graphData,
      companyWallet: process.env.COMPANY_WALLET
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// Build UI-friendly graph for frontend
function buildUIGraph(users) {
  const nodes = [];
  const edges = [];
  
  users.forEach(user => {
    nodes.push({
      id: user.referralCode,
      name: user.name,
      email: user.email,
      active: user.isActive,
      level: calculateUserLevel(user, users)
    });
    
    if (user.referredBy) {
      edges.push({
        from: user.referredBy,
        to: user.referralCode,
        type: 'referral'
      });
    }
  });
  
  return {
    nodes,
    edges,
    stats: {
      totalUsers: users.length,
      activeUsers: users.filter(u => u.isActive).length,
      rootUsers: users.filter(u => !u.referredBy).length
    }
  };
}

// Calculate user level in MLM tree
function calculateUserLevel(user, allUsers) {
  let level = 0;
  let currentUser = user;
  
  while (currentUser.referredBy && level < 10) {
    const parent = allUsers.find(u => u.referralCode === currentUser.referredBy);
    if (!parent) break;
    level++;
    currentUser = parent;
  }
  
  return level;
}

// GET SUPER USER BALANCE
exports.getCompanyBalance = async (req, res) => {
  try {
    const totalEarnings = await Transaction.aggregate([
      { $match: { type: 'company_earning' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    
    return res.status(200).json({ 
      success: true, 
      data: {
        superUserWallet: process.env.COMPANY_WALLET,
        totalBalance: totalEarnings[0]?.total || 0,
        lastUpdated: new Date()
      }
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

// GET ALL TRANSACTIONS (FOR ADMIN OVERVIEW)
exports.getAllTransactions = async (req, res) => {
  try {
    const { page = 1, limit = 50, type, status } = req.query;
    
    const filter = {};
    if (type) filter.type = type;
    if (status) filter.status = status;
    
    const transactions = await Transaction.find(filter)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Transaction.countDocuments(filter);
    
    return res.status(200).json({
      success: true,
      data: {
        transactions,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total
        }
      }
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// GET TRANSACTION STATISTICS
exports.getTransactionStats = async (req, res) => {
  try {
    const stats = await Transaction.aggregate([
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' },
          avgAmount: { $avg: '$amount' }
        }
      }
    ]);
    
    const statusStats = await Transaction.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);
    
    return res.status(200).json({
      success: true,
      data: {
        typeStats: stats,
        statusStats,
        lastUpdated: new Date()
      }
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// GET ADMIN BALANCE
exports.getAdminBalance = async (req, res) => {
  try {
    const admin = await SuperUser.findById(req.user.id);
    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    const referralEarnings = await Transaction.find({
      userId: admin._id,
      type: 'referral_bonus',
      status: 'completed'
    });

    const totalReferralEarnings = referralEarnings.reduce((sum, tx) => sum + tx.amount, 0);

    return res.status(200).json({
      success: true,
      data: {
        adminId: admin._id,
        name: admin.name,
        email: admin.email,
        referralCode: admin.referralCode,
        walletBalance: admin.wallet.balance,
        totalReferralEarnings,
        cryptoWalletAddress: admin.cryptoWalletAddress,
        registrationAmount: admin.registrationAmount,
        paymentStatus: admin.paymentStatus,
        isActive: admin.isActive
      }
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// GET MLM DISTRIBUTION SUMMARY
exports.getMlmDistributionSummary = async (req, res) => {
  try {
    // Get all referral bonus transactions
    const referralTransactions = await Transaction.find({ 
      type: 'referral_bonus', 
      status: 'completed' 
    });
    
    // Calculate total distributed to users
    const totalDistributedToUsers = referralTransactions.reduce((sum, tx) => sum + tx.amount, 0);
    
    // Get company earnings
    const companyTransactions = await Transaction.find({ 
      type: 'company_earning', 
      status: 'completed' 
    });
    
    const totalCompanyEarnings = companyTransactions.reduce((sum, tx) => sum + tx.amount, 0);
    
    // Get total registrations
    const totalRegistrations = companyTransactions.length;
    const totalRegistrationFees = totalRegistrations * 10;
    
    return res.status(200).json({
      success: true,
      data: {
        totalRegistrationFees,
        totalDistributedToUsers,
        totalCompanyEarnings,
        totalRegistrations,
        breakdown: {
          usersShare: `$${totalDistributedToUsers}`,
          companyShare: `$${totalCompanyEarnings}`,
          percentage: {
            users: `${((totalDistributedToUsers / totalRegistrationFees) * 100).toFixed(1)}%`,
            company: `${((totalCompanyEarnings / totalRegistrationFees) * 100).toFixed(1)}%`
          }
        },
        summary: `Total Distributed: $${totalDistributedToUsers} to users, $${totalCompanyEarnings} to company wallet`
      }
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// GET DETAILED COMPANY TRANSACTIONS WITH BREAKDOWN
exports.getDetailedCompanyTransactions = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    
    const transactions = await Transaction.find({ type: 'company_earning' })
      .populate('userId', 'name email referralCode')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const totalCount = await Transaction.countDocuments({ type: 'company_earning' });
    
    const totalEarnings = await Transaction.aggregate([
      { $match: { type: 'company_earning' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    
    const breakdown = await Transaction.aggregate([
      { $match: { type: 'company_earning' } },
      {
        $group: {
          _id: {
            $cond: {
              if: { $gt: ['$amount', 0] },
              then: 'Income',
              else: 'Payout'
            }
          },
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]);
    
    const formattedTransactions = transactions.map(tx => ({
      id: tx._id,
      amount: tx.amount,
      type: tx.amount > 0 ? 'Income' : 'Payout',
      description: tx.description,
      user: tx.userId ? {
        name: tx.userId.name,
        email: tx.userId.email,
        referralCode: tx.userId.referralCode
      } : null,
      walletAddress: tx.walletAddress,
      status: tx.status,
      createdAt: tx.createdAt,
      txHash: tx.txHash
    }));
    
    return res.status(200).json({
      success: true,
      data: {
        transactions: formattedTransactions,
        summary: {
          totalBalance: totalEarnings[0]?.total || 0,
          totalTransactions: totalCount,
          breakdown,
          companyWallet: process.env.COMPANY_WALLET
        },
        pagination: {
          current: parseInt(page),
          limit: parseInt(limit),
          total: totalCount,
          pages: Math.ceil(totalCount / limit)
        },
        lastUpdated: new Date()
      }
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// GET USER PARENT COUNT AND HIERARCHY
exports.getUserParentCount = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await SuperUser.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    const allUsers = await SuperUser.find({});
    const parentCount = calculateUserLevel(user, allUsers);
    
    // Get parent chain
    const parentChain = [];
    let currentUser = user;
    
    while (currentUser.referredBy && parentChain.length < 10) {
      const parent = allUsers.find(u => u.referralCode === currentUser.referredBy);
      if (!parent) break;
      
      parentChain.push({
        name: parent.name,
        email: parent.email,
        referralCode: parent.referralCode,
        level: parentChain.length + 1
      });
      
      currentUser = parent;
    }
    
    return res.status(200).json({
      success: true,
      data: {
        user: {
          name: user.name,
          email: user.email,
          referralCode: user.referralCode
        },
        parentCount,
        isRootUser: parentCount === 0,
        parentChain
      }
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// GET MLM HIERARCHY WITH PARENT-CHILD COMMUNICATION
exports.getMlmHierarchy = async (req, res) => {
  try {
    const allUsers = await SuperUser.find({}).select('name email referralCode referredBy isActive createdAt wallet');
    
    const usersWithHierarchy = allUsers.map(user => {
      const parentCount = calculateUserLevel(user, allUsers);
      const children = allUsers.filter(u => u.referredBy === user.referralCode);
      
      return {
        id: user._id,
        name: user.name,
        email: user.email,
        referralCode: user.referralCode,
        parentCount,
        childrenCount: children.length,
        status: user.isActive ? 'Active' : 'Inactive',
        walletBalance: user.wallet?.balance || 0,
        joinedDate: user.createdAt,
        isRootUser: parentCount === 0,
        hasChildren: children.length > 0
      };
    });

    return res.status(200).json({
      success: true,
      data: {
        users: usersWithHierarchy,
        summary: {
          totalUsers: allUsers.length,
          activeUsers: allUsers.filter(u => u.isActive).length,
          rootUsers: usersWithHierarchy.filter(u => u.isRootUser).length,
          usersWithChildren: usersWithHierarchy.filter(u => u.hasChildren).length
        }
      }
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// GET USER DETAILED VIEW (FOR VIEW BUTTON)
exports.getUserDetailedView = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await SuperUser.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    const allUsers = await SuperUser.find({});
    
    // Get parent chain
    const parentChain = [];
    let currentUser = user;
    while (currentUser.referredBy && parentChain.length < 10) {
      const parent = allUsers.find(u => u.referralCode === currentUser.referredBy);
      if (!parent) break;
      parentChain.push({
        id: parent._id,
        name: parent.name,
        email: parent.email,
        referralCode: parent.referralCode,
        status: parent.isActive ? 'Active' : 'Inactive'
      });
      currentUser = parent;
    }
    
    // Get direct children
    const directChildren = allUsers.filter(u => u.referredBy === user.referralCode).map(child => ({
      id: child._id,
      name: child.name,
      email: child.email,
      referralCode: child.referralCode,
      status: child.isActive ? 'Active' : 'Inactive',
      joinedDate: child.createdAt
    }));
    
    // Get user transactions
    const userTransactions = await Transaction.find({ userId: user._id })
      .sort({ createdAt: -1 })
      .limit(10);
    
    return res.status(200).json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          referralCode: user.referralCode,
          status: user.isActive ? 'Active' : 'Inactive',
          walletBalance: user.wallet?.balance || 0,
          joinedDate: user.createdAt,
          parentCount: parentChain.length,
          childrenCount: directChildren.length
        },
        parentChain,
        directChildren,
        recentTransactions: userTransactions,
        stats: {
          totalEarnings: userTransactions.filter(t => t.amount > 0).reduce((sum, t) => sum + t.amount, 0),
          totalReferrals: directChildren.length,
          activeReferrals: directChildren.filter(c => c.status === 'Active').length
        }
      }
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
// GET REGISTRATION PREVIEW WITH MLM CALCULATION
exports.getRegistrationPreview = async (req, res) => {
  try {
    const { referralCode } = req.query;
    
    if (!referralCode) {
      return res.status(200).json({
        success: true,
        data: {
          isRootUser: true,
          parentCount: 0,
          parentChain: [],
          moneyDistribution: {
            registrationFee: 10,
            toParents: 0,
            toCompany: 10,
            breakdown: []
          },
          message: "You will be a root user (no referrer)"
        }
      });
    }
    
    const allUsers = await SuperUser.find({});
    const referrer = allUsers.find(u => u.referralCode === referralCode);
    
    if (!referrer) {
      return res.status(404).json({ message: "Invalid referral code" });
    }
    
    // Calculate parent chain
    const parentChain = [];
    let currentUser = referrer;
    
    while (currentUser && parentChain.length < 10) {
      parentChain.push({
        level: parentChain.length + 1,
        name: currentUser.name,
        email: currentUser.email,
        referralCode: currentUser.referralCode,
        bonus: parentChain.length < 5 ? (5 - parentChain.length) * 0.5 : 0
      });
      
      if (!currentUser.referredBy) break;
      currentUser = allUsers.find(u => u.referralCode === currentUser.referredBy);
    }
    
    // Calculate money distribution
    const registrationFee = 10;
    let totalToParents = 0;
    const breakdown = [];
    
    parentChain.forEach((parent, index) => {
      if (index < 5) { // Only first 5 levels get bonus
        const bonus = (5 - index) * 0.5; // Level 1: $2.5, Level 2: $2, etc.
        totalToParents += bonus;
        breakdown.push({
          level: index + 1,
          parentName: parent.name,
          bonus: bonus,
          percentage: ((bonus / registrationFee) * 100).toFixed(1)
        });
      }
    });
    
    const toCompany = registrationFee - totalToParents;
    
    return res.status(200).json({
      success: true,
      data: {
        isRootUser: false,
        parentCount: parentChain.length,
        parentChain,
        moneyDistribution: {
          registrationFee,
          totalToParents,
          toCompany,
          breakdown,
          companyPercentage: ((toCompany / registrationFee) * 100).toFixed(1),
          parentsPercentage: ((totalToParents / registrationFee) * 100).toFixed(1)
        },
        message: `You will have ${parentChain.length} parents in your upline`
      }
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
// GET COMPLETE MLM TREE HIERARCHY
exports.getCompleteMLMTree = async (req, res) => {
  try {
    const allUsers = await User.find({}).select('name email referralCode referredBy isActive createdAt');
    
    // Build complete tree structure
    const buildTree = (users) => {
      const userMap = {};
      const rootUsers = [];
      
      // Create user map
      users.forEach(user => {
        userMap[user.referralCode] = {
          id: user._id,
          name: user.name,
          email: user.email,
          referralCode: user.referralCode,
          referredBy: user.referredBy,
          status: user.isActive ? 'Active' : 'Inactive',
          joinedDate: user.createdAt,
          children: []
        };
      });
      
      // Build parent-child relationships
      users.forEach(user => {
        const userNode = userMap[user.referralCode];
        
        if (user.referredBy && userMap[user.referredBy]) {
          // Add to parent's children
          userMap[user.referredBy].children.push(userNode);
        } else {
          // Root user (no parent)
          rootUsers.push(userNode);
        }
      });
      
      return rootUsers;
    };
    
    const treeStructure = buildTree(allUsers);
    
    // Calculate tree statistics
    const calculateTreeStats = (nodes) => {
      let totalUsers = 0;
      let activeUsers = 0;
      let maxDepth = 0;
      
      const traverse = (node, depth = 0) => {
        totalUsers++;
        if (node.status === 'Active') activeUsers++;
        maxDepth = Math.max(maxDepth, depth);
        
        node.children.forEach(child => traverse(child, depth + 1));
      };
      
      nodes.forEach(root => traverse(root));
      
      return { totalUsers, activeUsers, maxDepth, rootUsers: nodes.length };
    };
    
    const stats = calculateTreeStats(treeStructure);
    
    return res.status(200).json({
      success: true,
      data: {
        treeStructure,
        stats,
        message: "Complete MLM hierarchy from root to all levels"
      }
    });
    
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// GET MLM PATH FOR SPECIFIC USER (Root to User)
exports.getMLMPath = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    const allUsers = await User.find({}).select('name email referralCode referredBy isActive createdAt');
    
    // Build path from root to user
    const buildPathToUser = (targetUser, users) => {
      const userMap = {};
      users.forEach(u => {
        userMap[u.referralCode] = u;
      });
      
      const path = [];
      let currentUser = targetUser;
      
      // Build path from user to root
      while (currentUser) {
        path.unshift({
          id: currentUser._id,
          name: currentUser.name,
          email: currentUser.email,
          referralCode: currentUser.referralCode,
          status: currentUser.isActive ? 'Active' : 'Inactive',
          joinedDate: currentUser.createdAt,
          level: path.length
        });
        
        if (currentUser.referredBy) {
          currentUser = userMap[currentUser.referredBy];
        } else {
          break;
        }
      }
      
      return path;
    };
    
    const pathToUser = buildPathToUser(user, allUsers);
    
    // Get user's complete downline
    const buildDownline = (userCode, users, level = 0) => {
      const children = users.filter(u => u.referredBy === userCode);
      
      return children.map(child => ({
        id: child._id,
        name: child.name,
        email: child.email,
        referralCode: child.referralCode,
        status: child.isActive ? 'Active' : 'Inactive',
        joinedDate: child.createdAt,
        level: level + 1,
        children: buildDownline(child.referralCode, users, level + 1)
      }));
    };
    
    const downline = buildDownline(user.referralCode, allUsers);
    
    return res.status(200).json({
      success: true,
      data: {
        pathFromRoot: pathToUser,
        userDownline: downline,
        summary: {
          userLevel: pathToUser.length - 1,
          totalParents: pathToUser.length - 1,
          directChildren: downline.length,
          totalDownline: countTotalNodes(downline)
        }
      }
    });
    
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// Helper function to count total nodes in tree
function countTotalNodes(nodes) {
  let count = 0;
  nodes.forEach(node => {
    count += 1 + countTotalNodes(node.children || []);
  });
  return count;
}