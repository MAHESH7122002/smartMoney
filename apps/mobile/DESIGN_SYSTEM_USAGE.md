# Artha Design System - Quick Reference

## Tailwind Class Usage Guide

### Colors

#### Background Colors
```tsx
// Primary surfaces
<View className="bg-canvas" />           // White background
<View className="bg-surface-soft" />     // Light gray background
<View className="bg-surface-mid" />      // Medium gray (chips, tags)

// Brand colors
<View className="bg-artha-navy" />       // Navy header
<View className="bg-savings-green" />    // Primary CTA
<View className="bg-savings-green-pale" /> // Success tint

// Semantic colors
<View className="bg-danger-red-pale" />  // Error background
<View className="bg-alert-amber-pale" /> // Warning background
<View className="bg-insight-blue-pale" /> // Info background
```

#### Text Colors
```tsx
// Text hierarchy
<Text className="text-text-primary" />   // Main text (#0F172A)
<Text className="text-text-secondary" /> // Supporting text (#475569)
<Text className="text-text-tertiary" />  // Placeholder text (#94A3B8)
<Text className="text-text-inverse" />   // White text on dark

// Semantic text
<Text className="text-savings-green" />  // Positive/success
<Text className="text-danger-red" />     // Error/alert
<Text className="text-alert-amber" />    // Warning
```

### Typography

#### Headings
```tsx
<Text className="text-h1 font-jakarta-semibold text-text-primary">
  Screen Title
</Text>

<Text className="text-h2 font-jakarta-semibold text-text-primary">
  Card Headline
</Text>

<Text className="text-h3 font-jakarta-semibold text-text-primary">
  Section Header
</Text>
```

#### Body Text
```tsx
<Text className="text-body-lg font-jakarta text-text-primary">
  Primary body text (16px)
</Text>

<Text className="text-body-md font-jakarta text-text-secondary">
  Secondary body text (14px)
</Text>

<Text className="text-body-sm font-jakarta text-text-tertiary">
  Tertiary copy (13px)
</Text>
```

#### Labels
```tsx
<Text className="text-label-lg font-jakarta-medium text-text-primary">
  Button Label
</Text>

<Text className="text-label-md font-jakarta-medium text-text-secondary">
  Category Tag
</Text>

<Text className="text-label-sm font-jakarta-medium text-text-tertiary">
  Timestamp
</Text>
```

#### Amounts (JetBrains Mono)
```tsx
<Text className="text-amount-lg font-jetbrains-medium text-text-inverse">
  ₹ 24,350
</Text>

<Text className="text-amount-md font-jetbrains-medium text-text-primary">
  ₹ 349
</Text>

<Text className="text-amount-sm font-jetbrains text-text-secondary">
  ₹ 50
</Text>

<Text className="text-amount-micro font-jetbrains text-savings-green">
  +2.3%
</Text>
```

### Spacing

#### Padding & Margin
```tsx
// Use space-1 through space-10 (4px increments)
<View className="p-space-4" />        // 16px padding all sides
<View className="px-space-6" />       // 24px horizontal padding
<View className="py-space-3" />       // 12px vertical padding
<View className="mt-space-5" />       // 20px top margin
<View className="mb-space-7" />       // 32px bottom margin

// Common patterns
<View className="px-space-6 py-space-5" /> // Screen padding
<View className="p-space-4" />             // Card padding
<View className="mt-space-3 mb-space-2" /> // Section spacing
```

#### Spacing Scale
```
space-0: 0px
space-1: 4px   (tight internal padding)
space-2: 8px   (chip padding)
space-3: 12px  (compact card padding)
space-4: 16px  (standard card padding)
space-5: 20px  (card section spacing)
space-6: 24px  (screen horizontal padding)
space-7: 32px  (section spacing)
space-8: 40px  (hero section padding)
space-9: 48px  (large section separator)
space-10: 64px (major section breaks)
```

### Border Radius

