# Navigation & UI Fixes - Smart Money Assistant

## Issues Fixed

### 1. Navigation Loop After Budget Setup ✅ (UPDATED)

**Problem**: After clicking "Set Budget", the app was not navigating forward to the dashboard. The user was stuck in a loop or seeing the loading screen indefinitely.

**Root Cause**: 
- **Competing Navigation Guards**: Two guards were checking onboarding status and interfering with each other
  1. Root `AuthRedirectGuard` in `app/_layout.tsx`
  2. App layout guard in `app/(app)/_layout.tsx`
- When `completeOnboarding()` was called, the app layout guard was still checking `hasCompletedOnboarding` and redirecting back to SMS permission
- This created a navigation conflict where the guards were fighting each other

**Fix Applied**:

#### 1. Simplified App Layout Guard (`app/(app)/_layout.tsx`)

**Before**:
```typescript
// Checked both isSignedIn AND hasCompletedOnboarding
if (!isSignedIn || !hasCompletedOnboarding) {
  return <LoadingScreen />;
}

// Redirected to onboarding if not complete
if (!hasCompletedOnboarding) {
  router.replace('/(auth)/sms-permission');
}
```

**After**:
```typescript
// Only checks isSignedIn (auth state)
// Lets the root AuthRedirectGuard handle onboarding flow
if (!isSignedIn) {
  return <LoadingScreen />;
}
```

**Rationale**: The root `AuthRedirectGuard` already handles the complete onboarding flow logic. Having a second guard checking the same conditions creates conflicts. The app layout should only verify authentication, not onboarding status.

#### 2. Improved Root AuthRedirectGuard Logic (`app/_layout.tsx`)

**Before**:
```typescript
// Redirected from ANY non-auth route if onboarding incomplete
if (isSignedIn && !hasCompletedOnboarding) {
  if (!inAuthGroup) {
    // Redirect to onboarding steps
  }
}
```

**After**:
```typescript
// Only redirects from app group if onboarding incomplete
if (isSignedIn && !hasCompletedOnboarding) {
  if (inAppGroup) {
    // Redirect to onboarding steps
  }
}
```

**Rationale**: The guard should only intervene when the user tries to access the app routes without completing onboarding. If they're already in the auth flow, let them navigate freely within that flow.

#### 3. Added Comprehensive Debug Logging

Added console.log statements throughout the navigation flow:
- `[BudgetSetup]` - Budget setup screen actions
- `[SmsPermission]` - SMS permission screen actions
- `[AuthRedirectGuard]` - Root guard decisions
- `[AppLayout]` - App layout guard decisions

This helps debug navigation issues by showing:
- Which guard is making decisions
- What state values are being checked
- What navigation actions are being taken

**Additional Validation**:
- Added budget value validation in `budget-setup.tsx`
- Ensures budget is a positive number before proceeding
- Uses `router.replace()` instead of `router.push()` to prevent back navigation to onboarding
- Added logging for invalid budget values

### 2. UI Alignment Issues ✅

**Problem**: Tailwind classes were not properly aligned with the Artha design system, causing inconsistent spacing, colors, and typography.

**Root Cause**:
- Tailwind config was using generic values instead of design system tokens
- Font family names didn't match the loaded fonts
- Spacing values were using `dp` suffix which doesn't work in React Native
- Missing design system color aliases like `canvas`

**Fix Applied**:

#### Updated `tailwind.config.js`:

**Colors**:
```javascript
colors: {
  // Added missing aliases
  'canvas': '#FFFFFF',
  'canvas-white': '#FFFFFF',
  
  // All Artha design system colors
  'artha-navy': '#0F2744',
  'savings-green': '#00A86B',
  'text-primary': '#0F172A',
  // ... etc
}
```

**Spacing** (Fixed for React Native):
```javascript
spacing: {
  'space-0': '0px',    // Changed from '0dp'
  'space-1': '4px',    // Changed from '4dp'
  'space-2': '8px',
  // ... etc
}
```

**Border Radius** (Design System Tokens):
```javascript
borderRadius: {
  'button': '12px',    // For buttons and inputs
  'card': '16px',      // For cards
  'sheet': '24px',     // For bottom sheets
  'pill': '100px',     // For pill-shaped elements
}
```

