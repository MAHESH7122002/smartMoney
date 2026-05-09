# SMS Parser Service

Node.js service that orchestrates SMS parsing by integrating the `@smartmoney/sms-regex` package with the Python merchant normalizer service.

## Features

- ✅ **Batch processing** - Process up to 500 SMS messages in a single call
- ✅ **Merchant normalization** - Single HTTP call for all merchants (not per-message)
- ✅ **SMS deduplication** - SHA256 hash based on sender + body + timestamp
- ✅ **Category inference** - Automatic category assignment from merchant database
- ✅ **Error handling** - Graceful fallback when merchant normalizer is unavailable
- ✅ **Performance** - Process 500 messages in under 3 seconds
- ✅ **TypeScript** - Full type safety with strict mode

## Architecture

### Pipeline

1. **Parse SMS** - Use `@smartmoney/sms-regex` to extract transaction data
2. **Batch merchants** - Collect all merchant names for normalization
3. **Normalize** - Single HTTP POST to Python service with all merchants
4. **Enrich** - Add normalized merchant name and category to each result
5. **Hash** - Generate SHA256 hash for deduplication
6. **Return** - Array of enriched parse results

### Performance

- **Batch normalization**: Single HTTP call for all merchants
- **Parallel processing**: SMS parsing happens concurrently
- **Target**: 500 messages in <3 seconds
- **Fallback**: Continues with raw merchant names if normalizer fails

## Installation

```bash
cd apps/sms-parser
npm install
```

## Usage

### As a Library

```typescript
import { parseSmsMessages } from '@smartmoney/sms-parser';

const messages = [
  {
    sender: 'HDFCBK',
    body: 'Rs.1,250.00 debited from A/c **4567 at SWIGGY BANGALORE',
    timestamp: new Date('2024-01-15T10:30:00Z'),
  },
  {
    sender: 'SBIINB',
    body: 'Rs.500.00 credited to A/c XX7890 from SALARY',
    timestamp: new Date('2024-01-16T09:00:00Z'),
  },
];

const results = await parseSmsMessages(messages, 'user123');

results.forEach((result) => {
  if (result.success) {
    console.log(`${result.type}: ₹${result.amount! / 100} at ${result.merchantNormalized}`);
    console.log(`Category: ${result.category}`);
    console.log(`Hash: ${result.smsHash}`);
  } else {
    console.log(`Failed: ${result.error}`);
  }
});
```

### With Custom Configuration

```typescript
import { SmsParser } from '@smartmoney/sms-parser';

const parser = new SmsParser({
  merchantNormalizerUrl: 'http://merchant-normalizer:8001',
  batchSize: 500,
  timeout: 5000,
});

const results = await parser.parseSmsMessages(messages, 'user123');
```

### Health Check

```typescript
const parser = new SmsParser();
const health = await parser.healthCheck();

console.log('Parser:', health.parser); // true
console.log('Merchant Normalizer:', health.merchantNormalizer); // true/false
```

## API

### `parseSmsMessages(messages, userId, config?)`

Parse SMS messages and enrich with merchant normalization.

**Parameters:**
- `messages: SmsMessage[]` - Array of SMS messages to parse
- `userId: string` - User ID for context
- `config?: ParserConfig` - Optional configuration

**Returns:** `Promise<SmsParseResult[]>`

### `SmsMessage`

```typescript
interface SmsMessage {
  sender: string;
  body: string;
  timestamp: Date;
}
```

### `SmsParseResult`

```typescript
interface SmsParseResult {
  success: boolean;
  smsHash: string;
  sender: string;
  body: string;
  timestamp: Date;
  
  // Parsed data (if success)
  amount?: number; // In paise
  type?: 'DEBIT' | 'CREDIT';
  merchantRaw?: string;
  merchantNormalized?: string;
  merchantConfidence?: number;
  category?: string;
  accountLast4?: string;
  balance?: number; // In paise
  transactionRef?: string;
  upiId?: string;
  date?: Date;
  
  // Error (if failed)
  error?: string;
  confidence?: number;
}
```

### `ParserConfig`