```tsx
// Design system tokens
<View className="rounded-button" />  // 12px - buttons, inputs
<View className="rounded-card" />    // 16px - cards
<View className="rounded-sheet" />   // 24px - bottom sheets
<View className="rounded-pill" />    // 100px - pills, badges

// Common patterns
<Pressable className="rounded-button h-[52px]" /> // Primary button
<View className="rounded-card p-space-4" />       // Standard card
<View className="rounded-pill px-space-3 py-space-1" /> // Badge
```

### Buttons

#### Primary Button
```tsx
<Pressable className="bg-savings-green h-[52px] rounded-button items-center justify-center active:bg-savings-green-dark">
  <Text className="text-label-lg font-jakarta-medium text-text-inverse">
    Button Label
  </Text>
</Pressable>
```

#### Secondary Button (Outlined)
```tsx
<Pressable className="border-[1.5px] border-savings-green h-[52px] rounded-button items-center justify-center active:bg-savings-green-pale">
  <Text className="text-label-lg font-jakarta-medium text-savings-green">
    Button Label
  </Text>
</Pressable>
```

#### Ghost Button
```tsx
<Pressable className="h-[44px] items-center justify-center">
  <Text className="text-label-lg font-jakarta-medium text-text-secondary">
    Skip
  </Text>
</Pressable>
```

### Cards

#### Standard Card
```tsx
<View className="bg-canvas rounded-card p-space-4 border border-surface-border">
  <Text className="text-h3 font-jakarta-semibold text-text-primary">
    Card Title
  </Text>
  <Text className="text-body-md font-jakarta text-text-secondary mt-space-2">
    Card content
  </Text>
</View>
```

#### Insight Card (Savings)
```tsx
<View className="bg-savings-green-pale rounded-card p-space-4 border-l-[3px] border-savings-green">
  <Text className="text-h3 font-jakarta-semibold text-text-primary">
    ₹ 1,500 savings opportunity
  </Text>
  <Text className="text-body-md font-jakarta text-text-secondary mt-space-2">
    You ordered food 18 times this month.
  </Text>
</View>
```

#### Insight Card (Warning)
```tsx
<View className="bg-alert-amber-pale rounded-card p-space-4 border-l-[3px] border-alert-amber">
  {/* Content */}
</View>
```

#### Insight Card (Error)
```tsx
<View className="bg-danger-red-pale rounded-card p-space-4 border-l-[3px] border-danger-red">
  {/* Content */}
</View>
```

### Inputs

#### Text Input
```tsx
<View className="flex-row items-center bg-canvas border-[1.5px] border-surface-border rounded-button h-[56px] px-space-4">
  <TextInput
    placeholder="Enter amount"
    placeholderTextColor="#94A3B8"
    className="flex-1 text-body-lg font-jakarta text-text-primary"
  />
</View>
```

#### Amount Input
```tsx
<View className="flex-row items-center bg-canvas border-[1.5px] border-surface-border rounded-button h-[56px] px-space-4">
  <Text className="text-amount-md font-jetbrains-medium text-text-primary mr-space-2">
    ₹
  </Text>
  <TextInput
    keyboardType="number-pad"
    placeholder="25,000"
    placeholderTextColor="#94A3B8"
    className="flex-1 text-amount-md font-jetbrains-medium text-text-primary"
  />
</View>
```

### Category Icons

```tsx
<View 
  className="w-[44px] h-[44px] rounded-button items-center justify-center"
  style={{ backgroundColor: '#FFF7ED' }}
>
  <Ionicons name="restaurant-outline" size={22} color="#F97316" />
</View>
```

### Badges & Pills

#### Success Badge
```tsx
<View className="bg-savings-green-pale border border-savings-green rounded-pill px-space-3 py-space-1">
  <Text className="text-amount-micro font-jetbrains-medium text-savings-green">
    ₹ 1,500/month
  </Text>
</View>
```

#### Delta Badge
```tsx
<View className="bg-savings-green/20 rounded-pill px-space-2 py-space-1 flex-row items-center">
  <Ionicons name="trending-down" size={14} color="#00C47D" />
  <Text className="text-amount-micro font-jetbrains text-savings-green-light ml-space-1">
    -2.3%
  </Text>
</View>
```

