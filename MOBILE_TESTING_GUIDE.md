# Smart Money Assistant - Mobile Testing & Validation Guide

This guide will help you test and validate all the components we've built so far in the mobile app.

---

## 📋 What We've Built So Far

1. ✅ **SMS Reader Native Module** (Android) - Reads SMS messages from inbox
2. ✅ **Dashboard Screen** - Main UI with transaction summary
3. ✅ **Navigation System** - Onboarding flow with guards
4. ✅ **SMS Regex Parser** (Package) - Parses Indian bank SMS
5. ✅ **Merchant Normalizer** (Python Service) - Normalizes merchant names
6. ✅ **SMS Parser Service** (Node.js) - Orchestrates parsing pipeline

---

## 🚀 Quick Start - Testing Locally

### Prerequisites

Before testing, ensure you have:

- ✅ Node.js 20+ installed
- ✅ Android Studio with Android SDK
- ✅ Physical Android device or emulator
- ✅ Expo CLI installed: `npm install -g expo-cli`
- ✅ EAS CLI installed: `npm install -g eas-cli`

---

## Part 1: Test SMS Reader Native Module (Android Only)

### Step 1: Build the Mobile App

```bash
# Navigate to mobile app directory
cd apps/mobile

# Install dependencies
npm install

# Start Metro bundler
npm start
```

### Step 2: Run on Android Device/Emulator

**Option A: Physical Device**

1. Enable USB debugging on your Android phone
2. Connect via USB
3. Run:
   ```bash
   npm run android
   ```

**Option B: Android Emulator**

1. Open Android Studio
2. Start an emulator (API 30+)
3. Run:
   ```bash
   npm run android
   ```

### Step 3: Test SMS Reader Module

The app should open and show the onboarding flow. Here's what to test:

#### 3.1 Test SMS Permission Request

1. **Navigate through onboarding** until you reach the SMS permission screen
2. **Click "Grant SMS Permission"** button
3. **Expected**: Android system permission dialog appears
4. **Grant permission**
5. **Expected**: App navigates to next screen (Budget Setup)

**Debug Logs to Check:**
```
[SmsReader] Requesting SMS permission...
[SmsReader] Permission granted
```

#### 3.2 Test SMS Reading

Create a test screen to read SMS messages:

**Create Test File**: `apps/mobile/app/(app)/test-sms.tsx`

```typescript
import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SmsReader } from '../../src/native/SmsReader';

export default function TestSmsScreen() {
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const testPermission = async () => {
    try {
      const hasPermission = await SmsReader.checkPermission();
      Alert.alert('Permission Status', hasPermission ? 'Granted' : 'Not Granted');
    } catch (error) {
      Alert.alert('Error', String(error));
    }
  };

  const requestPermission = async () => {
    try {
      const granted = await SmsReader.requestPermission();
      Alert.alert('Permission', granted ? 'Granted' : 'Denied');
    } catch (error) {
      Alert.alert('Error', String(error));
    }
  };

  const readSms = async () => {
    setLoading(true);
    try {
      const smsMessages = await SmsReader.readSmsInbox(50);
      setMessages(smsMessages);
      Alert.alert('Success', `Read ${smsMessages.length} messages`);
    } catch (error) {
      Alert.alert('Error', String(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-white p-4">
      <Text className="text-2xl font-bold mb-4">SMS Reader Test</Text>

      <TouchableOpacity
        onPress={testPermission}
        className="bg-blue-500 p-4 rounded-lg mb-2"
      >
        <Text className="text-white text-center font-semibold">
          Check Permission
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={requestPermission}
        className="bg-green-500 p-4 rounded-lg mb-2"
      >
        <Text className="text-white text-center font-semibold">
          Request Permission
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={readSms}
        className="bg-purple-500 p-4 rounded-lg mb-4"
        disabled={loading}
      >
        <Text className="text-white text-center font-semibold">
          {loading ? 'Reading...' : 'Read SMS Inbox (50 messages)'}
        </Text>
      </TouchableOpacity>

      <Text className="text-lg font-semibold mb-2">
        Messages: {messages.length}
      </Text>

      {messages.map((msg, index) => (
        <View key={index} className="bg-gray-100 p-3 rounded-lg mb-2">
          <Text className="font-semibold text-sm text-gray-700">
            From: {msg.sender}
          </Text>
          <Text className="text-xs text-gray-500 mb-1">
            {new Date(msg.timestamp).toLocaleString()}
          </Text>
          <Text className="text-sm text-gray-800" numberOfLines={3}>
            {msg.body}
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}
```

