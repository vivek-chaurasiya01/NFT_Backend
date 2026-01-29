# 🚀 NFT MLM Backend - Complete API Reference

## 📋 Base URL: `http://localhost:5000`

### 🔥 QUICK START SEQUENCE:

1. **Server Health** → `GET /test`
2. **User Register** → `POST /api/auth/register`
3. **Wallet Activate** → `POST /api/wallet/activate`
4. **User Login** → `POST /api/auth/login`
5. **Initialize NFTs** → `POST /api/nft/initialize`
6. **Buy NFT** → `POST /api/nft/buy-prelaunch`

---

## 📚 ALL 53 APIs ORGANIZED:

### 🚀 **SERVER & HEALTH**
- `GET /test` - Server health check

### 👤 **USER AUTHENTICATION (6 APIs)**
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/Getuser` - Get all users

### 💰 **WALLET SYSTEM (3 APIs)**
- `POST /api/wallet/activate` - Activate wallet
- `GET /api/wallet/balance` - Check balance
- `POST /api/wallet/withdraw` - Withdraw funds

### 👤 **USER DASHBOARD (6 APIs)**
- `GET /api/user/dashboard` - User dashboard
- `GET /api/user/profile` - User profile
- `GET /api/user/transactions` - User transactions
- `GET /api/user/mlm-tree` - MLM tree
- `GET /api/user/mlm-earnings` - MLM earnings
- `GET /api/user/team` - User team

### 🎨 **NFT SYSTEM (9 APIs)**
- `POST /api/nft/initialize` - Initialize NFT system
- `GET /api/nft/status` - NFT system status
- `GET /api/nft/marketplace` - NFT marketplace
- `POST /api/nft/buy-prelaunch` - Buy pre-launch NFT
- `POST /api/nft/buy-trading` - Buy trading NFT
- `POST /api/nft/sell/:nftId` - Sell NFT
- `GET /api/nft/my-nfts` - My NFTs
- `POST /api/nft/stake` - Stake NFT
- `POST /api/nft/burn` - Burn NFT

### 📦 **PACKAGE SYSTEM (3 APIs)**
- `GET /api/package/plans` - Package plans
- `POST /api/package/upgrade` - Upgrade plan
- `GET /api/package/current` - Current package

### 🌳 **MLM SYSTEM (4 APIs)**
- `GET /api/mlm/hierarchy` - MLM hierarchy
- `GET /api/mlm/user/:userId/tree` - User complete tree
- `GET /api/mlm/user/:userId/stats` - User stats
- `GET /api/mlm/root-users` - Root users

### 👑 **SUPER ADMIN (9 APIs)**
- `POST /api/SuperAdmin/register` - Super admin registration
- `POST /api/SuperAdmin/login` - Super admin login
- `GET /api/SuperAdmin/company-transactions` - Company transactions
- `GET /api/SuperAdmin/company-balance` - Company balance
- `GET /api/SuperAdmin/all-transactions` - All transactions
- `GET /api/SuperAdmin/transaction-stats` - Transaction stats
- `GET /api/SuperAdmin/mlm-summary` - MLM summary
- `GET /api/SuperAdmin/detailed-transactions` - Detailed transactions
- `GET /api/SuperAdmin/complete-mlm-tree` - Complete MLM tree

### 🛡️ **ADMIN PANEL (8 APIs)**
- `GET /api/admin/dashboard` - Admin dashboard
- `GET /api/admin/users` - All users
- `GET /api/admin/company-balance` - Company balance
- `GET /api/admin/company-transactions` - Company transactions
- `POST /api/admin/demo-add-balance` - Demo add balance
- `GET /api/admin/user/:userId/dashboard` - View user dashboard
- `GET /api/admin/user/:userId/nfts` - View user NFTs
- `GET /api/admin/user/:userId/transactions` - View user transactions

### 📞 **CONTACT SYSTEM (5 APIs)**
- `POST /api/contacts` - Create contact
- `GET /api/contacts` - Get all contacts
- `GET /api/contacts/:id` - Get contact by ID
- `PUT /api/contacts/:id` - Update contact
- `DELETE /api/contacts/:id` - Delete contact

---

## 🔐 **AUTHENTICATION HEADERS:**

### User Token:
```
Authorization: Bearer USER_JWT_TOKEN
```

### Admin Token:
```
Authorization: Bearer ADMIN_JWT_TOKEN
```

---

## 💡 **SAMPLE REQUESTS:**

### User Registration:
```json
POST /api/auth/register
{
  "name": "Test User",
  "email": "test@example.com",
  "mobile": "1234567890",
  "password": "password123",
  "walletAddress": "0x1234567890123456789012345678901234567890",
  "planType": "basic"
}
```

### Wallet Activation:
```json
POST /api/wallet/activate
{
  "txHash": "0xtest123",
  "walletAddress": "0x1234567890123456789012345678901234567890"
}
```

### Super Admin Registration:
```json
POST /api/SuperAdmin/register
{
  "name": "Super Admin",
  "email": "admin@test.com",
  "mobile": "9876543210",
  "cryptoWalletAddress": "0x742d35Cc6634C0532925a3b8D4C9db96590c6C87",
  "password": "admin123"
}
```

---

## 🎯 **TESTING SEQUENCE:**

1. ✅ Health Check
2. ✅ User Registration
3. ✅ Wallet Activation
4. ✅ User Login
5. ✅ Super Admin Setup
6. ✅ NFT System Initialize
7. ✅ Buy NFT
8. ✅ Check Dashboard
9. ✅ View Transactions
10. ✅ Test MLM Distribution

**Total: 53 APIs Ready for Frontend Integration! 🚀**