### Progress Bars

```tsx
<View className="h-[6px] bg-white/20 rounded-pill overflow-hidden">
  <View className="h-full w-[65%] bg-savings-green rounded-pill" />
</View>
```

### Safe Areas

```tsx
import { SafeAreaView } from 'react-native-safe-area-context';

<SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
  {/* Content */}
</SafeAreaView>
```

## Common Patterns

### Screen Layout
```tsx
<SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
  <ScrollView className="flex-1 px-space-6">
    {/* Content */}
  </ScrollView>
  
  {/* Fixed bottom CTA */}
  <View className="px-space-6 pb-space-8 pt-space-3 border-t border-surface-border">
    <Pressable className="bg-savings-green h-[52px] rounded-button items-center justify-center">
      <Text className="text-label-lg font-jakarta-medium text-text-inverse">
        Continue
      </Text>
    </Pressable>
  </View>
</SafeAreaView>
```

### Transaction List Item
```tsx
<View className="flex-row items-center py-space-4 px-space-4 h-[72px]">
  {/* Category icon */}
  <View 
    className="w-[44px] h-[44px] rounded-button items-center justify-center mr-space-3"
    style={{ backgroundColor: '#FFF7ED' }}
  >
    <Ionicons name="restaurant-outline" size={22} color="#F97316" />
  </View>
  
  {/* Transaction info */}
  <View className="flex-1">
    <Text className="text-body-lg font-jakarta text-text-primary">
      Swiggy Order
    </Text>
    <Text className="text-body-sm font-jakarta text-text-secondary">
      Food & Dining
    </Text>
  </View>
  
  {/* Amount */}
  <View className="items-end">
    <Text className="text-amount-md font-jetbrains-medium text-text-primary">
      ₹ 349
    </Text>
    <Text className="text-label-sm font-jakarta text-text-tertiary">
      2h ago
    </Text>
  </View>
</View>
```

### Hero Header (Navy Gradient)
```tsx
import { LinearGradient } from 'expo-linear-gradient';

<LinearGradient
  colors={['#0F2744', '#1A3A62']}
  className="pb-space-7 rounded-b-sheet"
>
  <SafeAreaView edges={['top']}>
    <View className="px-space-6 pt-space-5">
      <Text className="text-label-lg font-jakarta-medium text-text-inverse/65">
        May 2026
      </Text>
      <Text className="text-amount-lg font-jetbrains-medium text-text-inverse mt-space-1">
        ₹ 24,350
      </Text>
    </View>
  </SafeAreaView>
</LinearGradient>
```

## Do's and Don'ts

### ✅ Do
- Use design system tokens (space-*, text-*, bg-*)
- Use JetBrains Mono for all amounts
- Use Indian comma formatting (₹ 1,23,456)
- Use proper font weights (jakarta-medium, jakarta-semibold)
- Use semantic color names (text-primary, not #0F172A)
- Use rounded-button, rounded-card, rounded-sheet, rounded-pill

### ❌ Don't
- Don't use arbitrary values like `p-4` or `rounded-lg`
- Don't use Plus Jakarta Sans for amounts
- Don't use Western comma formatting (₹ 123,456)
- Don't use raw hex colors in className
- Don't use generic border radius values
- Don't make every debit red (red is for alerts only)

## Quick Copy-Paste Templates

### Primary CTA
```tsx
<Pressable className="bg-savings-green h-[52px] rounded-button items-center justify-center active:bg-savings-green-dark">
  <Text className="text-label-lg font-jakarta-medium text-text-inverse">Label</Text>
</Pressable>
```

### Card
```tsx
<View className="bg-canvas rounded-card p-space-4">
  <Text className="text-h3 font-jakarta-semibold text-text-primary">Title</Text>
  <Text className="text-body-md font-jakarta text-text-secondary mt-space-2">Body</Text>
</View>
```

### Amount Display
```tsx
<Text className="text-amount-md font-jetbrains-medium text-text-primary">
  ₹ 1,234
</Text>
```

---

**Reference**: See [Design.md](../../Design.md) for complete design system specifications.
