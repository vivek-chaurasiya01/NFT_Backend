# NFT 3-Phase System Documentation (New Batch Flow)

## 1. System Overview

### NFT Batch System
- **Total NFTs**: 500 NFTs
- **Batch Structure**: 125 batches × 4 NFTs each
- **Sequential Unlock**: Next batch unlocks after current 4 NFTs sold
- **User Selling Lock**: No user selling until all 500 admin NFTs sold

## 2. Three Phase System

### Phase 1: Pre-Launch Phase (Early Access)
```json
{
  "phase": "pre-launch",
  "totalNFTs": 500,
  "pricePerNFT": 10,
  "originalPrice": 20,
  "discount": "50% off",
  "maxPerUser": 2,
  "batchSize": 4,
  "totalBatches": 125,
  "restrictions": {
    "userLimit": "Maximum 2 NFTs per user",
    "batchProgression": "Sequential batch unlock",
    "userSelling": "Locked until all 500 sold"
  }
}
```

### Phase 2: Trading Phase (Growth & Earnings)
```json
{
  "phase": "trading",
  "totalNFTs": 500000,
  "tradingPrice": 20,
  "specialOffer": "Buy 1 Get 1 Free",
  "profitPotential": "Up to 40%",
  "requirements": {
    "minStakeRequired": 1,
    "stakingMandatory": true
  },
  "purchaseLimit": "Unlimited"
}
```

### Phase 3: Blockchain Phase (Real Asset)
```json
{
  "phase": "blockchain",
  "burnMechanism": {
    "burnRatio": "1 NFT → 40 Blockchain Tokens",
    "blockchainPrice": 0.25,
    "totalSupply": 40000000
  },
  "ownership": "Fully transparent & secured on blockchain"
}
```

## 3. NFT System APIs

### Initialize NFT System
```
POST /api/nft/initialize
Authorization: Bearer <token>
```

**Response:**
```json
{
  "message": "NFT System initialized successfully",
  "system": {
    "currentPhase": "pre-launch",
    "currentBatch": 1,
    "totalBatches": 125,
    "batchSize": 4
  },
  "totalNFTs": 500,
  "totalBatches": 125,
  "batchSize": 4
}
```

### Get Marketplace (Current Batch Only)
```
GET /api/nft/marketplace
Authorization: Bearer <token>
```

**Response:**
```json
{
  "nfts": [
    {
      "nftId": "NFT_BATCH_1_1",
      "batchId": 1,
      "batchPosition": 1,
      "buyPrice": 10,
      "status": "available",
      "phase": "pre-launch"
    },
    {
      "nftId": "NFT_BATCH_1_2",
      "batchId": 1,
      "batchPosition": 2,
      "buyPrice": 10,
      "status": "available",
      "phase": "pre-launch"
    }
  ],
  "currentBatch": 1,
  "totalBatches": 125,
  "batchProgress": "0/4",
  "phase": "pre-launch",
  "message": "Batch 1 NFTs available"
}
```

### Buy Pre-Launch NFT
```
POST /api/nft/buy-prelaunch
Authorization: Bearer <token>
```

**Response:**
```json
{
  "message": "NFT purchased successfully",
  "nft": {
    "nftId": "NFT_BATCH_1_1",
    "batchId": 1,
    "batchPosition": 1,
    "buyPrice": 10,
    "status": "sold",
    "userId": "userId"
  },
  "batchProgress": "1/4",
  "nextBatchUnlocked": false
}
```

### Buy Trading NFT (Buy 1 Get 1 Free)
```
POST /api/nft/buy-trading
Authorization: Bearer <token>
```

**Response:**
```json
{
  "message": "Trading NFTs purchased successfully (Buy 1 Get 1 Free)",
  "mainNFT": {
    "nftId": "NFT_TRADING_123456_MAIN",
    "buyPrice": 20,
    "sellPrice": 28,
    "phase": "trading"
  },
  "bonusNFT": {
    "nftId": "NFT_TRADING_123456_BONUS",
    "buyPrice": 0,
    "sellPrice": 28,
    "phase": "trading"
  },
  "newBalance": 980
}
```

### Stake NFT
```
POST /api/nft/stake
Authorization: Bearer <token>
Content-Type: application/json

{
  "nftId": "NFT_BATCH_1_1"
}
```

**Response:**
```json
{
  "message": "NFT staked successfully",
  "nft": {
    "nftId": "NFT_BATCH_1_1",
    "isStaked": true,
    "status": "sold"
  }
}
```

