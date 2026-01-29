# Admin NFT & User NFT API Curl Commands
# ==========================================

BASE_URL="http://localhost:5000"

# Step 1: Admin Login
echo "1. Admin Login..."
curl -X POST $BASE_URL/api/SuperAdmin/login \
  -H "Content-Type: application/json" \
  -d '{"email":"avdmin@test.com","password":"123456"}'

# Copy admin token from response and set it here:
ADMIN_TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.ADMIN_TOKEN_HERE"

# Step 2: Admin Create NFT Batch
echo -e "\n2. Admin Create NFT Batch..."
curl -X POST $BASE_URL/api/admin-settings/nft/create-batch \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{"batchSize":4,"basePrice":15}'

# Step 3: Get NFT Stats (Admin)
echo -e "\n3. Get NFT Stats..."
curl -X GET $BASE_URL/api/admin-settings/nft/stats \
  -H "Authorization: Bearer $ADMIN_TOKEN"

# Step 4: User Login
echo -e "\n4. User Login..."
curl -X POST $BASE_URL/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"testuser@test.com","password":"123456"}'

# Copy user token from response and set it here:
USER_TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.USER_TOKEN_HERE"

# Step 5: View Marketplace (User)
echo -e "\n5. View Marketplace..."
curl -X GET $BASE_URL/api/nft/marketplace \
  -H "Authorization: Bearer $USER_TOKEN"

# Step 6: User Balance Check
echo -e "\n6. User Balance..."
curl -X GET $BASE_URL/api/wallet/balance \
  -H "Authorization: Bearer $USER_TOKEN"

# Step 7: Buy NFT (Replace NFT_ID with actual ID from marketplace)
echo -e "\n7. Buy NFT..."
NFT_ID="ADMIN_BATCH_1_1_1234567890"
curl -X POST $BASE_URL/api/nft/buy \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN" \
  -d "{\"nftId\":\"$NFT_ID\"}"

# Step 8: Check My NFTs
echo -e "\n8. My NFTs..."
curl -X GET $BASE_URL/api/nft/my-nfts \
  -H "Authorization: Bearer $USER_TOKEN"

# Step 9: Sell NFT (Replace NFT_ID with actual ID)
echo -e "\n9. Sell NFT..."
curl -X POST $BASE_URL/api/nft/sell/$NFT_ID \
  -H "Authorization: Bearer $USER_TOKEN"

# Step 10: Check Updated Balance
echo -e "\n10. Updated Balance..."
curl -X GET $BASE_URL/api/wallet/balance \
  -H "Authorization: Bearer $USER_TOKEN"

# Step 11: Check Marketplace Again (Should show new generated NFTs)
echo -e "\n11. Marketplace After Sale..."
curl -X GET $BASE_URL/api/nft/marketplace \
  -H "Authorization: Bearer $USER_TOKEN"

echo -e "\n✅ All API tests completed!"