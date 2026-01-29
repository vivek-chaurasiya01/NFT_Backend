@echo off
echo Testing Admin NFT Creation and User Purchase Flow
echo ================================================

set BASE_URL=http://localhost:5000

echo.
echo 1. Admin Login...
curl -X POST %BASE_URL%/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"avdmin@test.com\",\"password\":\"123456\"}" > admin_token.json

echo.
echo 2. Extract Admin Token (Manual step - copy token from admin_token.json)
echo Please copy the admin token and set it below:
set /p ADMIN_TOKEN="Enter Admin Token: "

echo.
echo 3. Admin Creates NFT Batch...
curl -X POST %BASE_URL%/api/admin-settings/nft/create-batch ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer %ADMIN_TOKEN%" ^
  -d "{\"batchSize\":4,\"basePrice\":10}"

echo.
echo 4. User Login...
curl -X POST %BASE_URL%/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"user@test.com\",\"password\":\"123456\"}" > user_token.json

echo.
echo 5. Extract User Token (Manual step - copy token from user_token.json)
set /p USER_TOKEN="Enter User Token: "

echo.
echo 6. Check Marketplace (Should show admin NFTs)...
curl -X GET %BASE_URL%/api/nft/marketplace ^
  -H "Authorization: Bearer %USER_TOKEN%"

echo.
echo 7. User Balance Check...
curl -X GET %BASE_URL%/api/wallet/balance ^
  -H "Authorization: Bearer %USER_TOKEN%"

echo.
echo 8. Buy NFT (Enter NFT ID from marketplace)...
set /p NFT_ID="Enter NFT ID to buy: "
curl -X POST %BASE_URL%/api/nft/buy ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer %USER_TOKEN%" ^
  -d "{\"nftId\":\"%NFT_ID%\"}"

echo.
echo 9. Check My NFTs...
curl -X GET %BASE_URL%/api/nft/my-nfts ^
  -H "Authorization: Bearer %USER_TOKEN%"

echo.
echo Test Complete!
pause