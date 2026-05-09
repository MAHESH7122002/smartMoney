# tRPC API Documentation

Complete tRPC v11 router for Smart Money Assistant.

## Architecture

```
src/trpc/
├── init.ts                      # tRPC initialization & procedures
├── context.ts                   # Context creation (Clerk JWT verification)
├── router.ts                    # Main app router (merges all routers)
└── routers/
    ├── transactions.router.ts   # Transaction CRUD & bulk operations
    ├── insights.router.ts       # AI insights generation & retrieval
    ├── profile.router.ts        # User profile & budget management
    └── sms.router.ts            # SMS parsing for transaction extraction
```

## Authentication

All procedures (except `health`) are **protected procedures** requiring Clerk JWT authentication.

### Authorization Header
```
Authorization: Bearer <clerk_jwt_token>
```

The JWT is verified using `@clerk/backend` and the `userId` is extracted and added to the tRPC context.

## Routers

### 1. Transactions Router (`transactions`)

#### `transactions.list`
List transactions with pagination and filters.

**Input:**
```typescript
{
  cursor?: string;           // Pagination cursor (transaction ID)
  limit?: number;            // Items per page (1-100, default: 20)
  filters?: {
    category?: string;       // Filter by category
    dateRange?: {
      start: Date;
      end: Date;
    };
    search?: string;         // Search merchant name or description
  };
}
```

**Output:**
```typescript
{
  items: Transaction[];
  nextCursor: string | null;
  total: number;
}
```

**Example:**
```typescript
const { data } = trpc.transactions.list.useQuery({
  limit: 20,
  filters: {
    category: 'food',
    dateRange: {
      start: new Date('2025-05-01'),
      end: new Date('2025-05-31'),
    },
  },
});
```

#### `transactions.getById`
Get single transaction by ID.

**Input:**
```typescript
{ id: string }
```

**Output:**
```typescript
Transaction
```

#### `transactions.create`
Create manual transaction.

**Input:**
```typescript
{
  amount: number;              // In rupees (will be converted to paise)
  category: string;
  subcategory?: string | null;
  merchantName: string;
  description?: string | null;
  date?: Date;                 // Defaults to now
}
```

**Output:**
```typescript
Transaction
```

**Example:**
```typescript
const { mutate } = trpc.transactions.create.useMutation();

mutate({
  amount: 500.50,
  category: 'food',
  merchantName: 'Swiggy',
  description: 'Lunch order',
});
```

#### `transactions.bulkCreate`
Bulk create transactions from SMS parsing.

**Input:**
```typescript
{
  transactions: SmsParseResult[];
}
```

**Output:**
```typescript
{
  created: number;
  failed: number;
  duplicates: number;
}
```

**Example:**
```typescript
const { mutate } = trpc.transactions.bulkCreate.useMutation();

mutate({
  transactions: parsedSmsResults,
});
```

#### `transactions.updateCategory`
Update transaction category (user override).

**Input:**
```typescript
{
  id: string;
  category: string;
  subcategory?: string | null;
}
```

**Output:**
```typescript
Transaction  // With categoryConfidence reset to 1.0
```

#### `transactions.delete`
Delete transaction.

**Input:**
```typescript
{ id: string }
```

**Output:**
```typescript
{ success: boolean }
```

---

### 2. Insights Router (`insights`)

#### `insights.list`
List AI-generated insights.

**Input:**
```typescript
{
  period?: 'WEEKLY' | 'MONTHLY';
  dismissed?: boolean;
}
```

**Output:**
```typescript
Insight[]
```

**Example:**
```typescript
const { data } = trpc.insights.list.useQuery({
  period: 'WEEKLY',
  dismissed: false,
});
```

#### `insights.getById`
Get single insight by ID.

**Input:**
```typescript
{ id: string }
```

**Output:**
```typescript
Insight
```

#### `insights.generate`
Generate insights (async fire-and-forget).

**Input:** None

**Output:**
```typescript
{
  queued: boolean;
  jobId: string;
}
```

**Example:**
```typescript
const { mutate } = trpc.insights.generate.useMutation();

mutate(); // Returns immediately, job runs in background
```

**Notes:**
- Requires minimum 10 transactions
- Enqueues BullMQ job for async processing
- Returns immediately to avoid request timeout
- Job processes last 100 transactions

#### `insights.dismiss`
Dismiss insight.

**Input:**
```typescript
{ id: string }
```

**Output:**
```typescript
{ success: boolean }
```

---

### 3. Profile Router (`profile`)