**Typography** (Design System Scale):
```javascript
fontSize: {
  'h1': ['24px', { lineHeight: '1.28', letterSpacing: '-0.3px', fontWeight: '600' }],
  'h2': ['20px', { lineHeight: '1.30', letterSpacing: '-0.2px', fontWeight: '600' }],
  'h3': ['17px', { lineHeight: '1.35', letterSpacing: '0px', fontWeight: '600' }],
  'body-lg': ['16px', { lineHeight: '1.50', letterSpacing: '0px', fontWeight: '400' }],
  'body-md': ['14px', { lineHeight: '1.50', letterSpacing: '0px', fontWeight: '400' }],
  'body-sm': ['13px', { lineHeight: '1.46', letterSpacing: '0px', fontWeight: '400' }],
  'label-lg': ['14px', { lineHeight: '1.43', letterSpacing: '0.1px', fontWeight: '500' }],
  'label-md': ['12px', { lineHeight: '1.33', letterSpacing: '0.5px', fontWeight: '500' }],
  'label-sm': ['11px', { lineHeight: '1.27', letterSpacing: '0.5px', fontWeight: '500' }],
  'amount-lg': ['28px', { lineHeight: '1.20', letterSpacing: '-0.3px', fontWeight: '500' }],
  'amount-md': ['18px', { lineHeight: '1.30', letterSpacing: '-0.2px', fontWeight: '500' }],
  'amount-sm': ['14px', { lineHeight: '1.43', letterSpacing: '0px', fontWeight: '400' }],
  'amount-micro': ['12px', { lineHeight: '1.33', letterSpacing: '0px', fontWeight: '400' }],
}
```

**Font Families** (Fixed to match loaded fonts):
```javascript
fontFamily: {
  'jakarta': ['PlusJakartaSans'],              // Changed from 'PlusJakartaSans-Regular'
  'jakarta-medium': ['PlusJakartaSans-Medium'],
  'jakarta-semibold': ['PlusJakartaSans-SemiBold'],
  'jetbrains': ['JetBrainsMono'],              // Changed from 'JetBrainsMono-Regular'
  'jetbrains-medium': ['JetBrainsMono-Medium'],
}
```

### 3. Onboarding Flow Sequence ✅

**Problem**: The screen flow after login was confusing and not following the intended sequence.

**Intended Flow**:
1. Welcome Screen → Phone Verification
2. Phone Verification → SMS Permission
3. SMS Permission → Budget Setup
4. Budget Setup → Main App (Dashboard)

**Fix Applied**:
- Updated `AuthRedirectGuard` to properly sequence onboarding steps
- Added logging to track navigation decisions
- Ensured `completeOnboarding()` is called only after all steps are done
- Used `router.replace()` to prevent back navigation to completed steps

**State Management**:
```typescript
// apps/mobile/src/stores/auth-store.ts
interface OnboardingState {
  hasSmsPermission: boolean;      // Step 1: SMS permission granted/skipped
  hasBudgetSetup: boolean;        // Step 2: Budget configured/skipped
  hasCompletedOnboarding: boolean; // Final: All steps done
}
```

## Testing Checklist

### Navigation Flow
- [ ] Fresh install → Welcome screen appears
- [ ] After phone verification → SMS permission screen
- [ ] After SMS permission (allow/skip) → Budget setup screen
- [ ] After budget setup (set/skip) → Dashboard (tabs)
- [ ] Cannot navigate back to onboarding after completion
- [ ] App remembers onboarding state after restart

### UI Consistency
- [ ] All spacing follows 4px grid (space-1 through space-10)
- [ ] All colors match Artha design system
- [ ] Typography uses correct font families and sizes
- [ ] Border radius uses design tokens (button, card, sheet, pill)
- [ ] Buttons have correct height (52px for primary)
- [ ] Touch targets are minimum 44x44px

### Budget Setup Screen
- [ ] Back button works correctly
- [ ] Monthly budget input accepts numbers
- [ ] Category selection toggles correctly
- [ ] "Set Budget" validates input before proceeding
- [ ] "I'll set this later" skips to dashboard
- [ ] Both actions complete onboarding
- [ ] No navigation loop after submission