**Test Steps:**

1. Navigate to `/test-sms` screen
2. Click **"Check Permission"** - Should show current status
3. Click **"Request Permission"** - Should show Android dialog
4. Click **"Read SMS Inbox"** - Should display bank SMS messages

**Expected Results:**
- ✅ Permission dialog appears
- ✅ SMS messages from banks are displayed
- ✅ Only messages from known bank sender IDs (HDFCBK, SBIINB, etc.)
- ✅ Messages show sender, timestamp, and body

---

## Part 2: Test SMS Regex Parser (Package)

### Step 1: Run Package Tests

```bash
# Navigate to SMS regex package
cd packages/sms-regex

# Install dependencies
npm install

# Run tests
npm test
```

**Expected Output:**
```
✅ Successful: 50/50 (100.0%)
❌ Failed: 0/50

PASS  src/__tests__/patterns.test.ts
  SMS Regex Parser
    parse()
      ✓ should parse all corpus messages successfully
      ✓ should return confidence score between 0 and 1
      ✓ should identify bank correctly for known senders
      ...
```

### Step 2: Test in Mobile App

**Create Test File**: `apps/mobile/app/(app)/test-parser.tsx`

```typescript
import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { parse } from '@smartmoney/sms-regex';

export default function TestParserScreen() {
  const [results, setResults] = useState<any[]>([]);

  const testSamples = [
    {
      sender: 'HDFCBK',
      body: 'Rs.1,250.00 debited from A/c **4567 on 15-Jan-24 at SWIGGY BANGALORE. Avl Bal: Rs.45,678.90',
    },
    {
      sender: 'SBIINB',
      body: 'Rs.500.00 credited to A/c XX7890 from SALARY CREDIT. Avl Bal: Rs.50,000.00',
    },
    {
      sender: 'ICICIB',
      body: 'Rs.2,100.00 debited from A/c **3456 at ZOMATO BANGALORE. Avl Bal: Rs.78,900.00',
    },
  ];

  const runTests = () => {
    const parseResults = testSamples.map((sample) => {
      const result = parse(sample.sender, sample.body);
      return {
        sender: sample.sender,
        success: result.success,
        amount: result.fields?.amount,
        type: result.fields?.type,
        merchant: result.fields?.merchantRaw,
        confidence: result.confidence,
        bank: result.bank,
      };
    });
    setResults(parseResults);
  };

  return (
    <ScrollView className="flex-1 bg-white p-4">
      <Text className="text-2xl font-bold mb-4">SMS Parser Test</Text>

      <TouchableOpacity
        onPress={runTests}
        className="bg-blue-500 p-4 rounded-lg mb-4"
      >
        <Text className="text-white text-center font-semibold">
          Run Parser Tests
        </Text>
      </TouchableOpacity>

      {results.map((result, index) => (
        <View
          key={index}
          className={`p-4 rounded-lg mb-3 ${
            result.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
          }`}
        >
          <Text className="font-semibold text-lg mb-2">
            {result.success ? '✅' : '❌'} {result.sender}
          </Text>
          <Text className="text-sm text-gray-700">Bank: {result.bank}</Text>
          <Text className="text-sm text-gray-700">
            Amount: ₹{result.amount ? (result.amount / 100).toFixed(2) : 'N/A'}
          </Text>
          <Text className="text-sm text-gray-700">Type: {result.type}</Text>
          <Text className="text-sm text-gray-700">Merchant: {result.merchant}</Text>
          <Text className="text-sm text-gray-700">
            Confidence: {(result.confidence * 100).toFixed(0)}%
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}
```

**Test Steps:**

1. Navigate to `/test-parser` screen
2. Click **"Run Parser Tests"**
3. Verify all 3 samples parse successfully

**Expected Results:**
- ✅ All 3 messages show green checkmark
- ✅ Amounts are correct (1250, 500, 2100 rupees)
- ✅ Types are correct (DEBIT, CREDIT, DEBIT)
- ✅ Merchants are extracted
- ✅ Confidence is 90%+

---

## Part 3: Test Dashboard Screen

### Step 1: Navigate to Dashboard

After completing onboarding, you should land on the Dashboard screen.

