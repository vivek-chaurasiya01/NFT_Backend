@echo off
echo Starting MLM Registration Chain Test...
echo.

echo Step 1: Admin Registration
curl -X POST http://localhost:5000/api/auth/register ^
-H "Content-Type: application/json" ^
-d "{\"name\":\"Admin User\",\"email\":\"admin@test.com\",\"mobile\":\"1234567890\",\"password\":\"123456\",\"walletAddress\":\"0x742d35Cc6634C0532925a3b8D4C9db96590c6C87\"}"
echo.
echo Admin registered. Copy referralCode from response above.
pause

echo Step 2: User 1 Registration (Admin referral)
set /p ADMIN_CODE=Enter Admin referral code: 
curl -X POST http://localhost:5000/api/auth/register ^
-H "Content-Type: application/json" ^
-d "{\"name\":\"User 1\",\"email\":\"user1@test.com\",\"mobile\":\"1234567891\",\"password\":\"123456\",\"walletAddress\":\"0x742d35Cc6634C0532925a3b8D4C9db96590c6C88\",\"referralCode\":\"%ADMIN_CODE%\"}"
echo.
echo User 1 registered. Copy referralCode from response above.
pause

echo Step 3: User 2 Registration (User 1 referral)
set /p USER1_CODE=Enter User 1 referral code: 
curl -X POST http://localhost:5000/api/auth/register ^
-H "Content-Type: application/json" ^
-d "{\"name\":\"User 2\",\"email\":\"user2@test.com\",\"mobile\":\"1234567892\",\"password\":\"123456\",\"walletAddress\":\"0x742d35Cc6634C0532925a3b8D4C9db96590c6C89\",\"referralCode\":\"%USER1_CODE%\"}"
echo.
echo User 2 registered. Copy referralCode from response above.
pause

echo Step 4: User 3 Registration (User 2 referral)
set /p USER2_CODE=Enter User 2 referral code: 
curl -X POST http://localhost:5000/api/auth/register ^
-H "Content-Type: application/json" ^
-d "{\"name\":\"User 3\",\"email\":\"user3@test.com\",\"mobile\":\"1234567893\",\"password\":\"123456\",\"walletAddress\":\"0x742d35Cc6634C0532925a3b8D4C9db96590c6C90\",\"referralCode\":\"%USER2_CODE%\"}"
echo.
echo User 3 registered. Copy referralCode from response above.
pause

echo Step 5: User 4 Registration (User 3 referral)
set /p USER3_CODE=Enter User 3 referral code: 
curl -X POST http://localhost:5000/api/auth/register ^
-H "Content-Type: application/json" ^
-d "{\"name\":\"User 4\",\"email\":\"user4@test.com\",\"mobile\":\"1234567894\",\"password\":\"123456\",\"walletAddress\":\"0x742d35Cc6634C0532925a3b8D4C9db96590c6C91\",\"referralCode\":\"%USER3_CODE%\"}"
echo.
echo User 4 registered. Copy referralCode from response above.
pause

echo Step 6: User 5 Registration (User 4 referral)
set /p USER4_CODE=Enter User 4 referral code: 
curl -X POST http://localhost:5000/api/auth/register ^
-H "Content-Type: application/json" ^
-d "{\"name\":\"User 5\",\"email\":\"user5@test.com\",\"mobile\":\"1234567895\",\"password\":\"123456\",\"walletAddress\":\"0x742d35Cc6634C0532925a3b8D4C9db96590c6C92\",\"referralCode\":\"%USER4_CODE%\"}"
echo.
echo User 5 registered. Copy referralCode from response above.
pause

echo Step 7: User 6 Registration (User 5 referral)
set /p USER5_CODE=Enter User 5 referral code: 
curl -X POST http://localhost:5000/api/auth/register ^
-H "Content-Type: application/json" ^
-d "{\"name\":\"User 6\",\"email\":\"user6@test.com\",\"mobile\":\"1234567896\",\"password\":\"123456\",\"walletAddress\":\"0x742d35Cc6634C0532925a3b8D4C9db96590c6C93\",\"referralCode\":\"%USER5_CODE%\"}"
echo.
echo User 6 registered. Copy referralCode from response above.
pause

echo Step 8: User 7 Registration (User 6 referral)
set /p USER6_CODE=Enter User 6 referral code: 
curl -X POST http://localhost:5000/api/auth/register ^
-H "Content-Type: application/json" ^
-d "{\"name\":\"User 7\",\"email\":\"user7@test.com\",\"mobile\":\"1234567897\",\"password\":\"123456\",\"walletAddress\":\"0x742d35Cc6634C0532925a3b8D4C9db96590c6C94\",\"referralCode\":\"%USER6_CODE%\"}"
echo.
echo User 7 registered. Copy referralCode from response above.
pause

echo Step 9: User 8 Registration (User 7 referral)
set /p USER7_CODE=Enter User 7 referral code: 
curl -X POST http://localhost:5000/api/auth/register ^
-H "Content-Type: application/json" ^
-d "{\"name\":\"User 8\",\"email\":\"user8@test.com\",\"mobile\":\"1234567898\",\"password\":\"123456\",\"walletAddress\":\"0x742d35Cc6634C0532925a3b8D4C9db96590c6C95\",\"referralCode\":\"%USER7_CODE%\"}"
echo.
echo User 8 registered. Copy referralCode from response above.
pause

echo Step 10: User 9 Registration (User 8 referral)
set /p USER8_CODE=Enter User 8 referral code: 
curl -X POST http://localhost:5000/api/auth/register ^
-H "Content-Type: application/json" ^
-d "{\"name\":\"User 9\",\"email\":\"user9@test.com\",\"mobile\":\"1234567899\",\"password\":\"123456\",\"walletAddress\":\"0x742d35Cc6634C0532925a3b8D4C9db96590c6C96\",\"referralCode\":\"%USER8_CODE%\"}"
echo.
echo User 9 registered. Copy referralCode from response above.
pause

echo Step 11: User 10 Registration (User 9 referral)
set /p USER9_CODE=Enter User 9 referral code: 
curl -X POST http://localhost:5000/api/auth/register ^
-H "Content-Type: application/json" ^
-d "{\"name\":\"User 10\",\"email\":\"user10@test.com\",\"mobile\":\"1234567800\",\"password\":\"123456\",\"walletAddress\":\"0x742d35Cc6634C0532925a3b8D4C9db96590c6C97\",\"referralCode\":\"%USER9_CODE%\"}"
echo.
echo User 10 registered - MLM Chain Complete!
echo.

echo Testing Balance Check for Admin:
curl -X POST http://localhost:5000/api/auth/login ^
-H "Content-Type: application/json" ^
-d "{\"email\":\"admin@test.com\",\"password\":\"123456\"}"
echo.

echo MLM Registration Chain Test Complete!
pause