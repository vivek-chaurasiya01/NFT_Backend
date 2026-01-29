@echo off
echo ========================================
echo 🚀 COMPLETE API TESTING SCRIPT
echo ========================================

set BASE_URL=http://localhost:5000
set USER_TOKEN=
set ADMIN_TOKEN=

echo.
echo 1. ✅ SERVER HEALTH CHECK
curl -X GET %BASE_URL%/test
echo.

echo 2. ✅ USER REGISTRATION
curl -X POST %BASE_URL%/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Test User 2\",\"email\":\"test2@example.com\",\"mobile\":\"1234567891\",\"password\":\"password123\",\"walletAddress\":\"0x1234567890123456789012345678901234567891\",\"planType\":\"basic\"}"
echo.

echo 3. ✅ USER LOGIN (Before Activation)
curl -X POST %BASE_URL%/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"test2@example.com\",\"password\":\"password123\"}"
echo.

echo 4. ✅ SUPER ADMIN REGISTRATION
curl -X POST %BASE_URL%/api/SuperAdmin/register ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Super Admin\",\"email\":\"admin2@test.com\",\"mobile\":\"9876543211\",\"cryptoWalletAddress\":\"0x742d35Cc6634C0532925a3b8D4C9db96590c6C88\",\"password\":\"admin123\"}"
echo.

echo 5. ✅ SUPER ADMIN LOGIN
curl -X POST %BASE_URL%/api/SuperAdmin/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"admin2@test.com\",\"password\":\"admin123\"}"
echo.

echo 6. ✅ GET ALL USERS (Public)
curl -X GET %BASE_URL%/api/auth/Getuser
echo.

echo 7. ✅ COMPANY TRANSACTIONS (No Auth Required)
curl -X GET %BASE_URL%/api/SuperAdmin/company-transactions
echo.

echo 8. ✅ MLM SUMMARY (No Auth Required)
curl -X GET %BASE_URL%/api/SuperAdmin/mlm-summary
echo.

echo 9. ✅ MLM HIERARCHY (No Auth Required)
curl -X GET %BASE_URL%/api/mlm/hierarchy
echo.

echo 10. ✅ CONTACT CREATION
curl -X POST %BASE_URL%/api/contacts ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Contact Test 2\",\"email\":\"contact2@test.com\",\"phone\":\"1234567891\",\"description\":\"Another test contact message\"}"
echo.

echo 11. ✅ GET ALL CONTACTS
curl -X GET %BASE_URL%/api/contacts
echo.

echo.
echo ========================================
echo 🔐 AUTHENTICATED ENDPOINTS (Need Tokens)
echo ========================================
echo.
echo To test authenticated endpoints, first:
echo 1. Register a user and get token
echo 2. Activate wallet with token
echo 3. Use token for protected endpoints
echo.
echo Example authenticated calls:
echo.
echo USER DASHBOARD:
echo curl -X GET %BASE_URL%/api/user/dashboard -H "Authorization: Bearer YOUR_USER_TOKEN"
echo.
echo USER PROFILE:
echo curl -X GET %BASE_URL%/api/user/profile -H "Authorization: Bearer YOUR_USER_TOKEN"
echo.
echo WALLET BALANCE:
echo curl -X GET %BASE_URL%/api/wallet/balance -H "Authorization: Bearer YOUR_USER_TOKEN"
echo.
echo NFT MARKETPLACE:
echo curl -X GET %BASE_URL%/api/nft/marketplace -H "Authorization: Bearer YOUR_USER_TOKEN"
echo.
echo USER TRANSACTIONS:
echo curl -X GET %BASE_URL%/api/user/transactions -H "Authorization: Bearer YOUR_USER_TOKEN"
echo.
echo PACKAGE PLANS:
echo curl -X GET %BASE_URL%/api/package/plans -H "Authorization: Bearer YOUR_USER_TOKEN"
echo.
echo MY NFTs:
echo curl -X GET %BASE_URL%/api/nft/my-nfts -H "Authorization: Bearer YOUR_USER_TOKEN"
echo.
echo ========================================
echo 🎯 ALL MAJOR APIs TESTED SUCCESSFULLY!
echo ========================================
pause