#### `profile.get`
Get user profile (creates if doesn't exist).

**Input:** None

**Output:**
```typescript
UserProfile
```

**Example:**
```typescript
const { data } = trpc.profile.get.useQuery();
```

#### `profile.update`
Update user profile.

**Input:**
```typescript
{
  fcmToken?: string | null;
  notificationsEnabled?: boolean;
  insightFrequency?: 'DAILY' | 'WEEKLY' | 'MONTHLY';
}
```

**Output:**
```typescript
UserProfile
```

**Example:**
```typescript
const { mutate } = trpc.profile.update.useMutation();

mutate({
  fcmToken: 'firebase_token_here',
  notificationsEnabled: true,
});
```

#### `profile.setBudget`
Set monthly and category budgets.

**Input:**
```typescript
{
  monthlyBudget: number;                    // In rupees
  categoryBudgets?: Record<string, number>; // In rupees
}
```

**Output:**
```typescript
UserProfile
```

**Example:**
```typescript
const { mutate } = trpc.profile.setBudget.useMutation();

mutate({
  monthlyBudget: 25000,
  categoryBudgets: {
    food: 8000,
    transport: 3000,
    shopping: 5000,
  },
});
```

---

### 4. SMS Router (`sms`)

#### `sms.parse`
Parse SMS messages to extract transactions.

**Input:**
```typescript
{
  messages: Array<{
    sender: string;
    body: string;
    timestamp: Date;
  }>;
}
```

**Output:**
```typescript
SmsParseResult[]
```

**Example:**
```typescript
const { mutate } = trpc.sms.parse.useMutation();

mutate({
  messages: [
    {
      sender: 'HDFCBK',
      body: 'Rs 500.00 debited from A/c XX1234 on 02-05-25 at SWIGGY',
      timestamp: new Date(),
    },
  ],
});
```

**Notes:**
- Calls Python microservice (spaCy/fastText) for NLP
- Returns parsed results with category predictions
- Includes confidence scores for each prediction
- Gracefully handles service unavailability

---

## Type Definitions

### Transaction
```typescript
{
  id: string;
  userId: string;
  amount: number;              // In paise (integer)
  category: string;
  subcategory: string | null;
  merchantName: string;
  description: string | null;
  date: Date;
  source: 'SMS' | 'MANUAL' | 'BANK_SYNC';
  smsId: string | null;
  categoryConfidence: number;  // 0.0 to 1.0
  createdAt: Date;
  updatedAt: Date;
}
```

### Insight
```typescript
{
  id: string;
  userId: string;
  type: 'SAVINGS_OPPORTUNITY' | 'OVERSPEND_ALERT' | 'TREND_INFO' | 'WARNING_NUDGE' | 'MILESTONE_WIN';
  title: string;
  body: string;
  savingsAmount: number | null;  // In paise (integer)
  category: string | null;
  period: 'WEEKLY' | 'MONTHLY';
  dismissed: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

### UserProfile
```typescript
{
  id: string;
  userId: string;
  monthlyBudget: number | null;  // In paise (integer)
  categoryBudgets: Array<{
    category: string;
    amount: number;              // In paise (integer)
  }>;
  currency: string;
  fcmToken: string | null;
  notificationsEnabled: boolean;
  insightFrequency: 'DAILY' | 'WEEKLY' | 'MONTHLY';
  createdAt: Date;
  updatedAt: Date;
}
```

### SmsParseResult
```typescript
{
  sender: string;
  body: string;
  timestamp: Date;
  amount: number;              // In rupees
  category: string;
  subcategory: string | null;
  merchantName: string;
  confidence: number;          // 0.0 to 1.0
  smsId: string;
  parsed: boolean;
  error: string | null;
}
```

---

## Error Handling

All procedures use tRPC error codes:

- `UNAUTHORIZED` (401) - Missing or invalid JWT
- `BAD_REQUEST` (400) - Invalid input (Zod validation failed)
- `NOT_FOUND` (404) - Resource not found
- `PRECONDITION_FAILED` (412) - Business logic constraint (e.g., not enough transactions)
- `INTERNAL_SERVER_ERROR` (500) - Unexpected error

**Example:**
```typescript
try {
  await trpc.transactions.getById.query({ id: 'invalid' });
} catch (error) {
  if (error.data?.code === 'NOT_FOUND') {
    console.log('Transaction not found');
  }
}
```

---

## Currency Handling

**CRITICAL:** All amounts are stored as **integer paise** in the database.

- 1 INR = 100 paise
- Input amounts (from mobile) are in rupees
- Output amounts (to mobile) are in paise
- Mobile app must convert paise to rupees for display

**Conversion utilities:**
```typescript
import { rupeesToPaise, paiseToRupees, formatINR } from '../utils/currency';

const paise = rupeesToPaise(500.50);  // 50050
const rupees = paiseToRupees(50050);  // 500.50
const formatted = formatINR(50050);   // "₹ 500.50"
```

---

## Pagination

Cursor-based pagination is used for `transactions.list`:

1. First request: omit `cursor`
2. Subsequent requests: use `nextCursor` from previous response
3. `nextCursor` is `null` when no more items

**Example:**
```typescript
const [transactions, setTransactions] = useState([]);
const [cursor, setCursor] = useState(undefined);

const { data } = trpc.transactions.list.useQuery({
  cursor,
  limit: 20,
});

useEffect(() => {
  if (data) {
    setTransactions([...transactions, ...data.items]);
    setCursor(data.nextCursor);
  }
}, [data]);
```

---

## Testing

All routers have comprehensive input/output validation with Zod schemas.

**Test checklist:**
- ✅ All inputs validated
- ✅ All outputs validated
- ✅ Authentication required
- ✅ Error handling
- ✅ Currency conversion
- ✅ Pagination
- ✅ Duplicate detection (SMS)

---

## Performance

- MongoDB queries use `.lean()` for plain objects
- Indexes on frequently queried fields
- Pagination limits max 100 items
- Bulk operations for SMS parsing
- Async job queue for insights generation

---

## Security

- ✅ Clerk JWT verification on all protected procedures
- ✅ User isolation (all queries filtered by `userId`)
- ✅ Input validation with Zod
- ✅ Output validation with Zod
- ✅ No sensitive data in logs
- ✅ Rate limiting on API endpoints

---

**Last Updated:** May 2, 2026
