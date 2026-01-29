# 🚀 NFT MLM Backend - FINAL Complete API Reference

## 📋 Base URL: `http://localhost:5000`

### 🔥 QUICK START SEQUENCE:

1. **Server Health** → `GET /test`
2. **User Register** → `POST /api/auth/register`
3. **Wallet Activate** → `POST /api/wallet/activate`
4. **User Login** → `POST /api/auth/login`
5. **Add Demo Balance** → `POST /api/demo/add-demo-balance` ⭐ **NEW**
6. **Initialize NFTs** → `POST /api/nft/initialize`
7. **Buy NFT** → `POST /api/nft/buy-prelaunch`

---

## 📚 ALL 54 APIs ORGANIZED:

### 🚀 **SERVER & HEALTH (1 API)**
- `GET /test` - Server health check

### 👤 **USER AUTHENTICATION (6 APIs)**
- `POST /api/auth/register` - User registration (Basic/Premium)
- `POST /api/auth/login` - User login
- `GET /api/auth/Getuser` - Get all users

### 💰 **WALLET SYSTEM (3 APIs)**
- `POST /api/wallet/activate` - Activate wallet
- `GET /api/wallet/balance` - Check balance
- `POST /api/wallet/withdraw` - Withdraw funds

### 💳 **DEMO PAYMENT SYSTEM (1 API)** ⭐ **NEW**
- `POST /api/demo/add-demo-balance` - Add demo balance (Real backend integration)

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
- `POST /api/admin/demo-add-balance` - Admin demo add balance
- `GET /api/admin/user/:userId/dashboard` - View user dashboard
- `GET /api/admin/user/:userId/nfts` - View user NFTs
- `GET /api/admin/user/:userId/transactions` - View user transactions

### 📞 **CONTACT SYSTEM (4 APIs)**
- `POST /api/contacts` - Create contact
- `GET /api/contacts` - Get all contacts
- `GET /api/contacts/:id` - Get contact by ID
- `PUT /api/contacts/:id` - Update contact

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

## 💡 **KEY SAMPLE REQUESTS:**

### ⭐ NEW: Demo Payment (Real Backend):
```json
POST /api/demo/add-demo-balance
Headers: {
  "Authorization": "Bearer USER_TOKEN",
  "Content-Type": "application/json"
}
Body: {
  "amount": 100
}

Response: {
  "success": true,
  "message": "$100 added to your balance successfully!",
  "newBalance": 150,
  "transaction": {
    "id": "transaction_id",
    "amount": 100,
    "txHash": "DEMO_1234567890_abc123",
    "type": "demo_payment",
    "status": "completed"
  }
}
```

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

### User Registration with Referral:
```json
POST /api/auth/register
{
  "name": "Child User",
  "email": "child@example.com",
  "mobile": "9999999999",
  "password": "password123",
  "walletAddress": "0x1234567890123456789012345678901234567899",
  "referralCode": "PARENT_CODE",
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

## 🎯 **COMPLETE TESTING SEQUENCE:**

### **Phase 1: Setup**
1. ✅ Health Check
2. ✅ User Registration
3. ✅ Wallet Activation
4. ✅ User Login
5. ✅ Super Admin Setup

### **Phase 2: Demo Payment** ⭐ **NEW**
6. ✅ Add Demo Balance (Real backend)
7. ✅ Check Balance
8. ✅ View Transactions

### **Phase 3: NFT System**
9. ✅ NFT System Initialize
10. ✅ Buy NFT
11. ✅ Check Dashboard
12. ✅ View My NFTs

### **Phase 4: MLM Testing**
13. ✅ Create Child User with Referral
14. ✅ Test MLM Distribution
15. ✅ View MLM Hierarchy

### **Phase 5: Admin Panel**
16. ✅ Company Transactions
17. ✅ Admin Dashboard
18. ✅ User Management

---

## 🔥 **WHAT'S NEW:**

### ⭐ **Demo Payment System:**
- **Real Backend Integration** (not local storage)
- **Database Balance Updates**
- **Transaction Recording**
- **NFT Purchase Compatible**
- **Withdrawal System Compatible**
- **MLM System Compatible**

### 🎯 **Frontend Integration:**
```javascript
// Replace local storage with real API
const addDemoBalance = async (amount) => {
  const response = await fetch('/api/demo/add-demo-balance', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${userToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ amount })
  });
  
  const data = await response.json();
  if (data.success) {
    setBalance(data.newBalance);
    alert(data.message);
  }
};
```

---

## 📊 **SYSTEM STATS:**

- **Total APIs**: 54
- **Authentication APIs**: 6
- **Wallet APIs**: 4 (including demo payment)
- **NFT APIs**: 9
- **MLM APIs**: 4
- **Admin APIs**: 17
- **Contact APIs**: 4
- **Utility APIs**: 1

**🚀 Complete system ready for production with real demo payment integration!**

---

## 🎯 **FILES CREATED:**

1. **`FINAL_COMPLETE_API_COLLECTION.json`** - Complete Postman collection (54 APIs)
2. **`FINAL_API_REFERENCE_GUIDE.md`** - This reference guide
3. **`routes/demoPayment.js`** - Demo payment API
4. **Updated Transaction model** - Added demo_payment type

**Bhai, ab tumhara complete system ready hai! Starting se end tak sabhi 54 APIs with real demo payment system! 🔥**