const mongoose = require('mongoose');
const { NFT, NFTBatch } = require('./models/NFT');
require('dotenv').config();

const createSampleNFTs = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');

    // Get first batch
    const batch = await NFTBatch.findOne({ batchNumber: 1 });
    if (!batch) {
      console.log('❌ No batch found');
      process.exit(1);
    }

    // Create 4 sample NFTs for marketplace
    const sampleNFTs = [];
    for (let i = 1; i <= 4; i++) {
      const nft = new NFT({
        userId: new mongoose.Types.ObjectId(), // Dummy user ID
        nftId: `SAMPLE_NFT_${i}_${Date.now()}`,
        batchId: 1,
        buyPrice: 10,
        sellPrice: 20,
        status: 'listed'
      });
      sampleNFTs.push(nft);
    }

    await NFT.insertMany(sampleNFTs);
    console.log('✅ Sample NFTs created for marketplace');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating sample NFTs:', error);
    process.exit(1);
  }
};

createSampleNFTs();