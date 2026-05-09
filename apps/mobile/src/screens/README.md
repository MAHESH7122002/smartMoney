# Dashboard Screen

The main home screen for Smart Money Assistant, implementing the Artha design system.

## Overview

The Dashboard provides users with a comprehensive overview of their financial status, including:
- Monthly spending summary with budget tracking
- Category-wise spending breakdown with donut chart
- AI-generated insights carousel
- Recent transactions list
- Quick action buttons for common tasks

## Components

### MonthSummaryCard
Full-bleed header card with navy gradient background displaying:
- Current month label
- Total spent amount (in JetBrains Mono)
- Budget progress bar
- Percentage change vs. last month
- Horizontal scroll of category chips

**Design Specs:**
- Background: Navy Hero gradient (`#0F2744` → `#1A3A62`)
- Border radius: 0dp top, 24dp bottom
- Padding: 24dp horizontal, 20dp vertical
- Font: JetBrains Mono for amounts, Plus Jakarta Sans for labels

### CategoryBreakdown
Card displaying spending distribution across categories:
- Victory Native donut chart (200x200dp)
- Total amount in center
- Category list with icons, amounts, and percentages
- Each category has dedicated color from design system

**Design Specs:**
- Background: Canvas White
- Border radius: 16dp
- Shadow: Level 1
- Chart stroke width: 20dp (inner radius: 60dp)

### InsightCarousel
Horizontal scrollable carousel of AI-generated insights:
- Swipeable cards with snap-to-interval
- Color-coded by insight type (savings/warning/info)
- Severity badges (low/medium/high)
- Optional savings amount badge
- Left border accent (3dp)

**Design Specs:**
- Card width: Screen width - 48dp
- Border radius: 16dp
- Padding: 16dp
- Background colors:
  - Savings: `#E6F9F2`
  - Warning: `#FEF3C7`
  - Info: `#EFF6FF`

### RecentTransactions
List of last 5 transactions:
- Fixed 72dp row height for virtual list performance
- Category icon with colored background tint
- Merchant name and category label
- Amount in JetBrains Mono (right-aligned)
- Relative timestamp
- Dividers between items (inset 72dp from left)

**Design Specs:**
- Background: Canvas White
- Border radius: 16dp
- Row height: 72dp (fixed)
- Icon container: 44x44dp with 12dp radius
- Divider: 1dp `#E2E8F0`

### QuickActions
Grid of 4 action buttons:
- Add Transaction (manual entry)
- Scan SMS (trigger SMS sync)
- Generate Insights (force insight generation)
- Export (export data)

**Design Specs:**
- Button width: (Screen width - 64dp) / 2
- Border radius: 12dp
- Padding: 16dp
- Icon size: 32dp (emoji)

## Data Flow

### tRPC Queries
```typescript
// Transactions
const { data: transactions, isLoading, refetch } = 
  trpc.transactions.list.useQuery({ limit: 5 });

// Insights
const { data: insights, isLoading, refetch } = 
  trpc.insights.list.useQuery({ limit: 3 });
```

### Pull-to-Refresh
Triggers both `refetchTransactions()` and `refetchInsights()` simultaneously.

### Navigation
Uses Expo Router for file-based routing:
- `/insights` - All insights screen
- `/insights/[id]` - Insight detail
- `/transactions` - All transactions screen
- `/transactions/[id]` - Transaction detail
- `/transactions/add` - Add transaction manually
- `/sms-scan` - SMS scanning screen
- `/insights/generate` - Force insight generation
- `/export` - Export data screen

## Loading States

All sections use `react-native-skeleton-placeholder` for loading states:
- MonthSummaryCardSkeleton (220dp height)
- CategoryBreakdownSkeleton (400dp height)
- InsightCarouselSkeleton (160dp height cards)
- RecentTransactionsSkeleton (360dp height)

Skeletons appear immediately (0ms delay) to avoid blank white screens.

## Styling

### NativeWind Classes
All styling uses Tailwind utility classes via NativeWind:
```typescript
<View className="flex-1 bg-surface-soft dark:bg-gray-900">
```

### Dark Mode
Full dark mode support using `dark:` prefix:
```typescript
<Text className="text-text-primary dark:text-white">
```

