@echo off
echo ========================================
echo Testing All Backend APIs
echo ========================================

set BASE_URL=http://localhost:5000

echo.
echo 1. Testing Server Health
curl -X GET %BASE_URL%/test

echo.
echo.
echo 2. Testing User Registration
curl -X POST %BASE_URL%/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Test User\",\"email\":\"test@example.com\",\"mobile\":\"1234567890\",\"password\":\"password123\",\"walletAddress\":\"0x1234567890123456789012345678901234567890\",\"planType\":\"basic\"}"

echo.
echo.
echo 3. Testing User Login
curl -X POST %BASE_URL%/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"test@example.com\",\"password\":\"password123\"}"

echo.
echo.
echo 4. Testing Get All Users (Public)
curl -X GET %BASE_URL%/api/auth/Getuser

echo.
echo.
echo 5. Testing Super Admin Registration
curl -X POST %BASE_URL%/api/SuperAdmin/register ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Super Admin\",\"email\":\"admin@test.com\",\"mobile\":\"9876543210\",\"cryptoWalletAddress\":\"0x742d35Cc6634C0532925a3b8D4C9db96590c6C87\",\"password\":\"admin123\"}"

echo.
echo.
echo 6. Testing Super Admin Login
curl -X POST %BASE_URL%/api/SuperAdmin/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"admin@test.com\",\"password\":\"admin123\"}"

echo.
echo.
echo 7. Testing Company Transactions (No Auth)
curl -X GET %BASE_URL%/api/SuperAdmin/company-transactions

echo.
echo.
echo 8. Testing MLM Summary (No Auth)
curl -X GET %BASE_URL%/api/SuperAdmin/mlm-summary

echo.
echo.
echo 9. Testing Complete MLM Tree (No Auth)
curl -X GET %BASE_URL%/api/SuperAdmin/complete-mlm-tree

echo.
echo.
echo 10. Testing Contact Creation
curl -X POST %BASE_URL%/api/contacts ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Contact Test\",\"email\":\"contact@test.com\",\"phone\":\"1234567890\",\"description\":\"Test contact message\"}"

echo.
echo.
echo 11. Testing Get All Contacts
curl -X GET %BASE_URL%/api/contacts

echo.
echo.
echo ========================================
echo Basic API Testing Complete
echo ========================================
pause