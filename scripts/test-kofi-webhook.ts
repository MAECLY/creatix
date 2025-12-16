#!/usr/bin/env npx ts-node

/**
 * Ko-fi Webhook Test Script
 *
 * Tests the Ko-fi webhook endpoint with different tier amounts.
 *
 * Usage:
 *   npx ts-node scripts/test-kofi-webhook.ts [tier] [--local]
 *
 * Tiers:
 *   supporter - $3 donation (30 days)
 *   pro       - $10 donation (30 days)
 *   vip       - $25 donation (90 days)
 *   custom    - Custom amount (will prompt)
 *
 * Options:
 *   --local   Send to localhost:3000 instead of production
 *   --sub     Simulate a subscription payment
 *
 * Examples:
 *   npx ts-node scripts/test-kofi-webhook.ts supporter --local
 *   npx ts-node scripts/test-kofi-webhook.ts pro
 *   npx ts-node scripts/test-kofi-webhook.ts vip --sub
 */

// Configuration
const CONFIG = {
  // Test user details
  testUser: {
    id: 'aea5e18d-20b4-4abc-bcf9-ea2b9c377e00',
    email: 'migueltuxd@gmail.com',
    name: 'Test User',
  },

  // Webhook URLs
  urls: {
    production: 'https://youtube-analytics-profiles.vercel.app/api/webhooks/kofi',
    local: 'http://localhost:3000/api/webhooks/kofi',
  },

  // Tier amounts (USD)
  tiers: {
    supporter: 3,
    pro: 10,
    vip: 25,
  } as Record<string, number>,
};

// Generate UUID v4
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// Create Ko-fi webhook payload
function createPayload(
  amount: number,
  options: {
    isSubscription?: boolean;
    isFirstSubscription?: boolean;
    tierName?: string;
  } = {}
) {
  const { isSubscription = false, isFirstSubscription = false, tierName = undefined } = options;

  return {
    verification_token: process.env.KOFI_VERIFICATION_TOKEN || 'test-token',
    message_id: generateUUID(),
    timestamp: new Date().toISOString(),
    type: isSubscription ? 'Subscription' : 'Donation',
    is_public: true,
    from_name: CONFIG.testUser.name,
    message: `Test ${isSubscription ? 'subscription' : 'donation'} for $${amount}`,
    amount: amount.toFixed(2),
    url: `https://ko-fi.com/Home/CoffeeShop?txid=${generateUUID()}`,
    email: CONFIG.testUser.email,
    currency: 'USD',
    is_subscription_payment: isSubscription,
    is_first_subscription_payment: isFirstSubscription,
    kofi_transaction_id: generateUUID(),
    shop_items: null,
    tier_name: tierName,
    shipping: null,
    discord_username: null,
    discord_userid: null,
  };
}

// Send webhook request
async function sendWebhook(
  url: string,
  payload: ReturnType<typeof createPayload>
): Promise<{ success: boolean; response?: unknown; error?: string }> {
  try {
    // Ko-fi sends data as form-urlencoded with a 'data' field containing JSON
    const formData = new URLSearchParams();
    formData.append('data', JSON.stringify(payload));

    console.log('\n📤 Sending webhook to:', url);
    console.log('📦 Payload:', JSON.stringify(payload, null, 2));

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    });

    const data = await response.json();

    console.log('\n📥 Response status:', response.status);
    console.log('📥 Response body:', JSON.stringify(data, null, 2));

    return {
      success: response.ok,
      response: data,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('\n❌ Error:', errorMessage);
    return {
      success: false,
      error: errorMessage,
    };
  }
}

// Main function
async function main() {
  const args = process.argv.slice(2);
  const tier = args.find((arg) => !arg.startsWith('--')) || 'supporter';
  const useLocal = args.includes('--local');
  const isSubscription = args.includes('--sub');

  // Get amount based on tier
  let amount: number;
  if (tier === 'custom') {
    const readline = await import('readline');
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    const answer = await new Promise<string>((resolve) => {
      rl.question('Enter custom amount (USD): ', resolve);
    });
    rl.close();
    amount = parseFloat(answer);

    if (isNaN(amount) || amount <= 0) {
      console.error('❌ Invalid amount');
      process.exit(1);
    }
  } else {
    amount = CONFIG.tiers[tier];
    if (!amount) {
      console.error(`❌ Unknown tier: ${tier}`);
      console.log('Available tiers: supporter, pro, vip, custom');
      process.exit(1);
    }
  }

  // Determine tier name for display
  let tierName: string;
  if (amount >= 25) tierName = 'VIP';
  else if (amount >= 10) tierName = 'Pro';
  else if (amount >= 3) tierName = 'Supporter';
  else tierName = 'Free';

  const url = useLocal ? CONFIG.urls.local : CONFIG.urls.production;

  console.log('═'.repeat(60));
  console.log('🧪 Ko-fi Webhook Test');
  console.log('═'.repeat(60));
  console.log(`👤 User: ${CONFIG.testUser.email}`);
  console.log(`💰 Amount: $${amount.toFixed(2)}`);
  console.log(`🏆 Tier: ${tierName}`);
  console.log(`📝 Type: ${isSubscription ? 'Subscription' : 'One-time Donation'}`);
  console.log(`🌐 Target: ${useLocal ? 'Local' : 'Production'}`);
  console.log('═'.repeat(60));

  // Create and send payload
  const payload = createPayload(amount, {
    isSubscription,
    isFirstSubscription: isSubscription,
    tierName: isSubscription ? tierName : undefined,
  });

  const result = await sendWebhook(url, payload);

  console.log('\n' + '═'.repeat(60));
  if (result.success) {
    console.log('✅ Webhook sent successfully!');
    console.log(`\n🔍 Check the user_premium table for user: ${CONFIG.testUser.id}`);
  } else {
    console.log('❌ Webhook failed');
    if (result.error) {
      console.log(`Error: ${result.error}`);
    }
  }
  console.log('═'.repeat(60));
}

// Run
main().catch(console.error);
