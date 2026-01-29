const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const SuperUser = require("../models/SuperUser");
const Transaction = require("../models/Transaction");

const generateReferralCode = () => {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
};

exports.register = async (req, res) => {
  try {
    const { name, email, mobile, password, walletAddress, referralCode, planType } = req.body;

    if (!name || !email || !mobile || !password || !walletAddress || !planType) {
      return res.status(400).json({ message: "All fields are required including plan selection" });
    }

    // Validate plan type
    if (!['basic', 'premium'].includes(planType)) {
      return res.status(400).json({ message: "Invalid plan type. Choose 'basic' ($10) or 'premium' ($20)" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    if (!walletAddress.startsWith("0x") || walletAddress.length !== 42) {
      return res.status(400).json({
        message: "Invalid wallet address format. Must start with 0x and be 42 characters long."
      });
    }

    let referrer = null;
    if (referralCode) {
      referrer = await User.findOne({ referralCode });
      if (!referrer) {
        return res.status(400).json({ message: "Invalid referral code" });
      }
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const registrationAmount = planType === 'basic' ? 10 : 20;

    const user = new User({
      name,
      email,
      mobile,
      password: hashedPassword,
      walletAddress,
      referralCode: generateReferralCode(),
      referredBy: referrer ? referrer.referralCode : null,
      currentPlan: planType,
      purchaseLimit: planType === 'basic' ? 500 : null,
      registrationAmount: registrationAmount,
      balance: 0
    });

    await user.save();

    if (referrer) {
      referrer.teamMembers.push(user._id);
      referrer.mlmStats.totalReferrals += 1;
      await referrer.save();
      
      // Process MLM payment distribution
      await processUserRegistrationPayment(user, referrer, registrationAmount);
    } else {
      // No referrer - all amount goes to company
      await processUserRegistrationPayment(user, null, registrationAmount);
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET);

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        walletAddress: user.walletAddress,
        referralCode: user.referralCode,
        currentPlan: user.currentPlan,
        purchaseLimit: user.purchaseLimit,
        registrationAmount: registrationAmount,
        isActive: user.isActive,
        balance: 0
      }
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

const processUserRegistrationPayment = async (newUser, directParent, registrationAmount) => {
  try {
    const PARENT_BONUS = 1;
    const MAX_LEVELS = 10;
    
    const superUser = await SuperUser.findOne({});
    console.log('SuperUser found:', superUser ? 'Yes' : 'No');
    
    if (!directParent) {
      // No parent - all amount goes to company
      if (superUser) {
        superUser.wallet.balance += registrationAmount;
        await superUser.save();
      }
      
      const companyTransaction = new Transaction({
        userId: newUser._id,
        type: 'company_earning',
        amount: registrationAmount,
        status: 'completed',
        walletAddress: process.env.COMPANY_WALLET,
        description: `User registration - Full amount ($${registrationAmount}) to company wallet (No parent)`
      });
      await companyTransaction.save();
      return;
    }
    
    // Find all parents up to 10 levels
    const parents = [];
    let currentParent = directParent;
    
    for (let level = 1; level <= MAX_LEVELS && currentParent; level++) {
      parents.push({ user: currentParent, level });
      
      if (currentParent.referredBy) {
        currentParent = await User.findOne({ referralCode: currentParent.referredBy });
      } else {
        break;
      }
    }
    
    // Give $1 to each parent (max 10 parents)
    let totalPaidToParents = 0;
    for (const parent of parents) {
      parent.user.balance += PARENT_BONUS;
      parent.user.mlmStats.levelEarnings[parent.level - 1] += PARENT_BONUS;
      await parent.user.save();
      
      const parentTransaction = new Transaction({
        userId: parent.user._id,
        type: 'referral_bonus',
        amount: PARENT_BONUS,
        status: 'completed',
        description: `Level ${parent.level} referral bonus from ${newUser.name} registration ($${registrationAmount})`,
        referralLevel: parent.level
      });
      await parentTransaction.save();
      
      totalPaidToParents += PARENT_BONUS;
    }
    
    // Remaining amount goes to company
    const companyShare = registrationAmount - totalPaidToParents;
    if (superUser && companyShare > 0) {
      superUser.wallet.balance += companyShare;
      await superUser.save();
    }
    
    const companyTransaction = new Transaction({
      userId: newUser._id,
      type: 'company_earning',
      amount: companyShare,
      status: 'completed',
      walletAddress: process.env.COMPANY_WALLET,
      description: `User registration - Company share ($${companyShare}) from ${newUser.name} ($${registrationAmount} plan). Parents paid: ${parents.length}`
    });
    await companyTransaction.save();
    
    console.log(`Registration payment processed: ${parents.length} parents got $${totalPaidToParents}, company got $${companyShare}`);
    
  } catch (error) {
    console.error('Payment processing error:', error);
  }
};

exports.login = async (req, res) => {
  try {
    console.log("Login request received:", req.body);

    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      console.log("User not found:", email);
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      console.log("Password mismatch for:", email);
      return res.status(400).json({ message: "Invalid credentials" });
    }

    if (!user.isActive) {
      console.log("User not activated:", email);
      return res.status(400).json({
        message:
          "Account not activated. Please complete payment to activate your account.",
        needsActivation: true,
      });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET);

    console.log("Login successful for:", email);
    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        walletAddress: user.walletAddress,
        referralCode: user.referralCode,
        isActive: user.isActive,
        balance: user.balance,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find();

    res.status(200).json({
      success: true,
      data: users,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndDelete(id);
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
