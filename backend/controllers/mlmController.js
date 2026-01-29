const User = require('../models/User');

// GET ALL USERS WITH PARENT-CHILD RELATIONSHIPS
exports.getAllUsersHierarchy = async (req, res) => {
  try {
    const allUsers = await User.find({})
      .select('name email referralCode referredBy isActive createdAt balance totalEarnings')
      .lean();

    const hierarchy = allUsers.map(user => {
      // Find parent
      const parent = allUsers.find(u => u.referralCode === user.referredBy);
      
      // Find children
      const children = allUsers.filter(u => u.referredBy === user.referralCode);
      
      return {
        id: user._id,
        name: user.name,
        email: user.email,
        referralCode: user.referralCode,
        isActive: user.isActive,
        balance: user.balance || 0,
        totalEarnings: user.totalEarnings || 0,
        joinedDate: user.createdAt,
        
        // Parent info
        parent: parent ? {
          name: parent.name,
          email: parent.email,
          referralCode: parent.referralCode
        } : null,
        
        // Children info
        children: children.map(child => ({
          name: child.name,
          email: child.email,
          referralCode: child.referralCode,
          isActive: child.isActive
        })),
        
        // Stats
        hasParent: !!parent,
        childrenCount: children.length,
        isRootUser: !parent
      };
    });

    const stats = {
      totalUsers: allUsers.length,
      activeUsers: allUsers.filter(u => u.isActive).length,
      rootUsers: hierarchy.filter(u => u.isRootUser).length,
      usersWithChildren: hierarchy.filter(u => u.childrenCount > 0).length
    };

    res.json({
      success: true,
      data: {
        hierarchy,
        stats
      }
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET SPECIFIC USER'S COMPLETE TREE (PARENTS + CHILDREN)
exports.getUserCompleteTree = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const allUsers = await User.find({}).lean();
    
    // Get parent chain (upline)
    const getParentChain = (currentUser) => {
      const parents = [];
      let level = 1;
      
      while (currentUser.referredBy && level <= 10) {
        const parent = allUsers.find(u => u.referralCode === currentUser.referredBy);
        if (!parent) break;
        
        parents.push({
          level,
          name: parent.name,
          email: parent.email,
          referralCode: parent.referralCode,
          isActive: parent.isActive
        });
        
        currentUser = parent;
        level++;
      }
      
      return parents;
    };
    
    // Get children tree (downline)
    const getChildrenTree = (userCode, level = 1) => {
      const children = allUsers.filter(u => u.referredBy === userCode);
      
      return children.map(child => ({
        level,
        name: child.name,
        email: child.email,
        referralCode: child.referralCode,
        isActive: child.isActive,
        children: getChildrenTree(child.referralCode, level + 1)
      }));
    };

    const parentChain = getParentChain(user);
    const childrenTree = getChildrenTree(user.referralCode);
    
    // Count total downline
    const countDownline = (tree) => {
      let count = 0;
      tree.forEach(child => {
        count += 1 + countDownline(child.children || []);
      });
      return count;
    };

    res.json({
      success: true,
      data: {
        user: {
          name: user.name,
          email: user.email,
          referralCode: user.referralCode,
          isActive: user.isActive
        },
        upline: parentChain,
        downline: childrenTree,
        stats: {
          parentCount: parentChain.length,
          directChildren: childrenTree.length,
          totalDownline: countDownline(childrenTree)
        }
      }
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET USER PARENT-CHILD COUNT ONLY
exports.getUserStats = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const allUsers = await User.find({}).lean();
    
    // Count parents
    let parentCount = 0;
    let currentUser = user;
    
    while (currentUser.referredBy && parentCount < 10) {
      const parent = allUsers.find(u => u.referralCode === currentUser.referredBy);
      if (!parent) break;
      parentCount++;
      currentUser = parent;
    }
    
    // Count direct children
    const directChildren = allUsers.filter(u => u.referredBy === user.referralCode).length;
    
    // Count total downline
    const countDownline = (userCode) => {
      const children = allUsers.filter(u => u.referredBy === userCode);
      let total = children.length;
      children.forEach(child => {
        total += countDownline(child.referralCode);
      });
      return total;
    };
    
    const totalDownline = countDownline(user.referralCode);

    res.json({
      success: true,
      data: {
        userId: user._id,
        userName: user.name,
        parentCount,
        directChildren,
        totalDownline
      }
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET ONLY ROOT USERS (NO PARENTS)
exports.getRootUsers = async (req, res) => {
  try {
    const rootUsers = await User.find({ 
      $or: [
        { referredBy: null },
        { referredBy: '' },
        { referredBy: { $exists: false } }
      ]
    }).select('name email referralCode isActive createdAt');

    res.json({
      success: true,
      data: {
        rootUsers,
        count: rootUsers.length
      }
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};