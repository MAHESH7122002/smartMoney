# SMS Reader Native Module

React Native native module for reading SMS messages on Android. Specifically designed for Smart Money Assistant to read transaction SMS from Indian banks.

## Platform Support

- ✅ **Android**: Full support with READ_SMS and RECEIVE_SMS permissions
- ❌ **iOS**: Not supported (iOS does not allow SMS reading for privacy reasons)

## Features

- Request SMS permissions at runtime
- Read recent SMS messages from inbox
- Filter SMS by sender ID (defaults to Indian bank IDs)
- Real-time SMS listener for incoming messages
- Automatic filtering to bank transaction SMS only

## Installation

The module is already integrated into the Smart Money Assistant mobile app. No additional installation required.

### Android Setup

1. Permissions are declared in `AndroidManifest.xml`:
   ```xml
   <uses-permission android:name="android.permission.READ_SMS" />
   <uses-permission android:name="android.permission.RECEIVE_SMS" />
   ```

2. Package is registered in `MainApplication.kt`:
   ```kotlin
   packages.add(SmsReaderPackage())
   ```

### iOS Setup

iOS stub returns permission denied and empty arrays. Always show manual entry fallback for iOS users.

## Usage

### Check Platform Support

```typescript
import { SmsReader } from './native/SmsReader';

if (SmsReader.isSupported()) {
  // SMS reading is available (Android)
} else {
  // Show manual entry UI (iOS)
}
```

### Request Permissions

```typescript
const granted = await SmsReader.requestSmsPermission();

if (granted) {
  console.log('SMS permissions granted');
} else {
  console.log('SMS permissions denied');
  // Show explanation and manual entry option
}
```

### Read Recent SMS

```typescript
// Get last 100 SMS from past 30 days (default)
const messages = await SmsReader.getRecentSms();

// Custom options
const messages = await SmsReader.getRecentSms({
  limit: 50,           // Max 50 messages
  fromDays: 7,         // Last 7 days only
  senderFilter: [      // Custom sender filter
    'HDFCBK',
    'ICICIB',
    'SBIINB'
  ]
});

messages.forEach((sms) => {
  console.log(`${sms.sender}: ${sms.body}`);
  // Parse transaction from SMS body
});
```

### Listen for Incoming SMS

```typescript
import { useEffect } from 'react';

function TransactionListener() {
  useEffect(() => {
    // Register listener
    const subscription = SmsReader.addSmsListener((message) => {
      console.log('New SMS received:', message);
      // Parse and create transaction
      parseAndSaveTransaction(message);
    });

    // Cleanup on unmount
    return () => {
      subscription.remove();
      SmsReader.unregisterSmsListener();
    };
  }, []);

  return null;
}
```

### Complete Example

```typescript
import React, { useState, useEffect } from 'react';
import { View, Text, Button, FlatList, Platform } from 'react-native';
import { SmsReader, SmsMessage } from './native/SmsReader';

export function SmsTransactionScreen() {
  const [messages, setMessages] = useState<SmsMessage[]>([]);
  const [hasPermission, setHasPermission] = useState(false);

  useEffect(() => {
    if (!SmsReader.isSupported()) {
      // Show iOS manual entry UI
      return;
    }

    // Register real-time listener
    const subscription = SmsReader.addSmsListener((message) => {
      setMessages((prev) => [message, ...prev]);
    });

    return () => {
      subscription.remove();
      SmsReader.unregisterSmsListener();
    };
  }, [hasPermission]);

  const requestPermission = async () => {
    const granted = await SmsReader.requestSmsPermission();
    setHasPermission(granted);

    if (granted) {
      loadRecentSms();
    }
  };

  const loadRecentSms = async () => {
    try {
      const sms = await SmsReader.getRecentSms({
        limit: 100,
        fromDays: 30,
      });
      setMessages(sms);
    } catch (error) {
      console.error('Failed to load SMS:', error);
    }
  };

  if (!SmsReader.isSupported()) {
    return (
      <View>
        <Text>SMS reading not supported on iOS</Text>
        <Text>Please add transactions manually</Text>
      </View>
    );
  }

  if (!hasPermission) {
    return (
      <View>
        <Text>SMS permissions required to auto-detect transactions</Text>
        <Button title="Grant Permission" onPress={requestPermission} />
      </View>
    );
  }

  return (
    <View>
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View>
            <Text>{item.sender}</Text>
            <Text>{item.body}</Text>
            <Text>{new Date(item.timestamp).toLocaleString()}</Text>
          </View>
        )}
      />
    </View>
  );
}
```

