# NFT Trading System - Complete API Documentation

## 🎯 Overview
Complete documentation for NFT trading system including admin NFT creation, user marketplace, buy/sell operations, and profit distribution.

**Base URL:** `http://localhost:5000`

---

## 🔐 Authentication

### Admin Authentication
- **Login:** `POST /api/SuperAdmin/login`
- **Token:** `Authorization: Bearer {admin_token}`
- **Required for:** Admin NFT operations

### User Authentication  
- **Login:** `POST /api/auth/login`
- **Token:** `Authorization: Bearer {user_token}`
- **Required for:** User NFT operations

---

## 👨‍💼 Admin NFT Endpoints

### 1. Create NFT Batch
**Create new NFT batch for marketplace**

```http
POST /api/admin-settings/nft/create-batch
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "batchSize": 4,
  "basePrice": 15
}
```

**Response:**
```json
{
  "success": true,
  "message": "Created batch 12 with 4 NFTs",
  "data": {
    "batchId": 12,
    "nftsCreated": 4,
    "basePrice": 15,
    "nfts": [...]
  }
}
```

### 2. Get NFT Statistics
**View NFT statistics and batch distribution**

```http
GET /api/admin-settings/nft/stats
Authorization: Bearer {admin_token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "overview": {
      "total": 53,
      "listed": 47,
      "sold": 2,
      "holding": 2
    },
    "batchDistribution": [...]
  }
}
```

---

## 👤 User NFT Endpoints

### 1. View Marketplace
**See all available NFTs for purchase**

```http
GET /api/nft/marketplace
Authorization: Bearer {user_token}
```

**Response:**
```json
{
  "nfts": [
    {
      "nftId": "ADMIN_BATCH_12_1_1769068239178",
      "buyPrice": 20,
      "sellPrice": 40,
      "status": "listed",
      "userId": null
    }
  ],
  "message": "NFTs available"
}
```

### 2. Buy NFT
**Purchase specific NFT from marketplace**

```http
POST /api/nft/buy
Authorization: Bearer {user_token}
Content-Type: application/json

{
  "nftId": "ADMIN_BATCH_12_1_1769068239178"
}
```

**Validation Rules:**
- ✅ User must be active and not frozen
- ✅ Sufficient balance required
- ✅ Daily investment limit check
- ✅ NFT must be available (status: listed)

**Response:**
```json
{
  "message": "NFT purchased successfully",
  "nft": {
    "nftId": "ADMIN_BATCH_12_1_1769068239178",
    "status": "hold",
    "buyPrice": 20
  },
  "newBalance": 18
}
```

### 3. Sell NFT
**Sell owned NFT with profit distribution**

```http
POST /api/nft/sell/{nftId}
Authorization: Bearer {user_token}
```

**Profit Distribution:**
- 🔹 **Sell Price:** 2x buy price
- 🔹 **User Share:** 40% of sell price
- 🔹 **Company Share:** 40% of sell price  
- 🔹 **Parent Share:** 20% of sell price

**Response:**
```json
{
  "message": "NFT sold successfully",
  "soldPrice": 40,
  "userShare": 16,
  "companyShare": 16,
  "parentShare": 8,
  "newNFTs": [
    {
      "nftId": "NFT_123_1_user",
      "buyPrice": 20,
      "status": "locked"
    },
    {
      "nftId": "NFT_123_2_user", 
      "buyPrice": 20,
      "status": "listed"
    }
  ],
  "newBalance": 34
}
```

### 4. My NFTs
**View user's NFT collection**

```http
GET /api/nft/my-nfts
Authorization: Bearer {user_token}
```

**Response:**
```json
{
  "nfts": [...],
  "stats": {
    "total": 5,
    "holding": 2,
    "locked": 1,
    "listed": 1,
    "sold": 1,
    "totalProfit": -2
  }
}
```

---

## 📊 NFT Status Definitions

| Status | Description | Actions Allowed |
|--------|-------------|-----------------|
| **hold** | User owns NFT, can sell | sell, view |
| **listed** | Available for purchase | buy |
| **sold** | Historical record | view_history |
| **locked** | Temporarily locked | view, wait |

---

## 🔄 NFT Generation System

- **Generation 1:** Original NFTs (admin created)
- **Generation 2:** Created from gen 1 sales
- **Generation N:** Each sale creates next generation
- **Price Rule:** New NFTs = half of parent sell price

---

## 💰 Business Logic

### NFT Lifecycle
```
Created (admin) → listed → Purchased (user) → hold → Sold (user) → sold
                                                        ↓
                                            Generates 2 new NFTs
                                            (1 locked, 1 listed)
```

### Pricing Mechanism
- **Buy Price:** Set by admin or inherited
- **Sell Price:** Always 2x buy price  
- **New NFT Price:** Half of parent sell price

### Profit Sharing
- **User:** 40% of sell price
- **Company:** 40% of sell price + original buy amount
- **Parent:** 20% of sell price (if exists)

---

## 🧪 Testing Workflow

### Admin Workflow
1. Admin login → Get admin token
2. Create NFT batch → NFTs available in marketplace  
3. Check NFT stats → Verify creation

### User Workflow
1. User login → Get user token
2. View marketplace → See available NFTs
3. Check balance → Ensure sufficient funds
4. Buy NFT → NFT transferred to user
5. View my NFTs → Confirm ownership
6. Sell NFT → Profit distribution + new NFTs generated
7. Check updated balance → Verify profit received

---

## 🚨 Error Responses

| Error | Status | Message |
|-------|--------|---------|
| Insufficient Balance | 400 | "Insufficient balance" |
| NFT Not Found | 404 | "NFT not found or not available" |
| Trading Disabled | 400 | "Trading disabled by admin" |
| Daily Limit | 400 | "Daily investment limit exceeded" |
| Last NFT | 400 | "Cannot sell last NFT. Purchase another first." |
| Unauthorized | 401 | "Invalid or expired token" |

---

## 📝 Complete Test Example

```bash
# 1. Admin Login
curl -X POST http://localhost:5000/api/SuperAdmin/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"123456"}'

# 2. Create NFT Batch  
curl -X POST http://localhost:5000/api/admin-settings/nft/create-batch \
  -H "Authorization: Bearer {admin_token}" \
  -d '{"batchSize":4,"basePrice":15}'

# 3. User Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@test.com","password":"123456"}'

# 4. View Marketplace
curl -X GET http://localhost:5000/api/nft/marketplace \
  -H "Authorization: Bearer {user_token}"

# 5. Buy NFT
curl -X POST http://localhost:5000/api/nft/buy \
  -H "Authorization: Bearer {user_token}" \
  -d '{"nftId":"ADMIN_BATCH_1_1_123456"}'

# 6. Sell NFT
curl -X POST http://localhost:5000/api/nft/sell/ADMIN_BATCH_1_1_123456 \
  -H "Authorization: Bearer {user_token}"
```

---

## 🎯 Key Features

✅ **Admin NFT Creation** - Admins can create NFT batches  
✅ **User Marketplace** - Users can view and buy NFTs  
✅ **Profit Distribution** - 40-40-20 split on sales  
✅ **NFT Generation** - Each sale creates 2 new NFTs  
✅ **Multi-Generation** - Infinite NFT generation chain  
✅ **Balance Management** - Real-time balance updates  
✅ **Transaction Logging** - Complete audit trail  

**🚀 System fully functional and tested!**