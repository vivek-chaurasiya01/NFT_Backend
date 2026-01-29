# 🚀 Quick API Reference Guide

## 📱 Kahan Kahan Use Karein?

---

## 1️⃣ REGISTRATION PAGE (Sign Up)

### APIs Used:
```javascript
POST /api/auth/register
```

### Frontend Components:
- Registration Form
- Wallet Connect Button
- Referral Code Input (optional)

### Flow:
```
User fills form → Connect Trust Wallet → Submit → 
Get Token → Redirect to Activation Page
```

### Example Code:
```javascript
const handleRegister = async (formData) => {
  const response = await fetch('http://localhost:5000/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData)
  });
  const data = await response.json();
  localStorage.setItem('token', data.token);
  navigate('/activate');
};
```

---

## 2️⃣ ACTIVATION PAGE ($10 Payment)

### APIs Used:
```javascript
POST /api/wallet/activate
```

### Frontend Components:
- Payment Button
- Trust Wallet Integration
- Transaction Hash Input

### Flow:
```
User clicks Pay $10 → Trust Wallet opens → 
Transaction complete → Get txHash → 
Call activate API → Account Active → 
Redirect to Dashboard
```

### Example Code:
```javascript
const handleActivation = async (txHash, walletAddress) => {
  const token = localStorage.getItem('token');
  const response = await fetch('http://localhost:5000/api/wallet/activate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ txHash, walletAddress })
  });
  const data = await response.json();
  if (data.user.isActive) {
    navigate('/dashboard');
  }
};
```

---

## 3️⃣ LOGIN PAGE

### APIs Used:
```javascript
POST /api/auth/login
```

### Frontend Components:
- Login Form
- Email/Password Input
- Remember Me Checkbox

### Flow:
```
User enters credentials → Submit → 
Check if active → 
If active: Dashboard
If not: Activation Page
```

### Example Code:
```javascript
const handleLogin = async (email, password) => {
  const response = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await response.json();
  
  if (data.needsActivation) {
    navigate('/activate');
  } else {
    localStorage.setItem('token', data.token);
    navigate('/dashboard');
  }
};
```

---

## 4️⃣ DASHBOARD PAGE (Main)

### APIs Used:
```javascript
GET /api/wallet/balance          // Balance display
GET /api/nft/marketplace         // 4 Live NFTs
GET /api/nft/my-nfts            // User's NFTs
GET /api/package/current        // Current plan
```

### Frontend Components:
- Balance Card
- NFT Marketplace (4 cards)
- My NFTs Section
- Quick Stats
- Referral Link

### Flow:
```
Page Load → Fetch all data → Display
```

### Example Code:
```javascript
useEffect(() => {
  const fetchDashboardData = async () => {
    const token = localStorage.getItem('token');
    
    // Balance
    const balanceRes = await fetch('http://localhost:5000/api/wallet/balance', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const balanceData = await balanceRes.json();
    setBalance(balanceData.balance);
    
    // Marketplace
    const marketRes = await fetch('http://localhost:5000/api/nft/marketplace', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const marketData = await marketRes.json();
    setMarketplaceNFTs(marketData.nfts);
    
    // My NFTs
    const myNFTsRes = await fetch('http://localhost:5000/api/nft/my-nfts', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const myNFTsData = await myNFTsRes.json();
    setMyNFTs(myNFTsData.nfts);
  };
  
  fetchDashboardData();
}, []);
```

---

## 5️⃣ NFT MARKETPLACE PAGE

### APIs Used:
```javascript
GET /api/nft/marketplace         // Get 4 live NFTs
POST /api/nft/buy               // Buy NFT
```

### Frontend Components:
- NFT Grid (4 cards max)
- Buy Button on each card
- Price Display
- Batch Info

### Flow:
```
Show 4 NFTs → User clicks Buy → 
Check balance → Deduct amount → 
NFT added to portfolio → Refresh list
```

### Example Code:
```javascript
const handleBuyNFT = async () => {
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
    toast.success('NFT purchased!');
    setBalance(data.newBalance);
    fetchMarketplace(); // Refresh
  } else {
    toast.error(data.message);
  }
};
```

---

## 6️⃣ MY NFTs PAGE (Portfolio)

### APIs Used:
```javascript
GET /api/nft/my-nfts            // Get all user NFTs
POST /api/nft/sell/:nftId       // Sell NFT
```

### Frontend Components:
- NFT Cards with status badges
- Sell Button (only for hold status)
- Statistics Dashboard
- Filter by status

### Flow:
```
Show all NFTs → User clicks Sell → 
Check if last NFT → 
Sell at 2x price → 
Create 2 new NFTs → Refresh
```

