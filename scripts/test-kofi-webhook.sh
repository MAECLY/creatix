#!/bin/bash

# Ko-fi Webhook Test Script
# Usage: ./scripts/test-kofi-webhook.sh [tier] [--local] [--sub]
#
# Tiers:
#   supporter - $3 donation (30 days)
#   pro       - $10 donation (30 days)
#   vip       - $25 donation (90 days)
#
# Options:
#   --local   Send to localhost:3000 instead of production
#   --sub     Simulate a subscription payment

# Load environment variables from .env.local if it exists
if [ -f ".env.local" ]; then
  export $(grep -v '^#' .env.local | grep KOFI_VERIFICATION_TOKEN | xargs)
fi

# Configuration
TEST_EMAIL="migueltuxd@gmail.com"
TEST_NAME="Test User"
TEST_USER_ID="aea5e18d-20b4-4abc-bcf9-ea2b9c377e00"

PRODUCTION_URL="https://youtube-analytics-profiles.vercel.app/api/webhooks/kofi"
LOCAL_URL="http://localhost:3000/api/webhooks/kofi"

# Default values
TIER="supporter"
USE_LOCAL=false
IS_SUBSCRIPTION=false

# Parse arguments
for arg in "$@"; do
  case $arg in
    supporter|pro|vip)
      TIER=$arg
      ;;
    --local)
      USE_LOCAL=true
      ;;
    --sub)
      IS_SUBSCRIPTION=true
      ;;
  esac
done

# Set amount based on tier
case $TIER in
  supporter)
    AMOUNT="3.00"
    TIER_NAME="Supporter"
    ;;
  pro)
    AMOUNT="10.00"
    TIER_NAME="Pro"
    ;;
  vip)
    AMOUNT="25.00"
    TIER_NAME="VIP"
    ;;
esac

# Set URL
if [ "$USE_LOCAL" = true ]; then
  URL=$LOCAL_URL
  TARGET="Local"
else
  URL=$PRODUCTION_URL
  TARGET="Production"
fi

# Set type
if [ "$IS_SUBSCRIPTION" = true ]; then
  TYPE="Subscription"
  IS_SUB="true"
  IS_FIRST_SUB="true"
  SUB_TIER_NAME="$TIER_NAME"
else
  TYPE="Donation"
  IS_SUB="false"
  IS_FIRST_SUB="false"
  SUB_TIER_NAME="null"
fi

# Generate UUIDs
MESSAGE_ID=$(uuidgen | tr '[:upper:]' '[:lower:]')
TRANSACTION_ID=$(uuidgen | tr '[:upper:]' '[:lower:]')
TIMESTAMP=$(date -u +"%Y-%m-%dT%H:%M:%SZ")

# Get verification token from environment or use placeholder
VERIFICATION_TOKEN="${KOFI_VERIFICATION_TOKEN:-test-token-replace-me}"

echo "═══════════════════════════════════════════════════════════"
echo "🧪 Ko-fi Webhook Test"
echo "═══════════════════════════════════════════════════════════"
echo "👤 User: $TEST_EMAIL"
echo "💰 Amount: \$$AMOUNT"
echo "🏆 Tier: $TIER_NAME"
echo "📝 Type: $TYPE"
echo "🌐 Target: $TARGET"
echo "═══════════════════════════════════════════════════════════"

# Create JSON payload
if [ "$IS_SUBSCRIPTION" = true ]; then
  JSON_PAYLOAD=$(cat <<EOF
{
  "verification_token": "$VERIFICATION_TOKEN",
  "message_id": "$MESSAGE_ID",
  "timestamp": "$TIMESTAMP",
  "type": "$TYPE",
  "is_public": true,
  "from_name": "$TEST_NAME",
  "message": "Test $TYPE for \$$AMOUNT",
  "amount": "$AMOUNT",
  "url": "https://ko-fi.com/Home/CoffeeShop?txid=$TRANSACTION_ID",
  "email": "$TEST_EMAIL",
  "currency": "USD",
  "is_subscription_payment": $IS_SUB,
  "is_first_subscription_payment": $IS_FIRST_SUB,
  "kofi_transaction_id": "$TRANSACTION_ID",
  "shop_items": null,
  "tier_name": "$SUB_TIER_NAME",
  "shipping": null,
  "discord_username": null,
  "discord_userid": null
}
EOF
)
else
  JSON_PAYLOAD=$(cat <<EOF
{
  "verification_token": "$VERIFICATION_TOKEN",
  "message_id": "$MESSAGE_ID",
  "timestamp": "$TIMESTAMP",
  "type": "$TYPE",
  "is_public": true,
  "from_name": "$TEST_NAME",
  "message": "Test $TYPE for \$$AMOUNT",
  "amount": "$AMOUNT",
  "url": "https://ko-fi.com/Home/CoffeeShop?txid=$TRANSACTION_ID",
  "email": "$TEST_EMAIL",
  "currency": "USD",
  "is_subscription_payment": $IS_SUB,
  "is_first_subscription_payment": $IS_FIRST_SUB,
  "kofi_transaction_id": "$TRANSACTION_ID",
  "shop_items": null,
  "tier_name": null,
  "shipping": null,
  "discord_username": null,
  "discord_userid": null
}
EOF
)
fi

echo ""
echo "📦 Payload:"
echo "$JSON_PAYLOAD" | python3 -m json.tool 2>/dev/null || echo "$JSON_PAYLOAD"
echo ""

# URL encode the JSON payload
ENCODED_PAYLOAD=$(python3 -c "import urllib.parse; print(urllib.parse.quote('''$JSON_PAYLOAD'''))")

# Send request
echo "📤 Sending webhook to: $URL"
echo ""

RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$URL" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "data=$ENCODED_PAYLOAD")

# Extract status code and body
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | sed '$d')

echo "📥 Response status: $HTTP_CODE"
echo "📥 Response body:"
echo "$BODY" | python3 -m json.tool 2>/dev/null || echo "$BODY"

echo ""
echo "═══════════════════════════════════════════════════════════"
if [ "$HTTP_CODE" = "200" ]; then
  echo "✅ Webhook sent successfully!"
  echo ""
  echo "🔍 Check the user_premium table for user: $TEST_USER_ID"
else
  echo "❌ Webhook failed with status: $HTTP_CODE"
fi
echo "═══════════════════════════════════════════════════════════"
