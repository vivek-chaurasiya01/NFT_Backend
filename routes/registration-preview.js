const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Registration Preview API - Shows money distribution before registration
router.get('/preview', async (req, res) => {
  try {
    const { referralCode, planType } = req.query;
    
    if (!planType || !['basic', 'premium'].includes(planType)) {
      return res.status(400).json({ 
        message: 'Plan type required: basic or premium' 
      });
    }

    const registrationAmount = planType === 'basic' ? 10 : 20;
    const PARENT_BONUS = 1;
    const MAX_LEVELS = 10;

    if (!referralCode) {
      // No referral code - all money goes to company
      return res.json({
        success: true,
        preview: {
          registrationAmount,
          planType,
          hasReferrer: false,
          parentCount: 0,
          parentChain: [],
          distribution: {
            totalAmount: registrationAmount,
            toParents: 0,
            toCompany: registrationAmount,
            parentBreakdown: []
          },
          message: `You will be a root user. Full $${registrationAmount} goes to company.`
        }
      });
    }

    // Find referrer
    const referrer = await User.findOne({ referralCode });
    if (!referrer) {
      return res.status(404).json({ 
        message: 'Invalid referral code' 
      });
    }

    // Find all parents up to 10 levels
    const parents = [];
    let currentParent = referrer;
    
    for (let level = 1; level <= MAX_LEVELS && currentParent; level++) {
      parents.push({ 
        user: currentParent, 
        level,
        name: currentParent.name,
        email: currentParent.email,
        referralCode: currentParent.referralCode,
        bonus: PARENT_BONUS
      });
      
      if (currentParent.referredBy) {
        currentParent = await User.findOne({ referralCode: currentParent.referredBy });
      } else {
        break;
      }
    }

    // Calculate distribution
    const totalToParents = parents.length * PARENT_BONUS;
    const toCompany = registrationAmount - totalToParents;

    const parentBreakdown = parents.map(parent => ({
      level: parent.level,
      name: parent.name,
      email: parent.email,
      referralCode: parent.referralCode,
      bonus: PARENT_BONUS,
      percentage: ((PARENT_BONUS / registrationAmount) * 100).toFixed(1)
    }));

    res.json({
      success: true,
      preview: {
        registrationAmount,
        planType,
        hasReferrer: true,
        referrerInfo: {
          name: referrer.name,
          email: referrer.email,
          referralCode: referrer.referralCode
        },
        parentCount: parents.length,
        parentChain: parentBreakdown,
        distribution: {
          totalAmount: registrationAmount,
          toParents: totalToParents,
          toCompany: toCompany,
          parentBreakdown,
          companyPercentage: ((toCompany / registrationAmount) * 100).toFixed(1),
          parentsPercentage: ((totalToParents / registrationAmount) * 100).toFixed(1)
        },
        message: `${parents.length} parents will get $${totalToParents} total ($1 each), Company gets $${toCompany}`
      }
    });

  } catch (error) {
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message 
    });
  }
});

module.exports = router;