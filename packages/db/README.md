# @smartmoney/db

Database package for Smart Money Assistant - Mongoose models, MongoDB connection, and Redis utilities.

## Features

- ✅ **Mongoose Models** - Fully typed Transaction, Insight, and UserProfile models
- ✅ **MongoDB Connection** - Singleton connection with retry logic and exponential backoff
- ✅ **Redis Client** - Typed Redis helpers with JSON serialization
- ✅ **Deduplication** - SMS hash-based transaction deduplication
- ✅ **TTL Indexes** - Automatic insight expiration after 90 days
- ✅ **Virtual Properties** - Formatted amount display
- ✅ **Static Methods** - Duplicate detection and hash generation

## Installation

```bash
npm install @smartmoney/db
```

## Usage

### MongoDB Connection

```typescript
import { connectDB, disconnectDB, getConnectionStatus } from '@smartmoney/db';

// Connect to MongoDB
await connectDB({
  uri: process.env.DATABASE_URL,
  maxRetries: 5,
  retryDelay: 1000,
});

// Check connection status
const status = getConnectionStatus();
console.log(status); // { isConnected: true, readyState: 1, readyStateName: 'connected' }

// Disconnect
await disconnectDB();
```

### Redis Connection

```typescript
import { connectRedis, redis } from '@smartmoney/db';

// Connect to Redis
connectRedis({
  url: process.env.REDIS_URL,
});

// Use typed helpers
await redis.set('key', { data: 'value' }, 3600); // TTL: 1 hour
const value = await redis.get<{ data: string }>('key');
await redis.del('key');
```

### Transaction Model

```typescript
import { Transaction } from '@smartmoney/db';

// Create transaction
const transaction = await Transaction.create({
  userId: 'user_123',
  amount: 50000, // ₹500.00 in paise
  category: 'food',
  subcategory: 'dining',
  merchantName: 'Swiggy',
  description: 'Lunch order',
  date: new Date(),
  source: 'SMS',
  smsId: 'sms_456',
  smsHash: Transaction.generateSmsHash('HDFCBK', 'Rs 500 debited...', new Date()),
  categoryConfidence: 0.95,
});

// Get formatted amount
console.log(transaction.amountFormatted); // "₹500.00"

// Find duplicates
const duplicate = await Transaction.findDuplicates(
  'user_123',
  50000,
  new Date(),
  'HDFCBK',
  'Rs 500 debited...'
);

// Query with lean()
const transactions = await Transaction.find({ userId: 'user_123' })
  .sort({ date: -1 })
  .limit(20)
  .lean();
```

### Insight Model

```typescript
import { Insight } from '@smartmoney/db';

// Create insight
const insight = await Insight.create({
  userId: 'user_123',
  type: 'SAVINGS_OPPORTUNITY',
  title: '₹1,500 savings opportunity',
  body: 'You ordered food 18 times this month...',
  savingsAmount: 150000, // ₹1,500 in paise
  category: 'food',
  period: 'MONTHLY',
  dismissed: false,
});

// Insights automatically expire after 90 days (TTL index)
```

### UserProfile Model

```typescript
import { UserProfile } from '@smartmoney/db';

// Create user profile
const profile = await UserProfile.create({
  userId: 'user_123',
  clerkId: 'clerk_123',
  phoneNumber: '+919876543210',
  monthlyBudget: 2500000, // ₹25,000 in paise
  categoryBudgets: [
    { category: 'food', amount: 800000 }, // ₹8,000
    { category: 'transport', amount: 300000 }, // ₹3,000
  ],
  currency: 'INR',
  fcmToken: 'firebase_token',
  notificationsEnabled: true,
  insightFrequency: 'WEEKLY',
  onboardingCompleted: true,
  smsPermissionGranted: true,
});

// Find by Clerk ID
const user = await UserProfile.findOne({ clerkId: 'clerk_123' }).lean();
```

## Models

### Transaction

**Fields:**
- `userId` - User ID (indexed)
- `amount` - Amount in paise (integer)
- `category` - Transaction category (indexed)
- `subcategory` - Optional subcategory
- `merchantName` - Merchant name
- `description` - Optional description
- `date` - Transaction date (indexed)
- `source` - 'SMS' | 'MANUAL' | 'BANK_SYNC'
- `smsId` - Optional SMS ID
- `smsHash` - SHA256 hash for deduplication (unique, sparse)
- `categoryConfidence` - 0.0 to 1.0
- `parsedAt` - Parse timestamp (indexed)

**Indexes:**
- `{ userId: 1, parsedAt: -1 }` - List user transactions
- `{ userId: 1, category: 1 }` - Category filtering
- `{ smsHash: 1 }` - Deduplication (unique, sparse)
- `{ userId: 1, date: -1 }` - Date range queries

**Static Methods:**
- `generateSmsHash(sender, body, timestamp)` - Generate deduplication hash
- `findDuplicates(userId, amount, timestamp, sender?, body?)` - Find duplicate transactions

**Virtuals:**
- `amountFormatted` - Formatted INR string (e.g., "₹500.00")

### Insight