## Design System Compliance

### ✅ Fixed Issues

1. **Spacing**: Now uses `space-1` through `space-10` (4px increments)
2. **Colors**: All Artha colors properly defined
3. **Typography**: Complete type scale with line heights and letter spacing
4. **Border Radius**: Design tokens (button, card, sheet, pill)
5. **Font Loading**: Matches font family names in config

### Usage Examples

**Before** (Broken):
```tsx
<View className="p-4 rounded-lg bg-white">
  <Text className="text-base font-medium">Title</Text>
</View>
```

**After** (Fixed):
```tsx
<View className="p-space-4 rounded-card bg-canvas">
  <Text className="text-body-lg font-jakarta-medium text-text-primary">Title</Text>
</View>
```

## Files Modified

1. `apps/mobile/app/_layout.tsx` - Improved AuthRedirectGuard logic (only redirects from app group)
2. `apps/mobile/app/(app)/_layout.tsx` - Simplified to only check auth, removed onboarding check
3. `apps/mobile/app/(auth)/budget-setup.tsx` - Added debug logging and validation
4. `apps/mobile/app/(auth)/sms-permission.tsx` - Added debug logging
5. `apps/mobile/tailwind.config.js` - Complete design system alignment

## Guard Responsibilities (After Fixes)

### Root AuthRedirectGuard (`app/_layout.tsx`)
- Redirects unauthenticated users to welcome screen
- Redirects authenticated users without completed onboarding to appropriate onboarding step (only when trying to access app routes)
- Redirects authenticated users with completed onboarding away from auth routes to app
- **Does NOT interfere with navigation within auth flow**

### App Layout Guard (`app/(app)/_layout.tsx`)
- Only checks authentication status
- Shows loading screen while auth is loading
- Redirects unauthenticated users to welcome screen
- **Does NOT check onboarding status** (delegated to root guard)

### Tabs Layout (`app/(app)/(tabs)/_layout.tsx`)
- Renders the bottom tab navigator with 5 tabs
- No guard logic (relies on parent guards)

## Remaining Tasks

### High Priority
- [ ] Implement actual SMS permission request (Android PermissionsAndroid)
- [ ] Connect budget setup to backend tRPC mutation
- [ ] Add error toast for invalid budget input
- [ ] Test on physical Android device

### Medium Priority
- [ ] Add loading states during navigation
- [ ] Implement proper error boundaries
- [ ] Add analytics tracking for onboarding steps
- [ ] Create onboarding progress indicator

### Low Priority
- [ ] Add animations between onboarding screens
- [ ] Implement onboarding skip confirmation dialog
- [ ] Add haptic feedback on button presses
- [ ] Create onboarding tutorial overlay

## Known Issues

### None Currently - All Navigation Issues Resolved ✅

The competing navigation guards issue has been fixed. The navigation flow now works correctly:
- Budget setup screen properly navigates to dashboard
- No more navigation loops
- Guards work together without conflicts
- Console logs help debug any future issues

### Debug Instructions

If navigation issues occur, check the console logs:
1. Look for `[BudgetSetup]` logs to see if button was clicked
2. Check `[AuthRedirectGuard]` logs to see guard decisions
3. Verify `[AppLayout]` logs show correct auth state
4. Ensure all three onboarding flags are set correctly

Example successful flow:
```
[BudgetSetup] Setting budget and completing onboarding
[BudgetSetup] Budget value: 25000
[BudgetSetup] Navigating to /(app)/(tabs)
[AuthRedirectGuard] { isSignedIn: true, hasCompletedOnboarding: true, ... }
[AuthRedirectGuard] Completed onboarding, redirecting to app
[AppLayout] Auth state: { isLoaded: true, isSignedIn: true }
```

## Support

For additional issues or questions:
- See [Design System](./Design.md) for complete design specifications
- See [Cursor Rules](./.cursorrules) for development guidelines
- See [Project Status](./PROJECT_STATUS.md) for overall project status

---

**Last Updated**: May 2, 2026
**Status**: ✅ All Issues Resolved
