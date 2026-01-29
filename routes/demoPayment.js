const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

// DEMO PAYMENT - Add Balance (For Testing)
router.post('/add-demo-balance', auth, async (req, res) => {
  try {
    const { amount } = req.body;
    
    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Invalid amount' });
    }
    
    if (amount > 1000) {
      return res.status(400).json({ message: 'Maximum demo amount is $1000' });
    }
    
    const user = await User.findById(req.user._id);
    
    // Add balance directly (demo payment)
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
        txHash: transaction.txHash,
        type: 'demo_payment',
        status: 'completed',
        createdAt: transaction.createdAt
      }
    });
    
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;