**Fields:**
- `userId` - User ID (indexed)
- `type` - Insight type enum
- `title` - Insight title
- `body` - Insight body text
- `savingsAmount` - Optional savings amount in paise
- `category` - Optional category
- `period` - 'WEEKLY' | 'MONTHLY'
- `dismissed` - Dismissal status (indexed)
- `generatedAt` - Generation timestamp (indexed, TTL)

**Indexes:**
- `{ userId: 1, period: 1, generatedAt: -1 }` - List by period
- `{ userId: 1, dismissed: 1, generatedAt: -1 }` - Filter dismissed
- `{ generatedAt: 1 }` - TTL index (90 days)

**TTL:** Insights automatically expire after 90 days.

### UserProfile

**Fields:**
- `userId` - User ID (unique, indexed)
- `clerkId` - Clerk user ID (unique, indexed)
- `phoneNumber` - Phone number (unique, indexed)
- `monthlyBudget` - Monthly budget in paise (nullable)
- `categoryBudgets` - Array of category budgets
- `currency` - Currency code (default: 'INR')
- `fcmToken` - Firebase Cloud Messaging token (nullable, indexed)
- `notificationsEnabled` - Notification preference (default: true)
- `insightFrequency` - 'DAILY' | 'WEEKLY' | 'MONTHLY' (default: 'WEEKLY')
- `onboardingCompleted` - Onboarding status (default: false)
- `smsPermissionGranted` - SMS permission status (default: false)

**Indexes:**
- `{ clerkId: 1 }` - Unique Clerk ID
- `{ phoneNumber: 1 }` - Unique phone number
- `{ userId: 1 }` - Unique user ID
- `{ fcmToken: 1 }` - FCM token lookup (sparse)

## Redis Helpers

```typescript
import { redis } from '@smartmoney/db';

// Get/Set with JSON serialization
await redis.set('key', { data: 'value' }, 3600);
const value = await redis.get<{ data: string }>('key');

// Delete
await redis.del('key');

// Exists
const exists = await redis.exists('key');

// Expire
await redis.expire('key', 3600);

// TTL
const ttl = await redis.ttl('key');

// Increment/Decrement
await redis.incr('counter');
await redis.decr('counter');

// Multiple keys
await redis.mset({ key1: 'value1', key2: 'value2' });
const values = await redis.mget<string>(['key1', 'key2']);

// Pattern matching
const keys = await redis.keys('user:*');

// Flush all (use with caution!)
await redis.flushall();
```

## Currency Handling

All amounts are stored as **integer paise** (1 INR = 100 paise).

```typescript
// Store
const amountInPaise = 50000; // ₹500.00
await Transaction.create({ amount: amountInPaise, ... });

// Display
const transaction = await Transaction.findById(id);
console.log(transaction.amountFormatted); // "₹500.00"

// Manual conversion
const rupees = amountInPaise / 100; // 500.00
const formatted = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
}).format(rupees);
```

## SMS Deduplication

Transactions from SMS are deduplicated using SHA256 hash:

```typescript
// Generate hash
const hash = Transaction.generateSmsHash(
  'HDFCBK',
  'Rs 500.00 debited from A/c XX1234',
  new Date()
);

// Check for duplicates before creating
const duplicate = await Transaction.findDuplicates(
  userId,
  50000,
  new Date(),
  'HDFCBK',
  'Rs 500.00 debited from A/c XX1234'
);

if (duplicate) {
  console.log('Duplicate transaction found');
} else {
  await Transaction.create({ smsHash: hash, ... });
}
```

## Connection Retry Logic

MongoDB connection implements exponential backoff:

- Attempt 1: 1 second delay
- Attempt 2: 2 seconds delay
- Attempt 3: 4 seconds delay
- Attempt 4: 8 seconds delay
- Attempt 5: 16 seconds delay

After 5 failed attempts, connection throws error.

## Best Practices

1. **Always use `.lean()`** for read operations:
   ```typescript
   const transactions = await Transaction.find({ userId }).lean();
   ```

2. **Use `.select()` to limit fields**:
   ```typescript
   const transactions = await Transaction.find({ userId })
     .select('amount category date')
     .lean();
   ```

3. **Check for duplicates before creating SMS transactions**:
   ```typescript
   const duplicate = await Transaction.findDuplicates(...);
   if (!duplicate) {
     await Transaction.create(...);
   }
   ```

4. **Use typed Redis helpers**:
   ```typescript
   const value = await redis.get<MyType>('key');
   ```

5. **Handle connection errors gracefully**:
   ```typescript
   try {
     await connectDB({ uri: process.env.DATABASE_URL });
   } catch (error) {
     console.error('Failed to connect to MongoDB:', error);
     process.exit(1);
   }
   ```

## Testing

```typescript
import { connectDB, disconnectDB, Transaction } from '@smartmoney/db';

beforeAll(async () => {
  await connectDB({ uri: 'mongodb://localhost:27017/test' });
});

afterAll(async () => {
  await disconnectDB();
});

test('should create transaction', async () => {
  const transaction = await Transaction.create({
    userId: 'test_user',
    amount: 50000,
    category: 'food',
    merchantName: 'Test Merchant',
    date: new Date(),
    source: 'MANUAL',
  });

  expect(transaction.amount).toBe(50000);
  expect(transaction.amountFormatted).toBe('₹500.00');
});
```

## License

Proprietary - Smart Money Assistant Team

---

**Last Updated:** May 2, 2026