### Custom Colors
Defined in `tailwind.config.js` following Artha design system:
- `artha-navy`, `savings-green`, `alert-amber`, etc.
- All colors have dark mode variants

### Typography
- Headlines: Plus Jakarta Sans (weight 600)
- Body: Plus Jakarta Sans (weight 400)
- Amounts: JetBrains Mono (weight 500)
- Tabular figures for all numeric values

## Accessibility

### Touch Targets
- Minimum 44x44dp for all tappable elements
- Transaction rows: full width × 72dp
- Quick action buttons: (Screen width - 64dp) / 2

### Screen Reader Support
- All monetary amounts announced with Indian formatting
- Insight cards have semantic heading roles
- Category icons have descriptive labels

### Dynamic Text Sizing
All `sp` values scale with system font size up to 130%.

## Testing

### Unit Tests
Located in `__tests__/Dashboard.test.tsx` (to be created).

### E2E Tests
Located in `e2e/Dashboard.test.ts`:
- Data loading and display
- Pull-to-refresh functionality
- Navigation to detail screens
- Insight carousel swiping
- Quick action button taps
- Skeleton loading states
- Dark mode support

### Running Tests
```bash
# E2E tests
cd apps/mobile
npm run test:e2e

# Unit tests
npm test -- Dashboard.test.tsx
```

## Performance Optimizations

### React.memo
Expensive components wrapped in `React.memo`:
- InsightCard
- TransactionItem (when extracted)

### FlatList
Use FlatList for transaction list when count > 5:
```typescript
<FlatList
  data={transactions}
  keyExtractor={(item) => item.id}
  renderItem={({ item }) => <TransactionItem transaction={item} />}
  getItemLayout={(data, index) => ({
    length: 72,
    offset: 72 * index,
    index,
  })}
/>
```

### Victory Native
Donut chart renders at 200x200dp for optimal performance.

## Currency Formatting

All amounts stored as integer paise (1 INR = 100 paise):
```typescript
import { formatINR, paiseToRupees } from '@sma/shared-types';

// Display
<Text>{formatINR(amountInPaise)}</Text>

// Calculation
const rupees = paiseToRupees(amountInPaise);
```

Indian comma convention: `₹ 1,23,456` (not `₹ 123,456`)

## Relative Time Formatting

```typescript
function getRelativeTime(timestamp: number): string {
  // Returns: "Just now", "5m ago", "2h ago", "3d ago", or "May 2"
}
```

## Known Issues

### Victory Native on Android
Victory Native charts may have rendering issues on some Android devices. Fallback to table view if needed.

### Dark Mode Gradient
Linear gradients in dark mode may need manual color adjustments.

## Future Enhancements

1. **Animated Transitions**
   - Amount counter animation (400ms ease-out)
   - Progress bar fill animation (600ms ease-out)
   - Card entrance animations (250ms ease-out)

2. **Haptic Feedback**
   - Transaction tap
   - Insight dismissal
   - Goal milestone reached

3. **Offline Support**
   - Cache last fetched data
   - Show stale data with indicator
   - Queue actions for sync

4. **Personalization**
   - Customizable dashboard layout
   - Hide/show sections
   - Reorder components

## Dependencies

```json
{
  "react-native": "0.73.2",
  "expo": "~50.0.0",
  "expo-router": "~3.4.0",
  "nativewind": "^4.0.1",
  "victory-native": "^36.9.2",
  "react-native-skeleton-placeholder": "^5.2.4",
  "@sma/shared-types": "workspace:*"
}
```

## Design System Compliance

✅ Uses JetBrains Mono for all amounts
✅ Indian comma formatting (₹X,XX,XXX)
✅ Single primary CTA per section
✅ Skeleton loading states (0ms delay)
✅ Bottom sheets for secondary flows
✅ 4dp spacing grid
✅ Artha color palette
✅ Plus Jakarta Sans typography
✅ 44x44dp minimum touch targets
✅ Dark mode support

## Support

For issues or questions, see:
- [Design System](../../Design.md)
- [Cursor Rules](../../.cursorrules)
- [Project Status](../../PROJECT_STATUS.md)