### Example Code:
```javascript
const handleSellNFT = async (nftId) => {
  const token = localStorage.getItem('token');
  const response = await fetch(`http://localhost:5000/api/nft/sell/${nftId}`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  
  const data = await response.json();
  if (response.ok) {
    toast.success(`Sold for $${data.soldPrice}! Profit: $${data.profit}`);
    setBalance(data.newBalance);
    fetchMyNFTs(); // Refresh
  } else {
    toast.error(data.message);
  }
};
```

---

## 7️⃣ WALLET PAGE

### APIs Used:
```javascript
GET /api/wallet/balance         // Current balance
POST /api/wallet/withdraw       // Withdraw request
```

### Frontend Components:
- Balance Display
- Earnings Breakdown
- Withdraw Form
- Transaction History

### Flow:
```
Show balance → User enters amount → 
Submit withdrawal → Admin approval → 
Payment processed
```

### Example Code:
```javascript
const handleWithdraw = async (amount, walletAddress) => {
  const token = localStorage.getItem('token');
  const response = await fetch('http://localhost:5000/api/wallet/withdraw', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ amount, walletAddress })
  });
  
  const data = await response.json();
  toast.success('Withdrawal request submitted!');
};
```

---

## 8️⃣ UPGRADE PLAN PAGE

### APIs Used:
```javascript
GET /api/package/plans          // Get all plans
POST /api/package/upgrade       // Upgrade account
GET /api/package/current        // Current plan
```

### Frontend Components:
- Pricing Cards (6 plans)
- Current Plan Badge
- Upgrade Button
- Investment Limits Display

### Flow:
```
Show all plans → User selects plan → 
Check balance → Deduct amount → 
Update limits → Redirect to dashboard
```

### Example Code:
```javascript
const handleUpgrade = async (planType) => {
  const token = localStorage.getItem('token');
  const response = await fetch('http://localhost:5000/api/package/upgrade', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ planType })
  });
  
  const data = await response.json();
  if (response.ok) {
    toast.success('Plan upgraded successfully!');
    navigate('/dashboard');
  } else {
    toast.error(data.message);
  }
};
```

---

## 9️⃣ REFERRAL/TEAM PAGE

### APIs Used:
```javascript
GET /api/user/team              // Get referral tree
GET /api/user/earnings          // MLM earnings
```

### Frontend Components:
- Referral Link (copy button)
- Team Tree Visualization
- Level-wise Earnings
- Total Referrals Count

### Flow:
```
Show referral code → Display team → 
Show earnings by level
```

---

## 🔟 PROFILE PAGE

### APIs Used:
```javascript
GET /api/user/profile           // User details
GET /api/package/current        // Current plan
GET /api/wallet/balance         // Balance
```

### Frontend Components:
- User Info Card
- Wallet Address
- Current Plan Badge
- Edit Profile Button

---

## 1️⃣1️⃣ ADMIN DASHBOARD

### APIs Used:
```javascript
GET /api/auth/Getuser           // All users
GET /api/admin/transactions     // All transactions
PUT /api/admin/user/:id/freeze  // Freeze user
PUT /api/admin/withdrawal/:id/approve  // Approve withdrawal
```

### Frontend Components:
- User Management Table
- Transaction Monitor
- Withdrawal Approval Queue
- Statistics Dashboard

---

## 📊 API Usage Summary by Page

| Page | APIs Used | Purpose |
|------|-----------|---------|
| Registration | POST /api/auth/register | Create account |
| Activation | POST /api/wallet/activate | Pay $10 + activate |
| Login | POST /api/auth/login | User login |
| Dashboard | GET balance, marketplace, my-nfts | Main overview |
| Marketplace | GET marketplace, POST buy | Buy NFTs |
| My NFTs | GET my-nfts, POST sell | Manage portfolio |
| Wallet | GET balance, POST withdraw | Money management |
| Upgrade | GET plans, POST upgrade | Account upgrade |
| Referral | GET team, earnings | MLM tracking |
| Profile | GET profile, balance | User info |
| Admin | GET users, transactions | Management |

---

## 🎯 Common Workflows

### New User Journey:
```
1. Register → POST /api/auth/register
2. Activate → POST /api/wallet/activate
3. Login → POST /api/auth/login
4. Dashboard → GET /api/wallet/balance, /api/nft/marketplace
5. Buy NFT → POST /api/nft/buy
6. Sell NFT → POST /api/nft/sell/:nftId
```

### Daily User Flow:
```
1. Login → POST /api/auth/login
2. Check Balance → GET /api/wallet/balance
3. View Marketplace → GET /api/nft/marketplace
4. Buy/Sell NFTs → POST /api/nft/buy or /api/nft/sell/:nftId
5. Check Earnings → GET /api/user/earnings
```

### Upgrade Flow:
```
1. View Plans → GET /api/package/plans
2. Select Plan → POST /api/package/upgrade
3. Verify → GET /api/package/current
```

---

## 🔒 Authentication Flow

### Every Protected API Call:
```javascript
const token = localStorage.getItem('token');

fetch(API_URL, {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
});
```

### Token Expiry Handling:
```javascript
if (response.status === 401) {
  localStorage.removeItem('token');
  navigate('/login');
}
```

---

## 💡 Best Practices

1. **Store Token Securely:**
   ```javascript
   localStorage.setItem('token', data.token);
   ```

2. **Always Check Response:**
   ```javascript
   if (response.ok) {
     // Success
   } else {
     // Error handling
   }
   ```

3. **Loading States:**
   ```javascript
   setLoading(true);
   await fetchData();
   setLoading(false);
   ```

4. **Error Handling:**
   ```javascript
   try {
     await apiCall();
   } catch (error) {
     toast.error('Something went wrong!');
   }
   ```

---

## 🚀 Ready to Use!

All APIs are tested and working. Import Postman collection for quick testing!
