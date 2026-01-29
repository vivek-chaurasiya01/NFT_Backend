const mongoose = require('mongoose');
const { NFTBatch } = require('./models/NFT');
require('dotenv').config();

const fixBatchStatus = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');

    // Make first batch active and unlocked
    await NFTBatch.updateOne(
      { batchNumber: 1 },
      { 
        isActive: true, 
        isUnlocked: true,
        soldNFTs: 0
      }
    );

    console.log('✅ First batch is now active and unlocked');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error fixing batch status:', error);
    process.exit(1);
  }
};

fixBatchStatus();