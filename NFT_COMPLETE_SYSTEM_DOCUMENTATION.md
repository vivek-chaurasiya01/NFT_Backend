# NFT Complete System Documentation

## 1. System Overview

### NFT 3-Phase System
- **Phase 1**: Pre-Launch (500 NFTs @ $10 each, Max 2 per user)
- **Phase 2**: Trading (500,000 NFTs @ $20 each, Buy 1 Get 1 Free)
- **Phase 3**: Blockchain (Burn 1 NFT → Get 40 Blockchain Tokens @ $0.25 each)

### Batch Management System
- **Total NFTs**: 500 NFTs in Pre-Launch
- **Batch Structure**: 125 batches × 4 NFTs each
- **Sequential Unlock**: Next batch unlocks after current 4 NFTs sold
- **User Selling Lock**: No user selling until all 500 admin NFTs sold

## 2. NFT System APIs

### System Management

#### Initialize NFT System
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
    "batchSize": 4,
    "preLaunchSettings": {
      "totalNFTs": 500,
      "soldNFTs": 0,
      "pricePerNFT": 10,
      "maxPerUser": 2,
      "isActive": true
    },
    "tradingSettings": {
      "totalNFTs": 500000,
      "tradingPrice": 20,
      "buyOneGetOneFree": true,
      "minStakeRequired": 1,
      "maxProfitPercent": 40,
      "isActive": false
    },
    "blockchainSettings": {
      "burnRatio": 40,
      "blockchainPrice": 0.25,
      "totalSupply": 40000000,
      "isLaunched": false
    }
  },
  "totalNFTs": 500,
  "totalBatches": 125,
  "batchSize": 4
}
```

#### Get NFT Status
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
    "soldNFTs": 0,
    "pricePerNFT": 10,
    "maxPerUser": 2,
    "isActive": true,
    "batchSize": 4,
    "availableNFTs": 500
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

### Marketplace

#### Get Marketplace (Current Batch Only)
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
      "sellPrice": 20,
      "status": "available",
      "phase": "pre-launch"
    },
    {
      "nftId": "NFT_BATCH_1_2",
      "batchId": 1,
      "batchPosition": 2,
      "buyPrice": 10,
      "sellPrice": 20,
      "status": "available",
      "phase": "pre-launch"
    },
    {
      "nftId": "NFT_BATCH_1_3",
      "batchId": 1,
      "batchPosition": 3,
      "buyPrice": 10,
      "sellPrice": 20,
      "status": "available",
      "phase": "pre-launch"
    },
    {
      "nftId": "NFT_BATCH_1_4",
      "batchId": 1,
      "batchPosition": 4,
      "buyPrice": 10,
      "sellPrice": 20,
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

### NFT Purchase Operations

#### Buy Pre-Launch NFT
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
    "sellPrice": 20,
    "status": "sold",
    "phase": "pre-launch",
    "userId": "userId",
    "buyDate": "2026-01-23T10:00:00.000Z"
  },
  "batchProgress": "1/4",
  "nextBatchUnlocked": false
}
```

#### Buy Trading NFT (Buy 1 Get 1 Free)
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
    "batchId": 999,
    "buyPrice": 20,
    "sellPrice": 28,
    "status": "sold",
    "phase": "trading",
    "userId": "userId"
  },
  "bonusNFT": {
    "nftId": "NFT_TRADING_123456_BONUS",
    "batchId": 999,
    "buyPrice": 0,
    "sellPrice": 28,
    "status": "sold",
    "phase": "trading",
    "userId": "userId"
  },
  "newBalance": 980
}
```

### NFT Operations

#### Stake NFT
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
    "batchId": 1,
    "isStaked": true,
    "status": "sold",
    "phase": "pre-launch"
  }
}
```

