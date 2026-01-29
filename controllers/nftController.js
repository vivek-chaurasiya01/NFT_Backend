const { NFT, NFTSystem, NFTBatch } = require('../models/NFT');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

// Initialize NFT System (New Flow - 500 NFTs in 125 batches)
exports.initializeNFTSystem = async (req, res) => {
  try {
    let system = await NFTSystem.findOne({});
    
    if (!system) {
      system = new NFTSystem({});
      await system.save();
      
      // Create 500 NFTs in 125 batches (4 NFTs per batch)
      const nfts = [];
      const batches = [];
      
      for (let batchNum = 1; batchNum <= 125; batchNum++) {
        // Create batch record
        batches.push({
          batchNumber: batchNum,
          totalNFTs: 4,
          soldNFTs: 0,
          isActive: batchNum === 1, // Only first batch active
          isCompleted: false,
          phase: 'pre-launch'
        });
        
        // Create 4 NFTs for this batch
        for (let pos = 1; pos <= 4; pos++) {
          const nftNumber = (batchNum - 1) * 4 + pos;
          nfts.push({
            nftId: `NFT_BATCH_${batchNum}_${pos}`,
            batchId: batchNum,
            batchPosition: pos,
            phase: 'pre-launch',
            status: 'available',
            buyPrice: 10,
            sellPrice: 20
          });
        }
      }
      
      await NFT.insertMany(nfts);
      await NFTBatch.insertMany(batches);
    }
    
    res.json({
      message: 'NFT System initialized successfully',
      system: system,
      totalNFTs: 500,
      totalBatches: 125,
      batchSize: 4
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get NFT System Status (GTN Rules)
exports.getNFTStatus = async (req, res) => {
  try {
    const system = await NFTSystem.findOne({});
    const availableNFTs = await NFT.countDocuments({ status: 'available' });
    const soldNFTs = await NFT.countDocuments({ status: 'sold' });
    
    res.json({
      currentPhase: system.currentPhase,
      preLaunch: {
        ...system.preLaunchSettings,
        availableNFTs: system.currentPhase === 'pre-launch' ? availableNFTs : 0,
        soldNFTs: system.currentPhase === 'pre-launch' ? soldNFTs : system.preLaunchSettings.totalNFTs
      },
      trading: system.tradingSettings,
      blockchain: system.blockchainSettings
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Buy Pre-Launch NFT (New Batch System)
exports.buyPreLaunchNFT = async (req, res) => {
  try {
    const system = await NFTSystem.findOne({});
    if (system.currentPhase !== 'pre-launch') {
      return res.status(400).json({ message: 'Pre-launch phase is not active' });
    }

    const user = await User.findById(req.user._id);
    
    // Check user limit (max 2 NFTs)
    const userNFTCount = await NFT.countDocuments({ 
      userId: req.user._id, 
      phase: 'pre-launch' 
    });
    
    if (userNFTCount >= 2) {
      return res.status(400).json({ message: 'Maximum 2 NFTs per user in pre-launch phase' });
    }

    // Get available NFT from current active batch
    const availableNFT = await NFT.findOne({ 
      batchId: system.currentBatch,
      status: 'available', 
      phase: 'pre-launch' 
    }).sort({ batchPosition: 1 });
    
    if (!availableNFT) {
      return res.status(400).json({ message: 'No NFTs available in current batch' });
    }

    // Check user balance
    if (user.balance < availableNFT.buyPrice) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    // Purchase NFT
    availableNFT.userId = req.user._id;
    availableNFT.status = 'sold';
    availableNFT.buyDate = new Date();
    await availableNFT.save();

    // Update user balance
    user.balance -= availableNFT.buyPrice;
    await user.save();

    // Company transaction for admin NFT purchase
    const companyTransaction = new Transaction({
      userId: user._id,
      type: 'company_earning',
      amount: availableNFT.buyPrice,
      status: 'completed',
      walletAddress: process.env.COMPANY_WALLET || 'COMPANY_WALLET',
      description: `Admin NFT purchase: $${availableNFT.buyPrice} from user ${user.email || user._id}`
    });
    await companyTransaction.save();

    // Update batch progress
    const batch = await NFTBatch.findOne({ batchNumber: system.currentBatch });
    batch.soldNFTs += 1;
    
    // Check if batch completed (4 NFTs sold)
    if (batch.soldNFTs >= 4) {
      batch.isCompleted = true;
      batch.isActive = false;
      await batch.save();
      
      // Activate next batch if available
      if (system.currentBatch < 125) {
        system.currentBatch += 1;
        const nextBatch = await NFTBatch.findOne({ batchNumber: system.currentBatch });
        if (nextBatch) {
          nextBatch.isActive = true;
          await nextBatch.save();
        }
      } else {
        // All 500 NFTs sold, enable user selling
        system.adminNFTsSoldOut = true;
      }
      
      await system.save();
    } else {
      await batch.save();
    }

    res.json({ 
      message: 'NFT purchased successfully', 
      nft: availableNFT,
      batchProgress: `${batch.soldNFTs}/4`,
      nextBatchUnlocked: batch.isCompleted
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Buy Trading NFT (Phase 2 - Simple Hold/Sell System)
exports.buyTradingNFT = async (req, res) => {
  try {
    const system = await NFTSystem.findOne({});
    if (!system || system.currentPhase !== 'trading') {
      return res.status(400).json({ message: 'Trading phase is not active' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const tradingPrice = 20;
    
    if (user.balance < tradingPrice) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    // Get user's current NFTs
    const userNFTs = await NFT.find({ userId: user._id, status: 'sold' });
    const holdNFTs = userNFTs.filter(nft => nft.holdStatus === 'hold');
    
    // Move all existing hold NFTs to sell status
    for (const holdNFT of holdNFTs) {
      holdNFT.holdStatus = 'sell';
      await holdNFT.save();
    }
    
    // Create 2 new NFTs: 1 Hold + 1 Sell (each worth $10)
    const timestamp = Date.now();
    
    const holdNFT = new NFT({
      userId: user._id,
      nftId: `NFT_TRADING_${timestamp}_HOLD`,
      batchId: 999, // Trading batch ID
      batchPosition: 1,
      phase: 'trading',
      status: 'sold',
      holdStatus: 'hold', // Cannot be sold
      buyPrice: 10, // Half of $20
      sellPrice: 20,
      buyDate: new Date()
    });
    
    const sellNFT = new NFT({
      userId: user._id,
      nftId: `NFT_TRADING_${timestamp}_SELL`,
      batchId: 999, // Trading batch ID
      batchPosition: 2,
      phase: 'trading',
      status: 'sold',
      holdStatus: 'sell', // Can be sold
      buyPrice: 10, // Half of $20
      sellPrice: 20,
      buyDate: new Date()
    });
    
    await holdNFT.save();
    await sellNFT.save();

    // Update user balance
    user.balance -= tradingPrice;
    await user.save();

    // Company transaction for trading NFT purchase
    const companyTransaction = new Transaction({
      userId: user._id,
      type: 'company_earning',
      amount: tradingPrice,
      status: 'completed',
      walletAddress: process.env.COMPANY_WALLET || 'COMPANY_WALLET',
      description: `Trading NFT purchase: $${tradingPrice} from user ${user.email || user._id}`
    });
    await companyTransaction.save();

    // Transaction record
    const transaction = new Transaction({
      userId: user._id,
      type: 'nft_purchase',
      amount: tradingPrice,
      status: 'completed',
      description: `Trading NFTs purchased: $${tradingPrice} split into 2 NFTs ($10 each) - 1 Hold + 1 Sell`
    });
    await transaction.save();

    // Get updated counts
    const updatedUserNFTs = await NFT.find({ userId: user._id, status: 'sold' });
    const updatedHoldNFTs = updatedUserNFTs.filter(nft => nft.holdStatus === 'hold');
    const updatedSellNFTs = updatedUserNFTs.filter(nft => nft.holdStatus === 'sell');

    res.json({ 
      message: 'Trading NFTs purchased successfully', 
      nftsReceived: 2,
      nfts: [holdNFT, sellNFT],
      newBalance: user.balance,
      previousHoldMovedToSell: holdNFTs.length,
      currentStatus: {
        holdNFTs: updatedHoldNFTs.length,
        sellNFTs: updatedSellNFTs.length,
        totalNFTs: updatedUserNFTs.length
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Stake NFT (GTN Rules)
exports.stakeNFT = async (req, res) => {
  try {
    const { nftId } = req.body;
    const nft = await NFT.findOne({ nftId, userId: req.user._id, status: 'sold' });
    
    if (!nft) {
      return res.status(404).json({ message: 'NFT not found or not owned by user' });
    }

    nft.isStaked = true;
    await nft.save();

    res.json({ message: 'NFT staked successfully', nft });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Burn NFT (GTN Rules)
exports.burnNFT = async (req, res) => {
  try {
    const { nftId } = req.body;
    const nft = await NFT.findOne({ nftId, userId: req.user._id, status: 'sold' });
    
    if (!nft) {
      return res.status(404).json({ message: 'NFT not found or not owned by user' });
    }

    nft.status = 'burned';
    await nft.save();

    res.json({ message: 'NFT burned successfully', nft });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Launch Blockchain Phase (GTN Rules)
exports.launchBlockchainPhase = async (req, res) => {
  try {
    const system = await NFTSystem.findOne({});
    system.currentPhase = 'blockchain';
    await system.save();

    res.json({ message: 'Blockchain phase launched successfully', system });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getMarketplace = async (req, res) => {
  try {
    const system = await NFTSystem.findOne({});
    if (!system) {
      return res.status(404).json({ message: 'NFT System not initialized' });
    }

    // Get current active batch
    const currentBatch = await NFTBatch.findOne({ 
      batchNumber: system.currentBatch, 
      isActive: true 
    });

    if (!currentBatch) {
      return res.status(404).json({ message: 'No active batch available' });
    }

    // Get available NFTs from current batch only
    const availableNFTs = await NFT.find({
      batchId: system.currentBatch,
      status: 'available',
      phase: system.currentPhase
    }).sort({ batchPosition: 1 });

    res.json({ 
      nfts: availableNFTs,
      currentBatch: system.currentBatch,
      totalBatches: system.totalBatches,
      batchProgress: `${currentBatch.soldNFTs}/4`,
      phase: system.currentPhase,
      message: availableNFTs.length > 0 ? `Batch ${system.currentBatch} NFTs available` : 'Current batch sold out'
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.buyNFT = async (req, res) => {
  try {
    const { nftId } = req.body;
    
    // Check if user ID exists in request
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: 'User authentication required' });
    }
    
    const user = await User.findById(req.user._id);
    
    // Check if user exists in database
    if (!user) {
      return res.status(404).json({ message: 'User not found in database' });
    }
    
    if (!user.isActive || user.isFrozen || !user.canTrade) {
      return res.status(400).json({ message: 'Trading not allowed' });
    }

    // Find the specific NFT to buy
    const nft = await NFT.findOne({ nftId, status: 'listed' });
    if (!nft) {
      return res.status(404).json({ message: 'NFT not found or not available' });
    }

    user.resetDailyInvestment();
    
    const nftPrice = nft.buyPrice;
    
    // Check purchase limit for basic plan users
    if (user.currentPlan === 'basic' && user.purchaseLimit) {
      if (user.totalInvestment + nftPrice > user.purchaseLimit) {
        return res.status(400).json({ 
          message: `Purchase limit exceeded. Basic plan limit: $${user.purchaseLimit}. Current total: $${user.totalInvestment}. Upgrade to premium for unlimited purchases.`,
          needsUpgrade: true,
          currentLimit: user.purchaseLimit,
          currentTotal: user.totalInvestment
        });
      }
    }

    if (user.balance < nftPrice) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    // Transfer NFT to user
    nft.userId = user._id;
    nft.status = 'hold';
    nft.buyDate = new Date();
    await nft.save();

    user.balance -= nftPrice;
    user.dailyInvestment += nftPrice;
    user.totalInvestment += nftPrice;
    user.lastInvestmentDate = new Date();
    await user.save();

    // Transaction record
    const transaction = new Transaction({
      userId: user._id,
      type: 'nft_purchase',
      amount: nftPrice,
      status: 'completed',
      description: `NFT purchased: ${nft.nftId}`
    });
    await transaction.save();

    res.json({ 
      message: 'NFT purchased successfully', 
      nft, 
      newBalance: user.balance 
    });
  } catch (error) {
    console.error('Buy NFT Error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.sellNFT = async (req, res) => {
  try {
    const system = await NFTSystem.findOne({});
    
    // Check if all 500 admin NFTs are sold
    if (!system || !system.adminNFTsSoldOut) {
      return res.status(400).json({ 
        message: 'User NFT selling is locked until all 500 admin NFTs are sold',
        adminNFTsRemaining: 500 - await NFT.countDocuments({ status: 'sold', userId: { $ne: null } })
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    if (!user.canTrade) {
      return res.status(400).json({ message: 'Trading disabled by admin' });
    }

    const nft = await NFT.findOne({ 
      nftId: req.params.nftId, 
      userId: user._id, 
      status: 'sold' 
    });
    
    if (!nft) {
      return res.status(404).json({ message: 'NFT not found or cannot be sold' });
    }

    // Check if NFT is on hold - cannot sell hold NFTs
    if (nft.holdStatus === 'hold') {
      return res.status(400).json({ 
        message: 'Cannot sell NFT on hold. Only sell-status NFTs can be sold.' 
      });
    }

    // Check if user will have at least 1 hold NFT after selling
    const userNFTs = await NFT.find({ userId: user._id, status: 'sold' });
    const holdNFTs = userNFTs.filter(n => n.holdStatus === 'hold');
    
    if (holdNFTs.length === 0) {
      return res.status(400).json({ 
        message: 'You must always keep at least 1 NFT on hold. Cannot sell all NFTs.' 
      });
    }

    // Fixed sell price: $20
    const sellPrice = 20;
    
    // Distribution: 40% user, 40% company, 20% parents
    const userShare = sellPrice * 0.4; // $8
    let companyShare = sellPrice * 0.4; // $8
    const parentShare = sellPrice * 0.2; // $4

    // Update NFT status - remove from user's possession
    nft.status = 'available'; // Back to marketplace
    nft.userId = null; // Remove ownership
    nft.holdStatus = null; // Clear hold status
    nft.profit = userShare - nft.buyPrice;
    await nft.save();

    // User gets 40% ($8)
    user.balance += userShare;
    user.totalEarnings += Math.max(0, nft.profit);
    await user.save();

    // User transaction
    const userTransaction = new Transaction({
      userId: user._id,
      type: 'nft_sale',
      amount: userShare,
      status: 'completed',
      description: `NFT sold - User share (40%): $${userShare} from total $${sellPrice}`
    });
    await userTransaction.save();

    // Distribute parent bonus (20% = $4)
    const parentDistribution = await distributeParentBonus(user, parentShare, sellPrice);
    
    // Company gets base 40% + extra if no parents
    companyShare += parentDistribution.companyBonus;
    
    // Company transaction
    const companyTransaction = new Transaction({
      userId: user._id,
      type: 'company_earning',
      amount: companyShare,
      status: 'completed',
      walletAddress: process.env.COMPANY_WALLET || 'COMPANY_WALLET',
      description: `NFT sale - Company share: $${companyShare} from total $${sellPrice}. Parents in chain: ${parentDistribution.parentsCount}`
    });
    await companyTransaction.save();

    // Get updated NFT counts
    const updatedUserNFTs = await NFT.find({ userId: user._id, status: 'sold' });
    const updatedHoldNFTs = updatedUserNFTs.filter(n => n.holdStatus === 'hold');
    const updatedSellNFTs = updatedUserNFTs.filter(n => n.holdStatus === 'sell');

    res.json({
      message: 'NFT sold successfully',
      soldPrice: sellPrice,
      distribution: {
        userShare: userShare, // $8 (40%)
        companyShare: companyShare, // $8+ (40% + extra if no parents)
        parentShare: parentShare, // $4 (20%)
        parentsInChain: parentDistribution.parentsCount
      },
      profit: Math.max(0, nft.profit),
      newBalance: user.balance,
      remainingNFTs: {
        hold: updatedHoldNFTs.length,
        sell: updatedSellNFTs.length,
        total: updatedUserNFTs.length
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getMyNFTs = async (req, res) => {
  try {
    const nfts = await NFT.find({ userId: req.user._id }).sort({ createdAt: -1 });
    
    const stats = {
      total: nfts.length,
      holding: nfts.filter(n => n.status === 'hold').length,
      locked: nfts.filter(n => n.status === 'locked').length,
      listed: nfts.filter(n => n.status === 'listed').length,
      sold: nfts.filter(n => n.status === 'sold').length,
      staked: nfts.filter(n => n.isStaked).length,
      available: nfts.filter(n => n.status === 'sold' && !n.isStaked).length,
      burned: nfts.filter(n => n.status === 'burned').length,
      // New hold/sell stats
      holdNFTs: nfts.filter(n => n.holdStatus === 'hold').length,
      sellNFTs: nfts.filter(n => n.holdStatus === 'sell').length,
      totalProfit: nfts.reduce((sum, n) => sum + (n.profit || 0), 0),
      totalValue: nfts.reduce((sum, n) => sum + (n.buyPrice || 0), 0)
    };

    // Separate NFTs by hold status
    const holdNFTs = nfts.filter(n => n.holdStatus === 'hold');
    const sellNFTs = nfts.filter(n => n.holdStatus === 'sell');
    const otherNFTs = nfts.filter(n => !n.holdStatus);

    res.json({ 
      nfts, 
      stats,
      categorized: {
        holdNFTs,
        sellNFTs,
        otherNFTs
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Find all parents in MLM chain (up to 10 levels)
const findAllParents = async (user) => {
  const parents = [];
  let currentUser = user;
  
  for (let level = 1; level <= 10; level++) {
    if (currentUser.referredBy) {
      const parent = await User.findOne({ 
        referralCode: currentUser.referredBy 
      });
      
      if (parent && parent.isActive) {
        parents.push({ user: parent, level });
        currentUser = parent;
      } else {
        break; // Stop if parent inactive or not found
      }
    } else {
      break; // No more parents
    }
  }
  
  return parents;
};

// Parent distribution function for NFT sales (20% divided among all parents)
const distributeParentBonus = async (seller, parentShare, totalSalePrice) => {
  try {
    // Find all parents in MLM chain
    const parents = await findAllParents(seller);
    
    if (parents.length === 0) {
      // No parents - 20% goes to company wallet
      console.log(`No parents found, $${parentShare} goes to company wallet`);
      return { companyBonus: parentShare, parentsCount: 0 };
    }

    // Divide 20% equally among all parents
    const sharePerParent = parentShare / parents.length;
    
    for (const parentInfo of parents) {
      const parent = parentInfo.user;
      const level = parentInfo.level;
      
      // Give equal share to each parent
      parent.balance += sharePerParent;
      parent.totalEarnings += sharePerParent;
      await parent.save();
      
      // Create transaction record for each parent
      const parentTransaction = new Transaction({
        userId: parent._id,
        type: 'nft_parent_bonus',
        amount: sharePerParent,
        status: 'completed',
        description: `MLM Level ${level} bonus: $${sharePerParent.toFixed(2)} from ${seller.name}'s NFT sale ($${totalSalePrice}). Total parents: ${parents.length}`
      });
      await parentTransaction.save();
      
      console.log(`Level ${level} parent ${parent.email} received $${sharePerParent.toFixed(2)}`);
    }
    
    console.log(`Total distributed to ${parents.length} parents: $${parentShare}`);
    return { companyBonus: 0, parentsCount: parents.length };
    
  } catch (error) {
    console.error('Error distributing parent bonus:', error);
    // On error, send to company wallet
    return { companyBonus: parentShare, parentsCount: 0 };
  }
};