## API Reference

### `SmsReader.isSupported(): boolean`

Check if SMS reading is supported on the current platform.

**Returns:** `true` on Android, `false` on iOS

### `SmsReader.requestSmsPermission(): Promise<boolean>`

Request READ_SMS and RECEIVE_SMS permissions from the user.

**Returns:** Promise resolving to `true` if granted, `false` if denied

**Throws:** Error if permission request fails

### `SmsReader.getRecentSms(options?): Promise<SmsMessage[]>`

Retrieve recent SMS messages from the device inbox.

**Parameters:**
- `options.limit` (number, default: 100): Maximum messages to retrieve
- `options.fromDays` (number, default: 30): Days to look back
- `options.senderFilter` (string[], optional): Custom sender IDs to filter

**Returns:** Promise resolving to array of SMS messages

**Throws:** Error if permissions not granted or read fails

### `SmsReader.addSmsListener(callback): EmitterSubscription`

Register a listener for incoming SMS messages.

**Parameters:**
- `callback` (function): Called when new SMS is received

**Returns:** Subscription object with `remove()` method

### `SmsReader.unregisterSmsListener(): Promise<boolean>`

Unregister the SMS listener.

**Returns:** Promise resolving to `true` if successful

### `SmsReader.BANK_SENDER_IDS: readonly string[]`

Array of default Indian bank sender IDs used for filtering.

## Types

### `SmsMessage`

```typescript
interface SmsMessage {
  id: string;        // Unique message ID
  sender: string;    // Sender phone number or ID
  body: string;      // SMS message body
  timestamp: number; // Unix timestamp in milliseconds
}
```

### `GetRecentSmsOptions`

```typescript
interface GetRecentSmsOptions {
  limit?: number;          // Max messages (default: 100)
  fromDays?: number;       // Days to look back (default: 30)
  senderFilter?: string[]; // Sender IDs to filter
}
```

## Supported Bank Sender IDs

The module automatically filters SMS to include only messages from these Indian bank sender IDs:

HDFCBK, SBIINB, ICICIB, AXISBK, KOTAKB, PNBSMS, CANBNK, BOIIND, UNIONB, IDBIBN, MAHABK, INDBK, CITIBK, SCBANK, HSBCIN, DEUTSC, YESBNK, KVBANK, FEDBK, RBLBNK, INDUSB, DCBBNK, KTKBNK, TMBBK, AUBANK, BANDHN, IDFCFB, EQUITB, PAYTMB, FINCUS

## Testing

### Unit Tests

```bash
cd apps/mobile
npm test -- src/native/__tests__/SmsReader.test.ts
```

### Manual Testing on Android Device

1. Build and install the app on a physical Android device
2. Grant SMS permissions when prompted
3. Send a test SMS from a bank sender ID
4. Verify the SMS is detected and parsed

**Note:** Android emulators often lack proper SMS sandbox. Always test on a physical device.

## Troubleshooting

### Permissions Not Granted

- Ensure `AndroidManifest.xml` includes SMS permissions
- Check Android Settings > Apps > Smart Money Assistant > Permissions
- On Android 6.0+, permissions must be requested at runtime

### SMS Not Detected

- Verify sender ID matches the bank filter list
- Check if SMS is in the inbox (not spam/blocked)
- Ensure listener is registered before SMS arrives

### Module Not Found Error

- Rebuild the Android app: `npm run android`
- Clear Metro cache: `npm start -- --reset-cache`
- Verify `SmsReaderPackage` is registered in `MainApplication.kt`

## Privacy & Security

- SMS permissions are requested explicitly with user consent
- Only bank transaction SMS are read (filtered by sender ID)
- SMS data is processed locally on device
- No SMS content is sent to external servers without user action
- Users can revoke permissions at any time in Android Settings

## License

Part of Smart Money Assistant - Internal use only
