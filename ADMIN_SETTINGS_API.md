# 🔧 ADMIN SETTINGS API DOCUMENTATION

## Base URL: `http://localhost:5000/api/admin-settings`

**Authentication Required:** All endpoints require Super Admin JWT token

---

## 📊 SYSTEM SETTINGS

### 1. Get System Settings
```bash
curl -X GET http://localhost:5000/api/admin-settings/settings \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN"
```

### 2. Update System Settings
```bash
curl -X PUT http://localhost:5000/api/admin-settings/settings \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "settingType": "mlm",
    "settings": {
      "registrationFee": 15,
      "maxLevels": 12,
      "bonusPerLevel": 1.5
    }
  }'
```

---

## 👥 USER MANAGEMENT

### 3. Get All Users (with filters)
```bash
# Get all users
curl -X GET http://localhost:5000/api/admin-settings/users \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN"

# Get active users only
curl -X GET "http://localhost:5000/api/admin-settings/users?status=active" \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN"

# Search users
curl -X GET "http://localhost:5000/api/admin-settings/users?search=john" \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN"

# Pagination
curl -X GET "http://localhost:5000/api/admin-settings/users?page=2&limit=10" \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN"
```

### 4. Freeze User Account
```bash
curl -X PUT http://localhost:5000/api/admin-settings/users/USER_ID/status \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"action": "freeze"}'
```

### 5. Unfreeze User Account
```bash
curl -X PUT http://localhost:5000/api/admin-settings/users/USER_ID/status \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"action": "unfreeze"}'
```

### 6. Add Balance to User
```bash
curl -X PUT http://localhost:5000/api/admin-settings/users/USER_ID/balance \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 100,
    "type": "add",
    "reason": "Bonus reward"
  }'
```

### 7. Deduct Balance from User
```bash
curl -X PUT http://localhost:5000/api/admin-settings/users/USER_ID/balance \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 50,
    "type": "deduct",
    "reason": "Penalty for violation"
  }'
```

### 8. Bulk User Actions
```bash
# Bulk freeze users
curl -X POST http://localhost:5000/api/admin-settings/users/bulk-action \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userIds": ["USER_ID_1", "USER_ID_2", "USER_ID_3"],
    "action": "freeze"
  }'

# Bulk add balance
curl -X POST http://localhost:5000/api/admin-settings/users/bulk-action \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userIds": ["USER_ID_1", "USER_ID_2"],
    "action": "add_balance",
    "data": {"amount": 25}
  }'
```

---

## 🎨 NFT MANAGEMENT

### 9. Get NFT Statistics
```bash
curl -X GET http://localhost:5000/api/admin-settings/nft/stats \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN"
```

### 10. Create New NFT Batch
```bash
curl -X POST http://localhost:5000/api/admin-settings/nft/create-batch \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "batchSize": 6,
    "basePrice": 15
  }'
```

---

## 💰 WITHDRAWAL MANAGEMENT

### 11. Get Pending Withdrawals
```bash
curl -X GET http://localhost:5000/api/admin-settings/withdrawals/pending \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN"
```

### 12. Approve Withdrawal
```bash
curl -X PUT http://localhost:5000/api/admin-settings/withdrawals/TRANSACTION_ID/process \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "approve",
    "txHash": "0xabcdef1234567890..."
  }'
```

### 13. Reject Withdrawal
```bash
curl -X PUT http://localhost:5000/api/admin-settings/withdrawals/TRANSACTION_ID/process \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "reject",
    "reason": "Insufficient verification"
  }'
```

---

## 📈 SYSTEM STATISTICS

### 14. Get Complete System Stats
```bash
curl -X GET http://localhost:5000/api/admin-settings/stats \
  -H "Authorization: Bearer YOUR_SUPER_ADMIN_TOKEN"
```

---

## 🧪 TESTING COMMANDS

### Step 1: Get Super Admin Token
```bash
curl -X POST http://localhost:5000/api/SuperAdmin/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "superadmin@company.com",
    "password": "superadmin123"
  }'
```

### Step 2: Test System Settings
```bash
# Replace TOKEN with actual token from Step 1
export ADMIN_TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

curl -X GET http://localhost:5000/api/admin-settings/settings \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

### Step 3: Test User Management
```bash
# Get all users
curl -X GET http://localhost:5000/api/admin-settings/users \
  -H "Authorization: Bearer $ADMIN_TOKEN"

# Get system stats
curl -X GET http://localhost:5000/api/admin-settings/stats \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

---

## 📋 RESPONSE EXAMPLES

### System Settings Response:
```json
{
  "success": true,
  "data": {
    "mlmSettings": {
      "registrationFee": 10,
      "maxLevels": 10,
      "bonusPerLevel": 1
    },
    "nftSettings": {
      "basePrice": 10,
      "sellMultiplier": 2
    },
    "systemStatus": {
      "registrationEnabled": true,
      "tradingEnabled": true,
      "maintenanceMode": false
    }
  }
}
```

### User Management Response:
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "name": "John Doe",
        "email": "john@example.com",
        "referralCode": "ABC123",
        "isActive": true,
        "balance": 150.50,
        "totalEarnings": 200.75
      }
    ],
    "pagination": {
      "current": 1,
      "total": 25,
      "pages": 3
    }
  }
}
```

### System Stats Response:
```json
{
  "success": true,
  "data": {
    "users": {
      "total": 150,
      "active": 120,
      "frozen": 5,
      "inactive": 30
    },
    "financial": {
      "totalUserBalance": 15000.50,
      "totalUserEarnings": 25000.75,
      "companyEarnings": 5000.25
    },
    "activity": {
      "todayTransactions": 45
    }
  }
}
```

---

## 🔐 ADMIN CAPABILITIES

✅ **User Management**
- View all users with filters
- Freeze/Unfreeze accounts
- Add/Deduct user balance
- Bulk operations on multiple users

✅ **System Settings**
- Configure MLM parameters
- Update NFT settings
- Control system features

✅ **NFT Management**
- View NFT statistics
- Create new NFT batches
- Monitor NFT distribution

✅ **Financial Control**
- Approve/Reject withdrawals
- Monitor company earnings
- Track user balances

✅ **System Monitoring**
- Real-time statistics
- Transaction monitoring
- User activity tracking

---

## 🚨 SECURITY NOTES

- All endpoints require Super Admin authentication
- Actions are logged in transaction history
- Bulk operations have built-in error handling
- Balance adjustments create audit trails