#### Burn NFT (Blockchain Phase)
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
    "status": "burned",
    "phase": "pre-launch"
  },
  "blockchainTokens": 40,
  "blockchainValue": 10
}
```

#### Sell NFT (Restricted Until 500 Admin NFTs Sold)
```
POST /api/nft/sell/NFT_BATCH_1_1
Authorization: Bearer <token>
```

**Response (If Admin NFTs Not Sold Out):**
```json
{
  "message": "User NFT selling is locked until all 500 admin NFTs are sold",
  "adminNFTsRemaining": 450
}
```

**Response (If Admin NFTs Sold Out):**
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

### User NFT Management

#### Get My NFTs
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
      "buyPrice": 10,
      "sellPrice": 20,
      "status": "sold",
      "isStaked": true,
      "phase": "pre-launch",
      "buyDate": "2026-01-23T10:00:00.000Z",
      "profit": 0,
      "generation": 1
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

### Phase Management

#### Launch Trading Phase
```
POST /api/nft/launch-trading
Authorization: Bearer <token>
```

**Response:**
```json
{
  "message": "Trading phase launched successfully",
  "system": {
    "currentPhase": "trading",
    "tradingSettings": {
      "isActive": true
    }
  }
}
```

#### Launch Blockchain Phase
```
POST /api/nft/launch-blockchain
Authorization: Bearer <token>
```

**Response:**
```json
{
  "message": "Blockchain phase launched successfully",
  "system": {
    "currentPhase": "blockchain",
    "blockchainSettings": {
      "isLaunched": true
    }
  }
}
```

## 3. Business Flow

### Admin Process
1. **Initialize System**: Creates 500 NFTs in 125 batches
2. **Batch Management**: Only 4 NFTs visible at a time
3. **Sequential Control**: Next batch unlocks after current 4 sold
4. **Phase Transitions**: Control when to move between phases

### User Journey

#### Phase 1: Pre-Launch
1. User sees current batch (4 NFTs only)
2. Can purchase maximum 2 NFTs at $10 each (50% discount)
3. Cannot sell NFTs until all 500 admin NFTs are sold
4. Can stake NFTs for trading phase preparation

#### Phase 2: Trading
1. Requires minimum 1 staked NFT to participate
2. Buy 1 Get 1 Free offer ($20 for 2 NFTs)
3. Up to 40% profit potential on sales
4. Unlimited purchases allowed
5. Can sell NFTs with profit sharing

#### Phase 3: Blockchain
1. Burn 1 NFT → Get 40 blockchain tokens
2. Blockchain tokens worth $0.25 each
3. Total conversion value: $10 per burned NFT
4. Permanent blockchain asset ownership

### Revenue Model
- **Pre-Launch Revenue**: 500 × $10 = $5,000
- **Trading Revenue**: 500,000 × $20 = $10,000,000 potential
- **User Selling Commission**: 40% company share from all user sales

## 4. Key Features & Restrictions

### Batch System Features
- **Sequential Unlock**: Prevents market flooding
- **Fair Distribution**: 4 NFTs at a time ensures equal opportunity
- **Automatic Progression**: System handles batch transitions
- **User Limits**: Maximum 2 NFTs per user in pre-launch

### Selling Restrictions
- **Admin Priority**: User selling locked until 500 admin NFTs sold
- **Staking Requirements**: Minimum 1 staked NFT for trading phase
- **Profit Distribution**: 40% user, 40% company, 20% parent

### Phase Controls
- **Admin Controlled**: Phase transitions require admin approval
- **Progressive Unlock**: Features unlock based on phase
- **Market Stability**: Controlled supply and demand

## 5. Technical Implementation

### Database Models
- **NFT**: Individual NFT with batch tracking
- **NFTSystem**: System state and phase management
- **NFTBatch**: Batch progress and activation status
- **User**: User limits and purchase tracking
- **Transaction**: Complete financial audit trail

### Key Algorithms
- **Batch Progression**: Automatic next batch activation
- **User Limit Enforcement**: Per-phase purchase restrictions
- **Profit Distribution**: Multi-party payment splitting
- **Staking Requirements**: Trading phase access control

### Security Features
- **Authentication**: JWT token based access
- **Authorization**: Role-based permissions
- **Input Validation**: All user inputs sanitized
- **Transaction Integrity**: Atomic database operations

## 6. Error Handling

### Common Error Responses
```json
{
  "message": "Pre-launch phase is not active",
  "code": "PHASE_INACTIVE"
}
```

```json
{
  "message": "Maximum 2 NFTs per user in pre-launch phase",
  "code": "USER_LIMIT_EXCEEDED"
}
```

```json
{
  "message": "No NFTs available in current batch",
  "code": "BATCH_SOLD_OUT"
}
```

```json
{
  "message": "Insufficient balance",
  "code": "INSUFFICIENT_FUNDS"
}
```

## 7. Integration Guide

### Frontend Integration
1. **Authentication**: Implement JWT token management
2. **Batch Display**: Show only current batch NFTs
3. **Progress Tracking**: Display batch completion status
4. **Phase Indicators**: Show current system phase
5. **User Limits**: Enforce purchase restrictions

### Mobile App Integration
1. **Real-time Updates**: WebSocket for batch changes
2. **Push Notifications**: Batch unlock notifications
3. **Offline Support**: Cache current batch data
4. **Payment Integration**: Secure transaction processing

This documentation provides complete coverage of the NFT system with batch management, phase controls, and all business logic implementations.