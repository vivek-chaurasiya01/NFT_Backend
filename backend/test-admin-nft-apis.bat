@echo off
echo Admin NFT and User NFT API Testing
echo ===================================

set BASE_URL=http://localhost:5000

echo.
echo 1. Admin Login...
curl -X POST %BASE_URL%/api/SuperAdmin/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"avdmin@test.com\",\"password\":\"123456\"}"

echo.
echo Copy admin token and paste here:
set /p ADMIN_TOKEN="Enter Admin Token: "

echo.
echo 2. Admin Create NFT Batch...
curl -X POST %BASE_URL%/api/admin-settings/nft/create-batch ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer %ADMIN_TOKEN%" ^
  -d "{\"batchSize\":4,\"basePrice\":15}"

echo.
echo 3. Get NFT Stats...
curl -X GET %BASE_URL%/api/admin-settings/nft/stats ^
  -H "Authorization: Bearer %ADMIN_TOKEN%"

echo.
echo 4. User Login...
curl -X POST %BASE_URL%/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"testuser@test.com\",\"password\":\"123456\"}"

echo.
echo Copy user token and paste here:
set /p USER_TOKEN="Enter User Token: "

echo.
echo 5. View Marketplace...
curl -X GET %BASE_URL%/api/nft/marketplace ^
  -H "Authorization: Bearer %USER_TOKEN%"

echo.
echo 6. User Balance...
curl -X GET %BASE_URL%/api/wallet/balance ^
  -H "Authorization: Bearer %USER_TOKEN%"

echo.
echo Enter NFT ID from marketplace to buy:
set /p NFT_ID="NFT ID: "

echo.
echo 7. Buy NFT...
curl -X POST %BASE_URL%/api/nft/buy ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer %USER_TOKEN%" ^
  -d "{\"nftId\":\"%NFT_ID%\"}"

echo.
echo 8. My NFTs...
curl -X GET %BASE_URL%/api/nft/my-nfts ^
  -H "Authorization: Bearer %USER_TOKEN%"

echo.
echo 9. Sell NFT...
curl -X POST %BASE_URL%/api/nft/sell/%NFT_ID% ^
  -H "Authorization: Bearer %USER_TOKEN%"

echo.
echo 10. Updated Balance...
curl -X GET %BASE_URL%/api/wallet/balance ^
  -H "Authorization: Bearer %USER_TOKEN%"

echo.
echo 11. Marketplace After Sale...
curl -X GET %BASE_URL%/api/nft/marketplace ^
  -H "Authorization: Bearer %USER_TOKEN%"

echo.
echo ✅ All API tests completed!
pause