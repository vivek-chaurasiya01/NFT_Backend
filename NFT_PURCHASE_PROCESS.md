## 🎯 BHAI, YE HAI COMPLETE NFT PURCHASE PROCESS:

### **📋 STEP-BY-STEP NFT CREATION/PURCHASE PROCESS:**

#### **🔥 PHASE 1: PRE-LAUNCH NFT PURCHASE**

**1. USER BALANCE CHECK:**
```
- User must have sufficient balance ($10 per NFT)
- Balance comes from: Registration bonus, MLM earnings, Demo payments
```

**2. USER LIMIT CHECK:**
```
- Pre-launch phase: MAX 2 NFTs per user
- System checks: userNFTCount < 2
- If limit exceeded: "Maximum 2 NFTs per user in pre-launch phase"
```

**3. BATCH SYSTEM CHECK:**
```
- System finds current active batch (starts with Batch 1)
- Each batch has 4 NFTs
- Only current batch NFTs are available for purchase
```

**4. NFT PURCHASE PROCESS:**
```
✅ Step 1: Find available NFT from current batch
✅ Step 2: Check user balance >= $10
✅ Step 3: Transfer NFT ownership to user
✅ Step 4: Deduct $10 from user balance
✅ Step 5: Update NFT status to 'sold'
✅ Step 6: Update batch progress (soldNFTs++)
✅ Step 7: Create purchase transaction record
```

**5. BATCH COMPLETION LOGIC:**
```
- When 4 NFTs sold in current batch:
  ✅ Mark current batch as completed
  ✅ Activate next batch (Batch 2, 3, 4... up to 125)
  ✅ Update system currentBatch counter
  ✅ If all 125 batches completed: Enable user selling
```

#### **🔥 PHASE 2: TRADING NFT PURCHASE**

**1. TRADING PHASE ACTIVATION:**
```
- Activated when all 500 pre-launch NFTs sold
- Price: $20 per purchase
- System: Buy-one-get-one-free (2 NFTs for $20)
```

**2. HOLD/SELL SYSTEM:**
```
✅ User pays $20
✅ Gets 2 NFTs: 1 HOLD + 1 SELL (each worth $10)
✅ Previous HOLD NFTs automatically move to SELL status
✅ Always maintains at least 1 HOLD NFT
```

**3. TRADING PURCHASE PROCESS:**
```
✅ Step 1: Check trading phase active
✅ Step 2: Check user balance >= $20
✅ Step 3: Move existing HOLD NFTs to SELL
✅ Step 4: Create 2 new NFTs (HOLD + SELL)
✅ Step 5: Deduct $20 from user balance
✅ Step 6: Create transaction record
```

#### **🔥 NFT SELLING PROCESS:**

**1. SELLING RESTRICTIONS:**
```
- Can only sell NFTs with 'sell' status
- Cannot sell NFTs with 'hold' status
- Must always keep at least 1 HOLD NFT
- Selling locked until all 500 admin NFTs sold
```

**2. SELLING DISTRIBUTION (40-40-20 RULE):**
```
💰 Sale Price: $20 fixed
📊 Distribution:
   - User gets: $8 (40%)
   - Company gets: $8 (40%)
   - Parents get: $4 (20%) - divided equally among all parents
```

**3. SELLING PROCESS:**
```
✅ Step 1: Verify NFT ownership and sell status
✅ Step 2: Check user has at least 1 HOLD NFT remaining
✅ Step 3: Calculate distribution (40-40-20)
✅ Step 4: Give $8 to user
✅ Step 5: Distribute $4 among parents (up to 10 levels)
✅ Step 6: Give $8+ to company (+ extra if no parents)
✅ Step 7: Return NFT to marketplace as 'available'
✅ Step 8: Create all transaction records
```

### **🎯 KEY FEATURES:**

#### **BATCH SYSTEM:**
- 500 NFTs divided into 125 batches
- 4 NFTs per batch
- Sequential batch unlocking
- Automatic progression

#### **USER LIMITS:**
- Pre-launch: 2 NFTs max per user
- Trading: No limit
- Basic plan: $500 total investment limit
- Premium plan: Unlimited investment

#### **MLM INTEGRATION:**
- NFT sale profits shared with parents
- Up to 10 levels of parents get bonus
- Equal distribution among all parents
- Company gets remainder if no parents

#### **TRANSACTION TRACKING:**
- Every purchase recorded
- Every sale recorded
- MLM bonuses recorded
- Company earnings tracked

### **💡 EXAMPLE FLOW:**

**User Buys Pre-launch NFT:**
1. User has $50 balance
2. Clicks "Buy NFT" from Batch 1
3. System deducts $10
4. User gets NFT_BATCH_1_2
5. Batch progress: 2/4
6. User balance: $40
7. Transaction recorded

**User Sells NFT Later:**
1. User owns NFT with 'sell' status
2. Clicks "Sell NFT"
3. Gets $8 (40%)
4. Parents get $4 total (20%)
5. Company gets $8 (40%)
6. NFT returns to marketplace
7. All transactions recorded

**Bhai, ye complete process hai NFT purchase/sell ka! 🚀**