# 🚀 Complete Backend Flow Documentation

## 📋 Table of Contents
- [User Journey](#user-journey)
- [Admin Journey](#admin-journey)
- [System Phases](#system-phases)
- [Money Flow](#money-flow)
- [API Endpoints](#api-endpoints)
- [Key Features](#key-features)

---

## 👤 User Journey

### 1. Registration & Login

**Registration Options:**
```http
POST /api/auth/register
```

| Plan | Amount | Purchase Limit | Description |
|------|--------|----------------|-------------|
| Basic | $10 | $500 | Limited purchases |
| Premium | $20 | Unlimited | No purchase restrictions |

**MLM Distribution:**
- Direct Parent: $1
- Level 2-10: $1 each (if exists)
- Company: Remaining amount

**Login:**
```http
POST /api/auth/login
```

### 2. Dashboard
```http
GET /api/user/dashboard
```
**Shows:** Balance, NFTs, Team, Earnings, Transactions

### 3. Add Balance (Demo Payment)
```http
POST /api/admin/demo-add-balance
{
  "amount": 100
}
```
*Fake payment system for testing purposes*

### 4. NFT Purchase Journey

#### Phase 1 - Pre-Launch (Admin NFTs)
```http
POST /api/nft/buy-prelaunch
```
- **Price:** $10 per NFT
- **Limit:** 2 NFTs per user
- **Total:** 500 NFTs in 125 batches
- **Batch Size:** 4 NFTs each

#### Phase 2 - Trading (User-to-User)
```http
POST /api/nft/buy-trading
```
- **Price:** $20
- **Receives:** 2 NFTs (1 Hold + 1 Sell)
- **Split Value:** $10 each NFT

### 5. NFT Management

| Action | Endpoint | Description |
|--------|----------|-------------|
| View NFTs | `GET /api/nft/my-nfts` | See owned NFTs |
| Stake NFT | `POST /api/nft/stake` | Stake for rewards |
| Sell NFT | `DELETE /api/nft/sell/:id` | Sell for $20 |

**Sell Distribution:**
- User: 40% ($8)
- Company: 40% ($8)
- Parents: 20% ($4)

### 6. MLM Features

| Feature | Endpoint | Description |
|---------|----------|-------------|
| Referral Tree | `GET /api/user/mlm-tree` | View downline |
| Earnings | `GET /api/user/mlm-earnings` | Commission history |
| Team | `GET /api/user/team` | Team members |

**MLM Levels:** 10 levels deep

### 7. Package Upgrade

```http
GET /api/package/plans     # View upgrade options
POST /api/package/upgrade  # Basic → Premium
```

- **Cost:** $20
- **Benefit:** Unlimited purchases
- **Distribution:** 100% to company

---

## 👨💼 Admin Journey

### 1. Admin Login
```http
POST /api/auth/login
```
**Admin Email:** `admin@growtradenfts.com`

### 2. System Management

| Function | Endpoint | Description |
|----------|----------|-------------|
| Dashboard | `GET /api/admin/dashboard` | Overview stats |
| Initialize NFTs | `POST /api/nft/initialize` | Create 500 NFTs |
| Company Balance | `GET /api/admin/company-balance` | Earnings overview |
| Transactions | `GET /api/admin/company-transactions` | Company tx history |

### 3. User Management

| Action | Endpoint | Description |
|--------|----------|-------------|
| All Users | `GET /api/admin/users` | User list |
| Freeze User | `PATCH /api/admin/users/:id/freeze` | Suspend account |
| Trading Control | `PATCH /api/admin/users/:id/trading` | Enable/disable trading |
| Withdrawal Control | `PATCH /api/admin/users/:id/withdrawal` | Control withdrawals |

### 4. NFT System Control

| Function | Endpoint | Description |
|----------|----------|-------------|
| All NFTs | `GET /api/admin/nfts` | NFT overview |
| Create Batch | `POST /api/admin/nft-batch` | New NFT batch |
| Unlock Batch | `PATCH /api/admin/nft-batch/:id/unlock` | Activate batch |
| Launch Blockchain | `POST /api/nft/launch-blockchain` | Phase transition |
| MLM Stats | `GET /api/admin/mlm-stats` | MLM overview |

---

## 🔄 System Phases

### Phase 1 - Pre-Launch
- **Description:** Admin NFT sales
- **Total NFTs:** 500
- **Batches:** 125 (4 NFTs each)
- **Price:** $10 per NFT
- **User Limit:** 2 NFTs max
- **Status:** Active by default

### Phase 2 - Trading
- **Description:** User-to-user trading
- **Trigger:** After 500 NFTs sold
- **Price:** $20 per transaction
- **Mechanism:** Hold/Sell system
- **Distribution:** 40%-40%-20%

### Phase 3 - Blockchain
- **Description:** NFT burning for tokens
- **Burn Ratio:** 40%
- **Token Price:** $0.25
- **Total Supply:** 40,000,000 tokens

---

## 💰 Money Flow

### Registration
| Plan | Amount | Distribution |
|------|--------|-------------|
| Basic | $10 | Up to $10 to parents (1 each), rest to company |
| Premium | $20 | Same pattern, higher amount |

### NFT Sales
| Phase | Price | Distribution |
|-------|-------|-------------|
| Pre-Launch | $10 | 100% to company |
| Trading | $20 | 40% seller, 40% company, 20% parents |

### Package Upgrade
- **Price:** $20
- **Distribution:** 100% to company (no MLM)

---

## 🎮 Key Features

### User Capabilities
- ✅ Register with referral codes
- ✅ Buy/sell NFTs
- ✅ Stake NFTs
- ✅ View MLM earnings
- ✅ Upgrade plans
- ✅ Manage team
- ✅ View transactions

### Admin Capabilities
- ✅ Initialize NFT system
- ✅ Control user permissions
- ✅ Monitor company earnings
- ✅ Manage system phases
- ✅ View all transactions
- ✅ Create NFT batches
- ✅ MLM statistics

---

## 📡 API Endpoints

### Authentication
```http
POST /api/auth/register    # User registration
POST /api/auth/login       # User login
GET  /api/auth/Getuser     # Get all users (admin)
DELETE /api/auth/delete/:id # Delete user (admin)
```

### User Management
```http
GET /api/user/profile      # User profile
GET /api/user/dashboard    # User dashboard
GET /api/user/mlm-tree     # MLM tree
GET /api/user/mlm-earnings # MLM earnings
GET /api/user/team         # Team members
GET /api/user/transactions # User transactions
```

### NFT Operations
```http
POST /api/nft/initialize        # Initialize NFT system
GET  /api/nft/status           # NFT system status
GET  /api/nft/marketplace      # Available NFTs
POST /api/nft/buy-prelaunch    # Buy pre-launch NFT
POST /api/nft/buy-trading      # Buy trading NFT
DELETE /api/nft/sell/:id       # Sell NFT
GET  /api/nft/my-nfts         # User's NFTs
POST /api/nft/stake           # Stake NFT
POST /api/nft/burn            # Burn NFT
POST /api/nft/launch-blockchain # Launch blockchain phase
```

### Package Management
```http
GET  /api/package/plans    # Available plans
POST /api/package/upgrade  # Upgrade plan
GET  /api/package/current  # Current package
```

### Admin Operations
```http
GET   /api/admin/dashboard                    # Admin dashboard
GET   /api/admin/users                       # All users
PATCH /api/admin/users/:id/freeze            # Freeze user
PATCH /api/admin/users/:id/trading           # Trading control
PATCH /api/admin/users/:id/withdrawal        # Withdrawal control
GET   /api/admin/nfts                        # All NFTs
POST  /api/admin/nft-batch                   # Create NFT batch
PATCH /api/admin/nft-batch/:id/unlock        # Unlock batch
GET   /api/admin/mlm-stats                   # MLM statistics
GET   /api/admin/company-balance             # Company balance
GET   /api/admin/company-transactions        # Company transactions
POST  /api/admin/demo-add-balance            # Demo payment
```

### Wallet & MLM
```http
GET /api/wallet/balance      # Wallet balance
GET /api/wallet/transactions # Wallet transactions
GET /api/mlm/stats          # MLM stats
GET /api/mlm/earnings       # MLM earnings
```

---

## 🔧 Technical Details

### Database Models
- **User:** Registration, balance, MLM stats
- **NFT:** NFT data, ownership, status
- **Transaction:** All financial records
- **Package:** User plan information
- **SuperUser:** Admin/company data

### Security Features
- JWT authentication
- Admin role verification
- Input validation
- Error handling
- Transaction logging

### MLM System
- 10-level deep referral system
- Equal distribution among parents
- Automatic commission calculation
- Real-time earnings tracking

---

*Last Updated: $(date)*
*Version: 1.0*