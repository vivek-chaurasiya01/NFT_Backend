#!/bin/bash

# MLM Payment Logic Test Script
# Tests all APIs and verifies the payment rules are working correctly

BASE_URL="http://localhost:5000"
echo "🚀 Starting MLM Payment Logic Tests"
echo "Base URL: $BASE_URL"
echo "=================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to make API calls and show results
test_api() {
    local method=$1
    local endpoint=$2
    local data=$3
    local headers=$4
    local description=$5
    
    echo -e "\n${BLUE}🧪 Testing: $description${NC}"
    echo "Endpoint: $method $endpoint"
    
    if [ "$method" = "GET" ]; then
        response=$(curl -s -w "\\n%{http_code}" -X GET "$BASE_URL$endpoint" $headers)
    else
        response=$(curl -s -w "\\n%{http_code}" -X $method "$BASE_URL$endpoint" \
            -H "Content-Type: application/json" \
            $headers \
            -d "$data")
    fi
    
    # Extract HTTP status code (last line)
    http_code=$(echo "$response" | tail -n1)
    # Extract response body (all but last line)
    body=$(echo "$response" | head -n -1)
    
    if [ "$http_code" -eq 200 ] || [ "$http_code" -eq 201 ]; then
        echo -e "${GREEN}✅ SUCCESS ($http_code)${NC}"
        echo "$body" | jq '.' 2>/dev/null || echo "$body"
    else
        echo -e "${RED}❌ FAILED ($http_code)${NC}"
        echo "$body"
    fi
}

# Test 1: Server Health Check
test_api "GET" "/test" "" "" "Server Health Check"

# Test 2: Register Parent Chain (Create 5 parents in chain)
echo -e "\n${YELLOW}📋 Creating Parent Chain for MLM Testing${NC}"

# Parent 1 (Root)
test_api "POST" "/api/SuperAdmin/register" '{
    "name": "Parent 1",
    "email": "parent1@test.com",
    "mobile": "1111111111",
    "cryptoWalletAddress": "0x1111111111111111111111111111111111111111",
    "password": "test123"
}' "" "Register Parent 1 (Root)"

# Parent 2 (Child of Parent 1)
test_api "POST" "/api/SuperAdmin/register" '{
    "name": "Parent 2", 
    "email": "parent2@test.com",
    "mobile": "2222222222",
    "referralCode": "ADM123456", 
    "cryptoWalletAddress": "0x2222222222222222222222222222222222222222",
    "password": "test123"
}' "" "Register Parent 2 (Child of Parent 1)"

# Parent 3 (Child of Parent 2)
test_api "POST" "/api/SuperAdmin/register" '{
    "name": "Parent 3",
    "email": "parent3@test.com", 
    "mobile": "3333333333",
    "referralCode": "ADM234567",
    "cryptoWalletAddress": "0x3333333333333333333333333333333333333333",
    "password": "test123"
}' "" "Register Parent 3 (Child of Parent 2)"

# Test 3: Login as Super Admin to get token
echo -e "\n${YELLOW}🔐 Getting Authentication Token${NC}"
login_response=$(curl -s -X POST "$BASE_URL/api/SuperAdmin/login" \
    -H "Content-Type: application/json" \
    -d '{
        "email": "parent1@test.com",
        "password": "test123"
    }')

# Extract token from login response
token=$(echo "$login_response" | jq -r '.token' 2>/dev/null)
if [ "$token" != "null" ] && [ "$token" != "" ]; then
    echo -e "${GREEN}✅ Login successful, token obtained${NC}"
    auth_header="-H \"Authorization: Bearer $token\""
else
    echo -e "${RED}❌ Login failed, using no auth${NC}"
    auth_header=""
fi

# Test 4: Register New User with 3 Parents (Should pay $3 to parents, $7 to Super User)
echo -e "\n${YELLOW}💰 Testing MLM Payment Logic - 3 Parents Case${NC}"
test_api "POST" "/api/SuperAdmin/register" '{
    "name": "Test User 3 Parents",
    "email": "user3parents@test.com",
    "mobile": "9999999999",
    "referralCode": "ADM345678",
    "cryptoWalletAddress": "0x9999999999999999999999999999999999999999",
    "password": "test123"
}' "" "Register User with 3 Parents Chain"

# Test 5: Check Company Balance
if [ "$token" != "null" ] && [ "$token" != "" ]; then
    test_api "GET" "/api/SuperAdmin/company-balance" "" "-H \"Authorization: Bearer $token\"" "Get Company Balance"
fi

# Test 6: Check Company Transactions
if [ "$token" != "null" ] && [ "$token" != "" ]; then
    test_api "GET" "/api/SuperAdmin/company-transactions" "" "-H \"Authorization: Bearer $token\"" "Get Company Transactions"
fi

# Test 7: Check Admin Balance (Individual admin wallet)
if [ "$token" != "null" ] && [ "$token" != "" ]; then
    test_api "GET" "/api/SuperAdmin/admin-balance" "" "-H \"Authorization: Bearer $token\"" "Get Admin Balance"
fi

# Test 8: Get All Transactions
if [ "$token" != "null" ] && [ "$token" != "" ]; then
    test_api "GET" "/api/SuperAdmin/all-transactions?page=1&limit=20" "" "-H \"Authorization: Bearer $token\"" "Get All Transactions"
fi

# Test 9: Get Transaction Stats
if [ "$token" != "null" ] && [ "$token" != "" ]; then
    test_api "GET" "/api/SuperAdmin/transaction-stats" "" "-H \"Authorization: Bearer $token\"" "Get Transaction Statistics"
fi

# Test 10: Register User with No Parent (All $10 should go to Super User)
echo -e "\n${YELLOW}💰 Testing MLM Payment Logic - No Parent Case${NC}"
test_api "POST" "/api/SuperAdmin/register" '{
    "name": "Test User No Parent",
    "email": "usernoparent@test.com",
    "mobile": "8888888888",
    "cryptoWalletAddress": "0x8888888888888888888888888888888888888888",
    "password": "test123"
}' "" "Register User with No Parent"

# Test 11: Final Balance Check
echo -e "\n${YELLOW}📊 Final Balance Verification${NC}"
if [ "$token" != "null" ] && [ "$token" != "" ]; then
    test_api "GET" "/api/SuperAdmin/company-balance" "" "-H \"Authorization: Bearer $token\"" "Final Company Balance Check"
fi

echo -e "\n${GREEN}🎉 All API tests completed!${NC}"
echo -e "\n${BLUE}📋 Expected Results Summary:${NC}"
echo "1. ✅ Registration Amount = \$10 (FIXED)"
echo "2. ✅ Super User Wallet = FIXED CENTRAL WALLET"
echo "3. ✅ Maximum 10 parents get payout"
echo "4. ✅ Each valid parent = \$1"
echo "5. ✅ 11th parent and beyond = \$0 (NO PAYOUT)"
echo "6. ✅ New user wallet = \$0 (ALWAYS)"
echo "7. ✅ Parent payout comes from Super User Wallet"
echo -e "\n${YELLOW}💡 Check the API responses above to verify these rules are working correctly!${NC}"