### Burn NFT (Blockchain Phase)
```
POST /api/nft/burn
Authorization: Bearer <token>
Content-Type: application/json

{
  "nftId": "NFT_BATCH_1_1"
}
```

**Response:**
```json
{
  "message": "NFT burned successfully",
  "nft": {
    "nftId": "NFT_BATCH_1_1",
    "status": "burned"
  },
  "blockchainTokens": 40,
  "blockchainValue": 10
}
```

### Sell NFT (Restricted)
```
POST /api/nft/sell/NFT_BATCH_1_1
Authorization: Bearer <token>
```

**Response (If admin NFTs not sold out):**
```json
{
  "message": "User NFT selling is locked until all 500 admin NFTs are sold",
  "adminNFTsRemaining": 450
}
```

**Response (If admin NFTs sold out):**
```json
{
  "message": "NFT sold successfully",
  "soldPrice": 20,
  "userShare": 8,
  "companyShare": 8,
  "parentShare": 4,
  "profit": -2,
  "newBalance": 1008
}
```

### Get My NFTs
```
GET /api/nft/my-nfts
Authorization: Bearer <token>
```

**Response:**
```json
{
  "nfts": [
    {
      "nftId": "NFT_BATCH_1_1",
      "batchId": 1,
      "batchPosition": 1,
      "phase": "pre-launch",
      "status": "sold",
      "buyPrice": 10,
      "isStaked": true
    }
  ],
  "stats": {
    "total": 1,
    "holding": 0,
    "locked": 0,
    "listed": 0,
    "sold": 1,
    "staked": 1,
    "available": 0,
    "burned": 0,
    "totalProfit": 0,
    "totalValue": 10
  }
}
```

### Get NFT Status
```
GET /api/nft/status
Authorization: Bearer <token>
```

**Response:**
```json
{
  "currentPhase": "pre-launch",
  "currentBatch": 1,
  "totalBatches": 125,
  "adminNFTsSoldOut": false,
  "preLaunch": {
    "totalNFTs": 500,
    "soldNFTs": 1,
    "pricePerNFT": 10,
    "maxPerUser": 2,
    "isActive": true,
    "batchSize": 4,
    "availableNFTs": 499
  },
  "trading": {
    "totalNFTs": 500000,
    "tradingPrice": 20,
    "buyOneGetOneFree": true,
    "minStakeRequired": 1,
    "maxProfitPercent": 40,
    "isActive": false
  },
  "blockchain": {
    "burnRatio": 40,
    "blockchainPrice": 0.25,
    "totalSupply": 40000000,
    "isLaunched": false
  }
}
```

## 4. Business Flow

### Admin Process
1. **Initialize System**: Creates 500 NFTs in 125 batches
2. **Batch Management**: Only 4 NFTs visible at a time
3. **Sequential Unlock**: Next batch unlocks after current 4 sold
4. **Phase Control**: Can transition between phases

### User Journey

#### Phase 1: Pre-Launch
1. User sees current batch (4 NFTs)
2. Can buy maximum 2 NFTs at $10 each
3. Cannot sell until all 500 admin NFTs sold
4. Can stake NFTs for trading phase preparation

#### Phase 2: Trading
1. Requires minimum 1 staked NFT
2. Buy 1 Get 1 Free offer ($20 for 2 NFTs)
3. Up to 40% profit potential
4. Unlimited purchases allowed

#### Phase 3: Blockchain
1. Burn 1 NFT → Get 40 blockchain tokens
2. Blockchain tokens worth $0.25 each
3. Total value: 40 × $0.25 = $10 per burned NFT

### Revenue Model
- **Pre-Launch**: 500 × $10 = $5,000
- **Trading**: 500,000 × $20 = $10,000,000 potential
- **User Selling**: 40% company share from all sales

### Key Restrictions
1. **Batch Progression**: Sequential unlock system
2. **User Limits**: Max 2 NFTs in pre-launch
3. **Selling Lock**: No user selling until 500 admin NFTs sold
4. **Staking Requirement**: Minimum 1 staked NFT for trading
5. **Phase Transitions**: Admin controlled

## 5. Technical Implementation

### Database Models
- **NFT**: Individual NFT with batch tracking
- **NFTSystem**: System state and phase management
- **NFTBatch**: Batch progress and status
- **User**: User limits and balances
- **Transaction**: All financial records

### Key Features
- Automatic batch progression
- User limit enforcement
- Phase-based pricing
- Staking requirements
- Selling restrictions
- Buy 1 Get 1 Free logic
- Burn mechanism