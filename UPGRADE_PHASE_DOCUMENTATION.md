# NFT Phase Management Documentation

## 1. Package Upgrade System

### Available Plans
```json
{
  "basic": {
    "amount": 10,
    "purchaseLimit": 500,
    "unlimited": false
  },
  "premium": {
    "amount": 20,
    "purchaseLimit": null,
    "unlimited": true
  }
}
```

### Upgrade APIs

#### Get Plans
```
GET /api/package/plans
Authorization: Bearer <token>
```

**Response:**
```json
{
  "plans": {
    "basic": { "amount": 10, "purchaseLimit": 500, "unlimited": false },
    "premium": { "amount": 20, "purchaseLimit": null, "unlimited": true }
  },
  "availablePlans": {
    "premium": { "amount": 20, "purchaseLimit": null, "unlimited": true }
  },
  "currentPlan": "basic",
  "totalPurchased": 0,
  "purchaseLimit": 500,
  "remainingLimit": 500,
  "canUpgrade": true,
  "userBalance": 0
}
```

#### Upgrade Plan
```
POST /api/package/upgrade
Authorization: Bearer <token>
```

**Response:**
```json
{
  "message": "Plan upgraded successfully to Premium",
  "package": {
    "userId": "userId",
    "packageType": "premium",
    "amount": 20,
    "status": "active"
  },
  "newBalance": 0,
  "newPlan": "premium",
  "purchaseLimit": "Unlimited"
}
```

## 2. NFT Phase Management System

### Phase Structure
```json
{
  "phases": {
    "pre-launch": {
      "totalNFTs": 500,
      "pricePerNFT": 10,
      "maxPerUser": 2,
      "isActive": true
    },
    "trading": {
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
}
```

### Phase APIs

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
    "preLaunchSettings": {
      "totalNFTs": 500,
      "soldNFTs": 0,
      "pricePerNFT": 10,
      "maxPerUser": 2,
      "isActive": true
    },
    "tradingSettings": {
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
  "totalNFTs": 500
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
  "preLaunch": {
    "totalNFTs": 500,
    "soldNFTs": 0,
    "pricePerNFT": 10,
    "maxPerUser": 2,
    "isActive": true,
    "availableNFTs": 500
  },
  "trading": {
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
    "preLaunchSettings": { "..." },
    "tradingSettings": { "..." },
    "blockchainSettings": { "..." }
  }
}
```

## 3. NFT Operations (with GTN Rules)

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
    "nftId": "NFT_PRELAUNCH_1",
    "phase": "pre-launch",
    "status": "sold",
    "buyPrice": 10,
    "sellPrice": 20,
    "userId": "userId"
  }
}
```

### Stake NFT
```
POST /api/nft/stake
Authorization: Bearer <token>
Content-Type: application/json

{
  "nftId": "NFT_PRELAUNCH_1"
}
```

**Response:**
```json
{
  "message": "NFT staked successfully",
  "nft": {
    "nftId": "NFT_PRELAUNCH_1",
    "isStaked": true,
    "status": "sold"
  }
}
```

### Burn NFT
```
POST /api/nft/burn
Authorization: Bearer <token>
Content-Type: application/json

{
  "nftId": "NFT_PRELAUNCH_1"
}
```

**Response:**
```json
{
  "message": "NFT burned successfully",
  "nft": {
    "nftId": "NFT_PRELAUNCH_1",
    "status": "burned"
  }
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
      "nftId": "NFT_PRELAUNCH_1",
      "phase": "pre-launch",
      "status": "burned",
      "buyPrice": 10,
      "sellPrice": 20,
      "isStaked": false
    }
  ],
  "stats": {
    "total": 1,
    "staked": 0,
    "available": 0,
    "burned": 1,
    "totalValue": 10
  }
}
```

## 4. Business Flow

### Upgrade Flow
1. User registers with basic plan ($10, 500 limit)
2. User can upgrade to premium ($20, unlimited)
3. Upgrade cost: $20 from user balance
4. All $20 goes to company wallet

### Phase Flow
1. **Pre-Launch**: 500 NFTs @ $10 each
2. **Trading**: Buy/sell/stake functionality
3. **Blockchain**: Burn NFTs for blockchain tokens

### Admin Control
- Admin can initialize system
- Admin can change phases
- Admin controls NFT creation
- Users can only buy/stake/burn NFTs