### Step 2: Visual Validation

Check the following UI elements:

#### 3.1 Month Summary Card (Navy Gradient)
- ✅ Shows current month (e.g., "October 2024")
- ✅ Shows total spend amount in JetBrains Mono font
- ✅ Shows vs. last month percentage
- ✅ Navy gradient background (#0F2744 → #1A3A62)

#### 3.2 Category Breakdown
- ✅ Donut chart with category colors
- ✅ Category legend below chart
- ✅ Amounts in JetBrains Mono font

#### 3.3 Insight Carousel
- ✅ Swipeable cards
- ✅ Different colored backgrounds based on insight type
- ✅ Dismiss button (×) on each card

#### 3.4 Recent Transactions
- ✅ List of transactions (72dp height each)
- ✅ Category icons with colored backgrounds
- ✅ Amounts right-aligned in JetBrains Mono
- ✅ Debits in Text Primary color
- ✅ Credits in Savings Green with + prefix

#### 3.5 Quick Actions
- ✅ 4 buttons in grid layout
- ✅ Icons and labels visible

### Step 3: Test Interactions

1. **Pull to Refresh**
   - Pull down on the screen
   - ✅ Refresh indicator appears
   - ✅ Data reloads

2. **Swipe Insight Cards**
   - Swipe left/right on insight cards
   - ✅ Cards scroll horizontally

3. **Tap Transaction**
   - Tap on a transaction item
   - ✅ Navigates to transaction detail (if implemented)

4. **Tap Quick Action**
   - Tap "Add Cash" button
   - ✅ Opens add cash flow (if implemented)

---

## Part 4: Test Navigation Flow

### Step 1: Fresh Install Test

1. **Uninstall the app** from device
2. **Reinstall**: `npm run android`
3. **Expected Flow**:
   - ✅ Welcome screen appears
   - ✅ Can navigate to Budget Setup
   - ✅ Can navigate to SMS Permission
   - ✅ After completing onboarding, lands on Dashboard
   - ✅ Cannot go back to onboarding screens

### Step 2: Test Navigation Guards

1. **Try to access Dashboard before onboarding**:
   - Manually navigate to `/(app)/dashboard`
   - ✅ Should redirect to onboarding

2. **Complete onboarding**:
   - ✅ Should not be able to go back to onboarding screens

3. **Close and reopen app**:
   - ✅ Should land directly on Dashboard (onboarding complete)

---

## Part 5: Test Backend Services (Local)

### Step 1: Start Merchant Normalizer Service

```bash
# Terminal 1: Start Python service
cd apps/sms-parser
docker-compose up merchant-normalizer

# Wait for: "Application startup complete"
# Service available at: http://localhost:8001
```

### Step 2: Test Merchant Normalizer

```bash
# Terminal 2: Test the service
curl http://localhost:8001/health

# Expected: {"status":"healthy","service":"merchant-normalizer"}

# Test normalization
curl -X POST http://localhost:8001/normalize \
  -H "Content-Type: application/json" \
  -d '{
    "merchants": ["SWIGGY BANGALORE", "AMAZON INDIA", "UBER TRIP"]
  }'

# Expected: Normalized merchant names
```

### Step 3: Test SMS Parser Service

```bash
# Terminal 3: Navigate to SMS parser
cd apps/sms-parser

# Install dependencies
npm install

# Run tests
npm test

# Expected: All tests pass (22 tests)
```

---

## Part 6: Integration Test (End-to-End)

### Complete Flow Test

This tests the entire pipeline: SMS → Parse → Normalize → Display

#### Step 1: Prepare Test SMS Messages

Send yourself test SMS messages from a computer using an SMS gateway, or use existing bank SMS in your inbox.

**Sample Test Messages:**

```
From: HDFCBK
Body: Rs.1,250.00 debited from A/c **4567 on 15-Jan-24 at SWIGGY BANGALORE. Avl Bal: Rs.45,678.90

From: SBIINB
Body: Rs.500.00 credited to A/c XX7890 from SALARY CREDIT. Avl Bal: Rs.50,000.00

From: ICICIB
Body: Rs.2,100.00 debited from A/c **3456 at ZOMATO BANGALORE. Avl Bal: Rs.78,900.00
```

#### Step 2: Create Integration Test Screen

**Create**: `apps/mobile/app/(app)/test-integration.tsx`

```typescript
import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SmsReader } from '../../src/native/SmsReader';
import { parse } from '@smartmoney/sms-regex';

export default function TestIntegrationScreen() {
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const runFullPipeline = async () => {
    setLoading(true);
    try {
      // Step 1: Read SMS messages
      const smsMessages = await SmsReader.readSmsInbox(20);
      Alert.alert('Step 1', `Read ${smsMessages.length} SMS messages`);

      // Step 2: Parse each message
      const parseResults = smsMessages.map((msg: any) => {
        const parseResult = parse(msg.sender, msg.body);
        return {
          sender: msg.sender,
          timestamp: msg.timestamp,
          success: parseResult.success,
          amount: parseResult.fields?.amount,
          type: parseResult.fields?.type,
          merchantRaw: parseResult.fields?.merchantRaw,
          confidence: parseResult.confidence,
          bank: parseResult.bank,
        };
      });

      // Filter successful parses
      const successful = parseResults.filter((r) => r.success);
      Alert.alert('Step 2', `Parsed ${successful.length}/${smsMessages.length} messages`);

      setResults(successful);

      // Step 3: Would normally call merchant normalizer here
      // For now, just display results
      Alert.alert('Complete', `Pipeline complete! ${successful.length} transactions parsed`);
    } catch (error) {
      Alert.alert('Error', String(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-white p-4">
      <Text className="text-2xl font-bold mb-4">Integration Test</Text>
      <Text className="text-sm text-gray-600 mb-4">
        Tests: SMS Reader → Parser → Display
      </Text>

      <TouchableOpacity
        onPress={runFullPipeline}
        className="bg-purple-500 p-4 rounded-lg mb-4"
        disabled={loading}
      >
        <Text className="text-white text-center font-semibold text-lg">
          {loading ? 'Running Pipeline...' : 'Run Full Pipeline Test'}
        </Text>
      </TouchableOpacity>

      <Text className="text-lg font-semibold mb-2">
        Parsed Transactions: {results.length}
      </Text>

      {results.map((result, index) => (
        <View key={index} className="bg-gray-50 p-4 rounded-lg mb-3 border border-gray-200">
          <View className="flex-row justify-between items-start mb-2">
            <Text className="font-semibold text-base flex-1">
              {result.merchantRaw}
            </Text>
            <Text
              className={`text-lg font-mono ${
                result.type === 'CREDIT' ? 'text-green-600' : 'text-gray-900'
              }`}
            >
              {result.type === 'CREDIT' ? '+' : ''}₹
              {result.amount ? (result.amount / 100).toFixed(2) : '0.00'}
            </Text>
          </View>
          <Text className="text-xs text-gray-500 mb-1">
            {result.bank} • {result.sender}
          </Text>
          <Text className="text-xs text-gray-500">
            {new Date(result.timestamp).toLocaleString()}
          </Text>
          <View className="mt-2 flex-row items-center">
            <View
              className={`px-2 py-1 rounded ${
                result.type === 'CREDIT' ? 'bg-green-100' : 'bg-red-100'
              }`}
            >
              <Text
                className={`text-xs font-semibold ${
                  result.type === 'CREDIT' ? 'text-green-700' : 'text-red-700'
                }`}
              >
                {result.type}
              </Text>
            </View>
            <Text className="text-xs text-gray-500 ml-2">
              {(result.confidence * 100).toFixed(0)}% confidence
            </Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}
```

#### Step 3: Run Integration Test

1. Navigate to `/test-integration` screen
2. Click **"Run Full Pipeline Test"**
3. Watch the alerts:
   - Alert 1: "Read X SMS messages"
   - Alert 2: "Parsed Y/X messages"
   - Alert 3: "Pipeline complete!"
4. Verify parsed transactions are displayed

**Expected Results:**
- ✅ SMS messages are read from inbox
- ✅ Bank SMS messages are parsed successfully
- ✅ Amounts, types, and merchants are extracted
- ✅ Transactions are displayed in a list
- ✅ Confidence scores are shown

---

## Part 7: Performance Testing

### Test 1: SMS Reading Performance

```typescript
const startTime = Date.now();
const messages = await SmsReader.readSmsInbox(100);
const elapsed = Date.now() - startTime;

console.log(`Read ${messages.length} messages in ${elapsed}ms`);
// Expected: <500ms for 100 messages
```

### Test 2: Parsing Performance

```typescript
const startTime = Date.now();
const results = messages.map(msg => parse(msg.sender, msg.body));
const elapsed = Date.now() - startTime;

console.log(`Parsed ${messages.length} messages in ${elapsed}ms`);
// Expected: <100ms for 100 messages
```

---

## 🐛 Troubleshooting

### Issue: SMS Permission Not Working

**Symptoms**: Permission dialog doesn't appear

**Solutions**:
1. Check Android version (must be API 23+)
2. Check `AndroidManifest.xml` has SMS permissions
3. Rebuild the app: `npm run android`
4. Check logs: `npx react-native log-android`

### Issue: SMS Reader Returns Empty Array

**Symptoms**: `readSmsInbox()` returns `[]`

**Solutions**:
1. Verify you have bank SMS in your inbox
2. Check sender IDs match the filter list
3. Grant SMS permission manually in Settings
4. Check logs for errors

### Issue: Parser Not Working

**Symptoms**: All messages fail to parse

**Solutions**:
1. Check SMS format matches expected patterns
2. Run package tests: `cd packages/sms-regex && npm test`
3. Check console logs for parse errors
4. Verify SMS body contains amount and merchant

### Issue: Dashboard Not Loading

**Symptoms**: Dashboard shows blank screen

**Solutions**:
1. Check if onboarding is complete
2. Check navigation guards in `app/(app)/_layout.tsx`
3. Check console for errors
4. Verify Tailwind config is correct

### Issue: Navigation Loop

**Symptoms**: App keeps redirecting between screens

**Solutions**:
1. Check `auth-store.ts` state
2. Clear app data and reinstall
3. Check navigation guard logic
4. Review `NAVIGATION_DEBUG_SUMMARY.md`

---

## ✅ Validation Checklist

Use this checklist to validate all components:

### SMS Reader Module
- [ ] Permission request works
- [ ] Permission check works
- [ ] Read SMS inbox works
- [ ] Returns only bank SMS
- [ ] Listener works (real-time)

### SMS Regex Parser
- [ ] Package tests pass (50/50)
- [ ] Parses HDFC messages
- [ ] Parses SBI messages
- [ ] Parses ICICI messages
- [ ] Extracts amounts correctly
- [ ] Extracts merchant names
- [ ] Confidence scores are reasonable

### Dashboard Screen
- [ ] Month summary card displays
- [ ] Category breakdown shows
- [ ] Insight carousel works
- [ ] Recent transactions list
- [ ] Quick actions visible
- [ ] Pull to refresh works
- [ ] Skeleton loading shows

### Navigation
- [ ] Onboarding flow works
- [ ] Cannot skip onboarding
- [ ] Lands on dashboard after onboarding
- [ ] Cannot go back to onboarding
- [ ] Navigation guards work

### Integration
- [ ] SMS → Parse → Display works
- [ ] Performance is acceptable
- [ ] No crashes or errors
- [ ] UI matches design system

---

## 📊 Expected Test Results

### SMS Reader
- **Read 50 messages**: <500ms
- **Permission request**: Works on first try
- **Filter accuracy**: 100% (only bank SMS)

### SMS Parser
- **Parse rate**: 90%+ success
- **Performance**: <2ms per message
- **Confidence**: 70%+ average

### Dashboard
- **Load time**: <1 second
- **Smooth scrolling**: 60 FPS
- **No layout shifts**: Stable UI

### Integration
- **End-to-end**: <2 seconds for 50 messages
- **Memory usage**: <100MB
- **No memory leaks**: Stable over time

---

## 🎯 Next Steps After Validation

Once all tests pass:

1. **Connect to Backend API**
   - Set up tRPC client
   - Connect to deployed API
   - Test real data sync

2. **Add More Features**
   - Transaction detail screen
   - Add cash flow
   - Category management
   - Insights screen

3. **Deploy to TestFlight/Play Store**
   - Build release version
   - Submit for testing
   - Gather user feedback

---

## 📝 Notes

- **Android Only**: SMS reading only works on Android (iOS doesn't allow SMS access)
- **Real Device Recommended**: Test on real device for accurate SMS reading
- **Bank SMS Required**: You need actual bank SMS in your inbox for realistic testing
- **Performance**: Test with 100+ messages to validate performance

---

**Happy Testing! 🚀**

If you encounter any issues, check the troubleshooting section or review the component-specific documentation files.
