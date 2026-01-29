# 🚀 NFT Trading Platform - Complete API Documentation

## Base URL
```
http://localhost:5000
```

---

## 📋 Table of Contents
1. [Authentication APIs](#authentication-apis)
2. [Wallet APIs](#wallet-apis)
3. [NFT APIs](#nft-apis)
4. [Package/Upgrade APIs](#package-apis)
5. [User APIs](#user-apis)
6. [Admin APIs](#admin-apis)

---

## 🔐 Authentication APIs

### 1. User Registration
**Endpoint:** `POST /api/auth/register`

**Use Case:** New user account banane ke liye

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "mobile": "9876543210",
  "password": "SecurePass@123",
  "walletAddress": "0x742d35Cc6634C0532925a3b8D4C9db96590c6C87",
  "referralCode": "ABC123" // Optional
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
-H "Content-Type: application/json" \
-d '{
  "name": "John Doe",
  "email": "john@example.com",
  "mobile": "9876543210",
  "password": "SecurePass@123",
  "walletAddress": "0x742d35Cc6634C0532925a3b8D4C9db96590c6C87"
}'
```

**Response:**
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "696a247c679af76ff1182136",
    "name": "John Doe",
    "email": "john@example.com",
    "walletAddress": "0x742d35Cc6634C0532925a3b8D4C9db96590c6C87",
    "referralCode": "UHEGQ1",
    "isActive": false
  }
}
```

**Frontend Use:**
- Registration page
- Sign up form
- Referral link registration

---

### 2. User Login
**Endpoint:** `POST /api/auth/login`

**Use Case:** Existing user login karne ke liye

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass@123"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
-H "Content-Type: application/json" \
-d '{
  "email": "john@example.com",
  "password": "SecurePass@123"
}'
```

**Response (Active User):**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "696a247c679af76ff1182136",
    "name": "John Doe",
    "email": "john@example.com",
    "walletAddress": "0x742d35Cc6634C0532925a3b8D4C9db96590c6C87",
    "referralCode": "UHEGQ1",
    "isActive": true,
    "balance": 10
  }
}
```

**Response (Inactive User):**
```json
{
  "message": "Account not activated. Please complete payment to activate your account.",
  "needsActivation": true
}
```

**Frontend Use:**
- Login page
- Authentication check
- Token storage in localStorage

---

### 3. Get All Users (Protected)
**Endpoint:** `GET /api/auth/Getuser`

**Use Case:** Admin panel me sabhi users dekhne ke liye

**Headers:**
```
Authorization: Bearer <token>
```

**cURL Example:**
```bash
curl -X GET http://localhost:5000/api/auth/Getuser \
-H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Frontend Use:**
- Admin dashboard
- User management panel

---

### 4. Delete User (Protected)
**Endpoint:** `DELETE /api/auth/delete/:id`

**Use Case:** User account delete karne ke liye

**cURL Example:**
```bash
curl -X DELETE http://localhost:5000/api/auth/delete/696a247c679af76ff1182136 \
-H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Frontend Use:**
- Admin panel
- User management

---

## 💰 Wallet APIs

### 5. Activate Account ($10 Payment)
**Endpoint:** `POST /api/wallet/activate`

**Use Case:** $10 payment karke account activate karna + MLM distribution

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "txHash": "0xabc123def456789",
  "walletAddress": "0x742d35Cc6634C0532925a3b8D4C9db96590c6C87"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/wallet/activate \
-H "Content-Type: application/json" \
-H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
-d '{
  "txHash": "0xabc123def456789",
  "walletAddress": "0x742d35Cc6634C0532925a3b8D4C9db96590c6C87"
}'
```

**Response:**
```json
{
  "message": "Account activated successfully",
  "user": {
    "id": "696a247c679af76ff1182136",
    "isActive": true,
    "balance": 10
  }
}
```

**What Happens:**
- User account activate hota hai
- $10 balance add hota hai
- MLM distribution (10 levels tak $1-$1)
- Remaining amount company wallet me

**Frontend Use:**
- Payment confirmation page
- Trust Wallet integration
- Account activation flow

---

### 6. Check Balance
**Endpoint:** `GET /api/wallet/balance`

**Use Case:** User ka current balance check karna

**Headers:**
```
Authorization: Bearer <token>
```

**cURL Example:**
```bash
curl -X GET http://localhost:5000/api/wallet/balance \
-H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Response:**
```json
{
  "balance": 25.5,
  "totalEarnings": 15.5,
  "isActive": true
}
```

**Frontend Use:**
- Dashboard header
- Wallet page
- Balance display component

---

### 7. Withdraw Funds
**Endpoint:** `POST /api/wallet/withdraw`

**Use Case:** Balance se paise withdraw karna

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "amount": 50,
  "walletAddress": "0x742d35Cc6634C0532925a3b8D4C9db96590c6C87"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/wallet/withdraw \
-H "Content-Type: application/json" \
-H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
-d '{
  "amount": 50,
  "walletAddress": "0x742d35Cc6634C0532925a3b8D4C9db96590c6C87"
}'
```

**Response:**
```json
{
  "message": "Withdrawal request submitted",
  "transaction": {
    "id": "696a247c679af76ff1182136",
    "amount": 50,
    "status": "pending"
  }
}
```

**Frontend Use:**
- Withdrawal page
- Wallet management
- Transaction history

---

## 🎨 NFT APIs

### 8. Get Marketplace (4 Live NFTs)
**Endpoint:** `GET /api/nft/marketplace`

**Use Case:** Dashboard pe 4 live NFTs dikhane ke liye

**Headers:**
```
Authorization: Bearer <token>
```

**cURL Example:**
```bash
curl -X GET http://localhost:5000/api/nft/marketplace \
-H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Response:**
```json
{
  "nfts": [
    {
      "_id": "696a24ce679af76ff1182149",
      "nftId": "NFT_1768563918333_696a247c679af76ff1182136",
      "batchId": 1,
      "buyPrice": 10,
      "sellPrice": 20,
      "status": "listed"
    }
  ],
  "batch": {
    "batchNumber": 1,
    "totalNFTs": 4,
    "soldNFTs": 2,
    "isActive": true
  }
}
```

**Frontend Use:**
- Homepage/Dashboard
- NFT marketplace section
- Live NFT display (max 4)

---

### 9. Buy NFT
**Endpoint:** `POST /api/nft/buy`

**Use Case:** NFT kharidne ke liye

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{}
```

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/nft/buy \
-H "Content-Type: application/json" \
-H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
-d '{}'
```

**Response:**
```json
{
  "message": "NFT purchased successfully",
  "nft": {
    "nftId": "NFT_1768563918333_696a247c679af76ff1182136",
    "buyPrice": 10,
    "sellPrice": 20,
    "status": "hold"
  },
  "newBalance": 0
}
```

**What Happens:**
- Balance se $10 deduct
- NFT status: "hold"
- Daily investment limit check
- Batch sold count update

**Frontend Use:**
- Buy button on marketplace
- NFT purchase modal
- Balance update

---

### 10. Sell NFT
**Endpoint:** `POST /api/nft/sell/:nftId`

**Use Case:** NFT bechne ke liye (2x price pe)

**Headers:**
```
Authorization: Bearer <token>
```

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/nft/sell/NFT_1768563918333_696a247c679af76ff1182136 \
-H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Response:**
```json
{
  "message": "NFT sold successfully",
  "soldPrice": 20,
  "profit": 10,
  "newNFTs": [
    {
      "nftId": "NFT_1768563918334_1_696a247c679af76ff1182136",
      "buyPrice": 10,
      "status": "locked"
    },
    {
      "nftId": "NFT_1768563918334_2_696a247c679af76ff1182136",
      "buyPrice": 10,
      "status": "listed"
    }
  ],
  "newBalance": 20
}
```

**What Happens:**
- NFT 2x price pe sell (e.g., $10 → $20)
- 2 new NFTs create ($10 + $10)
- 1st NFT: locked (hold)
- 2nd NFT: listed (for sale)
- User ko full amount milta hai

**Frontend Use:**
- Sell button on NFT card
- NFT portfolio page
- Transaction confirmation

---

### 11. Get My NFTs
**Endpoint:** `GET /api/nft/my-nfts`

**Use Case:** User ke sabhi NFTs dekhne ke liye

**Headers:**
```
Authorization: Bearer <token>
```

**cURL Example:**
```bash
curl -X GET http://localhost:5000/api/nft/my-nfts \
-H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Response:**
```json
{
  "nfts": [
    {
      "nftId": "NFT_1768563918333_696a247c679af76ff1182136",
      "buyPrice": 10,
      "sellPrice": 20,
      "status": "hold",
      "buyDate": "2026-01-16T11:45:18.334Z"
    }
  ],
  "stats": {
    "total": 5,
    "holding": 2,
    "locked": 1,
    "listed": 1,
    "sold": 1,
    "totalProfit": 25
  }
}
```

**Frontend Use:**
- My NFTs page
- Portfolio dashboard
- NFT statistics

---

## 📦 Package/Upgrade APIs

### 12. Get Investment Plans
**Endpoint:** `GET /api/package/plans`

**Use Case:** Available upgrade plans dekhne ke liye

**Headers:**
```
Authorization: Bearer <token>
```

**cURL Example:**
```bash
curl -X GET http://localhost:5000/api/package/plans \
-H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Response:**
```json
{
  "plans": {
    "basic": {
      "amount": 10,
      "dailyLimit": 100,
      "totalLimit": 1000
    },
    "plan25": {
      "amount": 25,
      "dailyLimit": 250,
      "totalLimit": 2500
    },
    "plan50": {
      "amount": 50,
      "dailyLimit": 500,
      "totalLimit": 5000
    },
    "plan100": {
      "amount": 100,
      "dailyLimit": 1000,
      "totalLimit": 10000
    },
    "plan250": {
      "amount": 250,
      "dailyLimit": 2500,
      "totalLimit": 25000
    },
    "plan500": {
      "amount": 500,
      "dailyLimit": 5000,
      "totalLimit": 50000
    }
  },
  "currentPlan": "basic",
  "currentLimits": {
    "dailyLimit": 100,
    "totalLimit": 1000
  },
  "dailyInvestment": 10,
  "totalInvestment": 10,
  "userBalance": 50
}
```

**Frontend Use:**
- Upgrade plans page
- Pricing table
- Investment limits display

---

### 13. Upgrade Account Plan
**Endpoint:** `POST /api/package/upgrade`

**Use Case:** Account upgrade karne ke liye (higher investment limits)

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "planType": "plan50"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/package/upgrade \
-H "Content-Type: application/json" \
-H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
-d '{
  "planType": "plan50"
}'
```

**Response:**
```json
{
  "message": "Plan upgraded successfully",
  "package": {
    "packageType": "plan50",
    "amount": 50
  },
  "newBalance": 0,
  "newLimits": {
    "dailyLimit": 500,
    "totalLimit": 5000
  }
}
```

**What Happens:**
- Balance se upgrade amount deduct
- Payment company wallet me
- Daily/Total limits update
- Cannot downgrade

**Frontend Use:**
- Upgrade button
- Plan selection page
- Payment confirmation

---

### 14. Get Current Package
**Endpoint:** `GET /api/package/current`

**Use Case:** User ka current plan dekhne ke liye

**Headers:**
```
Authorization: Bearer <token>
```

**cURL Example:**
```bash
curl -X GET http://localhost:5000/api/package/current \
-H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Frontend Use:**
- Profile page
- Dashboard header
- Plan status display

---

## 👤 User APIs

### 15. Get User Profile
**Endpoint:** `GET /api/user/profile`

**Use Case:** User ki complete profile information

**Frontend Use:**
- Profile page
- Settings page
- Account details

---

### 16. Get Team/Referrals
**Endpoint:** `GET /api/user/team`

**Use Case:** MLM team structure dekhne ke liye

**Frontend Use:**
- Team page
- Referral tree visualization
- MLM dashboard

---

### 17. Get Earnings
**Endpoint:** `GET /api/user/earnings`

**Use Case:** Level-wise MLM earnings dekhne ke liye

**Frontend Use:**
- Earnings page
- MLM statistics
- Commission breakdown

---

### 18. Get Transactions
**Endpoint:** `GET /api/user/transactions`

**Use Case:** Transaction history dekhne ke liye

**Frontend Use:**
- Transaction history page
- Activity log
- Financial records

---

## 🔧 Admin APIs

### 19. Get All Users (Admin)
**Endpoint:** `GET /api/admin/users`

**Use Case:** Admin panel me sabhi users

**Frontend Use:**
- Admin dashboard
- User management

---

### 20. Freeze/Unfreeze User
**Endpoint:** `PUT /api/admin/user/:id/freeze`

**Use Case:** User account freeze karna

**Frontend Use:**
- Admin controls
- User management panel

---

### 21. Update User Permissions
**Endpoint:** `PUT /api/admin/user/:id/permissions`

**Use Case:** Trading/Withdrawal permissions control

**Frontend Use:**
- Admin panel
- Permission management

---

### 22. Get All Transactions (Admin)
**Endpoint:** `GET /api/admin/transactions`

**Use Case:** Sabhi transactions monitor karna

**Frontend Use:**
- Admin dashboard
- Financial monitoring

---

### 23. Approve/Reject Withdrawal
**Endpoint:** `PUT /api/admin/withdrawal/:id/approve`

**Use Case:** Withdrawal requests approve karna

**Frontend Use:**
- Admin panel
- Withdrawal management

---

### 24. Create NFT Batch
**Endpoint:** `POST /api/admin/nft-batch/create`

**Use Case:** New NFT batch create karna

**Frontend Use:**
- Admin panel
- NFT management

---

## 🎯 Frontend Integration Guide

### React Example - Login Flow
```javascript
// Login Component
const handleLogin = async (email, password) => {
  try {
    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });
    
    const data = await response.json();
    
    if (data.needsActivation) {
      // Redirect to activation page
      navigate('/activate');
    } else {
      // Store token
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/dashboard');
    }
  } catch (error) {
    console.error('Login failed:', error);
  }
};
```

### React Example - Buy NFT
```javascript
// Buy NFT Component
const handleBuyNFT = async () => {
  try {
    const token = localStorage.getItem('token');
    
    const response = await fetch('http://localhost:5000/api/nft/buy', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({})
    });
    
    const data = await response.json();
    
    if (response.ok) {
      alert('NFT purchased successfully!');
      // Update balance
      setBalance(data.newBalance);
      // Refresh NFT list
      fetchMyNFTs();
    } else {
      alert(data.message);
    }
  } catch (error) {
    console.error('Purchase failed:', error);
  }
};
```

### React Example - Check Balance
```javascript
// Balance Component
useEffect(() => {
  const fetchBalance = async () => {
    const token = localStorage.getItem('token');
    
    const response = await fetch('http://localhost:5000/api/wallet/balance', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    const data = await response.json();
    setBalance(data.balance);
    setTotalEarnings(data.totalEarnings);
  };
  
  fetchBalance();
}, []);
```

---

## 📱 Mobile App Integration (React Native)

```javascript
// API Service
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE = 'http://localhost:5000';

export const apiService = {
  async login(email, password) {
    const response = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return response.json();
  },
  
  async getMarketplace() {
    const token = await AsyncStorage.getItem('token');
    const response = await fetch(`${API_BASE}/api/nft/marketplace`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return response.json();
  }
};
```

---

## 🔒 Security Notes

1. **Token Storage:**
   - Frontend: localStorage (web) / AsyncStorage (mobile)
   - Always send in Authorization header
   - Token expires after 1 day

2. **Protected Routes:**
   - All APIs except register/login need token
   - Invalid token = 401 Unauthorized

3. **Validation:**
   - Wallet address: 0x format, 42 characters
   - Password: Minimum 6 characters
   - Email: Valid email format

---

## 🚀 Quick Start Guide

### 1. Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
-H "Content-Type: application/json" \
-d '{"name":"Test","email":"test@test.com","mobile":"1234567890","password":"test123","walletAddress":"0x742d35Cc6634C0532925a3b8D4C9db96590c6C87"}'
```

### 2. Activate Account
```bash
curl -X POST http://localhost:5000/api/wallet/activate \
-H "Content-Type: application/json" \
-H "Authorization: Bearer YOUR_TOKEN" \
-d '{"txHash":"0xabc123","walletAddress":"0x742d35Cc6634C0532925a3b8D4C9db96590c6C87"}'
```

### 3. Buy NFT
```bash
curl -X POST http://localhost:5000/api/nft/buy \
-H "Content-Type: application/json" \
-H "Authorization: Bearer YOUR_TOKEN" \
-d '{}'
```

### 4. Check Balance
```bash
curl -X GET http://localhost:5000/api/wallet/balance \
-H "Authorization: Bearer YOUR_TOKEN"
```

---

## 📊 API Response Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request (validation error) |
| 401 | Unauthorized (invalid/missing token) |
| 404 | Not Found |
| 500 | Server Error |

---

## 💡 Common Use Cases

### Dashboard Page
- GET /api/wallet/balance
- GET /api/nft/marketplace
- GET /api/nft/my-nfts
- GET /api/package/current

### Profile Page
- GET /api/user/profile
- GET /api/user/earnings
- GET /api/user/team

### Marketplace Page
- GET /api/nft/marketplace
- POST /api/nft/buy

### My NFTs Page
- GET /api/nft/my-nfts
- POST /api/nft/sell/:nftId

### Upgrade Page
- GET /api/package/plans
- POST /api/package/upgrade

---

**🎉 All APIs are Production Ready!**
