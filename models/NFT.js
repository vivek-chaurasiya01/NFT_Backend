const mongoose = require('mongoose');

const nftSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
  nftId: { type: String, required: true, unique: true },
  batchId: { type: Number, required: true }, // Batch number (1-125)
  batchPosition: { type: Number, required: true }, // Position in batch (1-4)
  buyPrice: { type: Number, required: true },
  sellPrice: { type: Number },
  status: { 
    type: String, 
    enum: ['available', 'sold', 'locked', 'burned'], 
    default: 'available' 
  },
  holdStatus: {
    type: String,
    enum: ['hold', 'sell'],
    default: null // Only for user-owned NFTs
  },
  isStaked: { type: Boolean, default: false },
  phase: { 
    type: String, 
    enum: ['pre-launch', 'trading', 'blockchain'], 
    default: 'pre-launch' 
  },
  buyDate: { type: Date },
  profit: { type: Number, default: 0 },
  generation: { type: Number, default: 1 }
}, {
  timestamps: true
});

// NFT System Management Schema
const nftSystemSchema = new mongoose.Schema({
  currentPhase: { 
    type: String, 
    enum: ['pre-launch', 'trading', 'blockchain'], 
    default: 'pre-launch' 
  },
  currentBatch: { type: Number, default: 1 }, // Current active batch
  totalBatches: { type: Number, default: 125 }, // 500/4 = 125 batches
  preLaunchSettings: {
    totalNFTs: { type: Number, default: 500 },
    soldNFTs: { type: Number, default: 0 },
    pricePerNFT: { type: Number, default: 10 },
    maxPerUser: { type: Number, default: 2 },
    isActive: { type: Boolean, default: true },
    batchSize: { type: Number, default: 4 }
  },
  tradingSettings: {
    totalNFTs: { type: Number, default: 500000 },
    tradingPrice: { type: Number, default: 20 },
    buyOneGetOneFree: { type: Boolean, default: true },
    minStakeRequired: { type: Number, default: 1 },
    maxProfitPercent: { type: Number, default: 40 },
    isActive: { type: Boolean, default: false }
  },
  blockchainSettings: {
    burnRatio: { type: Number, default: 40 },
    blockchainPrice: { type: Number, default: 0.25 },
    totalSupply: { type: Number, default: 40000000 },
    isLaunched: { type: Boolean, default: false }
  },
  adminNFTsSoldOut: { type: Boolean, default: false } // Track if all 500 sold
}, {
  timestamps: true
});

// NFT Batch Management Schema
const nftBatchSchema = new mongoose.Schema({
  batchNumber: { type: Number, required: true, unique: true },
  totalNFTs: { type: Number, default: 4 },
  soldNFTs: { type: Number, default: 0 },
  isActive: { type: Boolean, default: false },
  isCompleted: { type: Boolean, default: false },
  phase: { type: String, default: 'pre-launch' }
}, {
  timestamps: true
});

module.exports = {
  NFT: mongoose.model('NFT', nftSchema),
  NFTSystem: mongoose.model('NFTSystem', nftSystemSchema),
  NFTBatch: mongoose.model('NFTBatch', nftBatchSchema)
};