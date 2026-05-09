# @smartmoney/sms-regex

SMS regex parser for Indian bank transaction messages. Extracts transaction details from SMS notifications sent by major Indian banks.

## Features

- ✅ Supports 10+ major Indian banks (HDFC, SBI, ICICI, Axis, Kotak, PNB, Canara, BOB, IndusInd, YES Bank, IDFC First)
- ✅ Extracts: amount (in paise), transaction type, merchant name, account last 4 digits, balance, transaction ref, UPI ID
- ✅ Handles Indian number format with lakhs notation (1,23,456.78)
- ✅ Confidence scoring (0.0 to 1.0)
- ✅ Generic fallback patterns for unknown banks
- ✅ 90%+ parse rate on test corpus
- ✅ TypeScript with full type definitions
- ✅ Zero dependencies

## Installation

```bash
npm install @smartmoney/sms-regex
```

## Usage

### Parse a single SMS

```typescript
import { parse } from '@smartmoney/sms-regex';

const result = parse(
  'HDFCBK',
  'Rs.1,250.00 debited from A/c **4567 on 15-Jan-24 at SWIGGY BANGALORE. Avl Bal: Rs.45,678.90'
);

if (result.success && result.fields) {
  console.log(result.fields.amount); // 125000 (in paise)
  console.log(result.fields.type); // 'DEBIT'
  console.log(result.fields.merchantRaw); // 'SWIGGY BANGALORE'
  console.log(result.fields.accountLast4); // '4567'
  console.log(result.fields.balance); // 4567890 (in paise)
  console.log(result.confidence); // 1.0
  console.log(result.bank); // 'HDFC Bank'
}
```

### Parse multiple SMS messages

```typescript
import { parseBatch } from '@smartmoney/sms-regex';

const messages = [
  { sender: 'HDFCBK', body: 'Rs.500 debited from A/c **1234 at AMAZON' },
  { sender: 'SBIINB', body: 'Rs.1000 credited to A/c XX5678 from SALARY' },
];

const results = parseBatch(messages);

results.forEach((result) => {
  if (result.success) {
    console.log(`${result.fields?.type}: ₹${result.fields?.amount! / 100}`);
  }
});
```

## API

### `parse(sender: string, body: string): SmsParseResult`

Parse a single SMS message.

**Parameters:**
- `sender` - SMS sender ID (e.g., "HDFCBK", "SBIINB")
- `body` - SMS message body

**Returns:** `SmsParseResult`

```typescript
interface SmsParseResult {
  success: boolean;
  confidence: number; // 0.0 to 1.0
  fields?: ParsedSmsFields;
  bank?: string;
  error?: string;
}
```

### `parseBatch(messages: Array<{ sender: string; body: string }>): SmsParseResult[]`

Parse multiple SMS messages in batch.

**Parameters:**
- `messages` - Array of `{ sender, body }` objects

**Returns:** Array of `SmsParseResult`

## Types

### `ParsedSmsFields`

```typescript
interface ParsedSmsFields {
  amount: number; // In paise (integer) - 1 INR = 100 paise
  type: 'DEBIT' | 'CREDIT';
  merchantRaw: string;
  accountLast4?: string;
  balance?: number; // In paise (integer)
  transactionRef?: string;
  upiId?: string;
  date?: Date;
}
```

### `SmsParseResult`

```typescript
interface SmsParseResult {
  success: boolean;
  confidence: number; // 0.0 to 1.0
  fields?: ParsedSmsFields;
  bank?: string;
  error?: string;
}
```

## Confidence Scoring

The parser assigns a confidence score (0.0 to 1.0) based on extracted fields:

- **1.0** - All critical fields extracted (amount, type, merchant, account, balance)
- **0.9** - All critical fields except balance
- **0.8** - Amount, type, and merchant extracted
- **0.7** - Amount and type extracted (minimum for success)
- **0.0** - No match found

## Supported Banks

| Bank | Sender IDs |
|------|------------|
| HDFC Bank | HDFCBK |
| State Bank of India | SBIINB |
| ICICI Bank | ICICIB |
| Axis Bank | AXISBK |
| Kotak Mahindra Bank | KOTAKB, KTKBNK |
| Punjab National Bank | PNBSMS |
| Canara Bank | CANBNK |
| Bank of Baroda | BOIIND |
| IndusInd Bank | INDUSB |
| YES Bank | YESBNK |
| IDFC First Bank | IDFCFB |

## Currency Handling

All amounts are returned in **paise** (integer) to avoid floating-point precision issues:

- 1 INR = 100 paise
- ₹1,234.56 = 123456 paise
- ₹500 = 50000 paise

To convert to rupees for display:

```typescript
const rupees = result.fields.amount / 100;
const formatted = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
}).format(rupees);
```

## Testing

```bash
npm test
```

The test suite includes:
- 50 real-world SMS samples from 10 banks
- 90%+ parse rate validation
- Field extraction accuracy tests
- Edge case handling

## Architecture

The parser uses a three-tier pattern matching strategy:

1. **Bank-specific patterns** - Matched first based on sender ID
2. **Generic patterns** - Fallback for unknown banks
3. **Field extractors** - Extract additional fields (account, ref, UPI ID, balance)

Each pattern includes:
- Bank name
- Sender IDs
- Regex pattern
- Extractor function

## Contributing

To add support for a new bank:

1. Add sender IDs to the bank's pattern array in `src/patterns.ts`
2. Add regex patterns that match the bank's SMS format
3. Add test cases to `src/__tests__/corpus.json`
4. Run tests to ensure 90%+ parse rate

## License

MIT

## Related Packages

- `@smartmoney/shared-types` - Shared TypeScript types
- `@smartmoney/db` - Database models and connection