```typescript
interface ParserConfig {
  merchantNormalizerUrl: string;
  batchSize?: number; // Default: 500
  timeout?: number; // Default: 5000ms
}
```

## Testing

```bash
# Run all tests
npm test

# Run with coverage
npm test:coverage

# Watch mode
npm test:watch
```

### Test Coverage

- ✅ Successful SMS parsing
- ✅ Failed SMS parsing
- ✅ Batch merchant normalization
- ✅ Merchant normalizer failure handling
- ✅ Input validation
- ✅ SMS hash generation
- ✅ Mixed success/failure scenarios
- ✅ Performance (500 messages in <3s)

## Development

```bash
# Build TypeScript
npm run build

# Type check
npm run typecheck

# Watch mode
npm run dev
```

## Docker Deployment

### Run with Merchant Normalizer

```bash
# Start both services
docker-compose -f docker-compose.full.yml up --build

# SMS parser will be available at http://localhost:3000
# Merchant normalizer at http://localhost:8001
```

### Environment Variables

```bash
# .env
MERCHANT_NORMALIZER_URL=http://merchant-normalizer:8001
MERCHANT_NORMALIZER_TIMEOUT=5000
MAX_BATCH_SIZE=500
```

## Integration with Smart Money Assistant

The SMS parser is used by the API service to process SMS batches:

```typescript
// apps/api/src/services/sms-parser.ts
import { parseSmsMessages } from '@smartmoney/sms-parser';

export async function processSmsMessages(
  messages: SmsMessage[],
  userId: string
): Promise<Transaction[]> {
  // Parse SMS messages
  const parseResults = await parseSmsMessages(messages, userId, {
    merchantNormalizerUrl: process.env.MERCHANT_NORMALIZER_URL,
  });

  // Filter successful parses
  const successfulParses = parseResults.filter((r) => r.success);

  // Create transactions
  const transactions = await Transaction.insertMany(
    successfulParses.map((result) => ({
      userId,
      amount: result.amount,
      type: result.type,
      merchantRaw: result.merchantRaw,
      merchantNormalized: result.merchantNormalized,
      category: result.category,
      accountLast4: result.accountLast4,
      balance: result.balance,
      transactionRef: result.transactionRef,
      upiId: result.upiId,
      date: result.date || result.timestamp,
      smsHash: result.smsHash,
      source: 'SMS',
    }))
  );

  return transactions;
}
```

## Performance Optimization

### Batch Processing

The service batches all merchant names into a **single HTTP call**:

```typescript
// ❌ BAD - One call per merchant (500 calls for 500 messages)
for (const merchant of merchants) {
  await normalizeMerchant(merchant);
}

// ✅ GOOD - One call for all merchants (1 call for 500 messages)
const normalizedMerchants = await normalizeMerchants(merchants);
```

### SMS Hash for Deduplication

The SMS hash prevents duplicate transactions:

```typescript
const smsHash = sha256(`${sender}:${body.slice(0, 100)}:${timestamp}`);

// Check if transaction already exists
const existing = await Transaction.findOne({ smsHash });
if (existing) {
  console.log('Duplicate SMS, skipping');
  return;
}
```

### Graceful Degradation

If merchant normalizer is unavailable, the service continues with raw merchant names:

```typescript
try {
  normalizedMerchants = await merchantClient.normalize(merchants);
} catch (error) {
  console.error('Merchant normalization failed:', error);
  // Continue with raw merchant names
}
```

## Troubleshooting

### Merchant normalizer not responding

Check if the Python service is running:

```bash
curl http://localhost:8001/health
```

If not running:

```bash
cd apps/sms-parser
docker-compose up merchant-normalizer
```

### Slow performance

- Check merchant normalizer latency
- Ensure batch processing is working (should be 1 HTTP call, not N)
- Monitor network latency between services

### Parse failures

Check the SMS regex patterns:

```bash
cd packages/sms-regex
npm test
```

## Dependencies

- `@smartmoney/sms-regex` - SMS regex parser
- `zod` - Schema validation

## Related Services

- `packages/sms-regex` - SMS regex patterns
- `apps/sms-parser` (Python) - Merchant normalizer service
- `apps/api` - Main backend API

## License

MIT
