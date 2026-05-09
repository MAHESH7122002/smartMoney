# Navigation Issue - Debug Summary

## Problem
After clicking "Set Budget" button, the app was not navigating forward to the dashboard.

## Root Cause
**Competing Navigation Guards** were interfering with each other:

1. **Root Guard** (`app/_layout.tsx`): `AuthRedirectGuard` checking onboarding status
2. **App Guard** (`app/(app)/_layout.tsx`): Also checking `hasCompletedOnboarding`

When the user clicked "Set Budget":
- `completeOnboarding()` updated the store
- `router.replace('/(app)/(tabs)')` was called
- But the App Guard was still checking `hasCompletedOnboarding` and redirecting back
- This created a navigation conflict

## Solution Applied

### 1. Simplified App Layout Guard
**File**: `apps/mobile/app/(app)/_layout.tsx`

Removed the onboarding check - now only verifies authentication:
```typescript
// BEFORE: Checked both auth AND onboarding
if (!isSignedIn || !hasCompletedOnboarding) {
  return <LoadingScreen />;
}

// AFTER: Only checks auth
if (!isSignedIn) {
  return <LoadingScreen />;
}
```

### 2. Improved Root Guard Logic
**File**: `apps/mobile/app/_layout.tsx`

Changed to only redirect from app group (not from within auth flow):
```typescript
// BEFORE: Redirected from ANY non-auth route
if (isSignedIn && !hasCompletedOnboarding) {
  if (!inAuthGroup) { ... }
}

// AFTER: Only redirects from app group
if (isSignedIn && !hasCompletedOnboarding) {
  if (inAppGroup) { ... }
}
```

### 3. Added Debug Logging
Added comprehensive console.log statements:
- `[BudgetSetup]` - Budget setup actions
- `[SmsPermission]` - SMS permission actions
- `[AuthRedirectGuard]` - Root guard decisions
- `[AppLayout]` - App layout decisions

## Expected Navigation Flow

1. User enters budget → Clicks "Set Budget"
2. `handleSetBudget()` validates input
3. Calls `setBudgetSetup(true)` and `completeOnboarding()`
4. Calls `router.replace('/(app)/(tabs)')`
5. Root guard sees `hasCompletedOnboarding: true` and `inAuthGroup: true`
6. Root guard allows navigation to app
7. App guard sees `isSignedIn: true`
8. User lands on dashboard

## Testing Instructions

1. **Start the app**: `npm run mobile:dev`
2. **Watch console logs** for navigation decisions
3. **Complete onboarding flow**:
   - Sign in with phone
   - Grant/skip SMS permission
   - Enter budget (e.g., "25000")
   - Click "Set Budget"
4. **Verify**: Should land on dashboard, not loop back

## Console Log Example (Success)

```
[BudgetSetup] Setting budget and completing onboarding
[BudgetSetup] Budget value: 25000
[BudgetSetup] Selected categories: []
[BudgetSetup] Navigating to /(app)/(tabs)
[AuthRedirectGuard] {
  isSignedIn: true,
  hasCompletedOnboarding: true,
  hasSmsPermission: true,
  hasBudgetSetup: true,
  segments: ['(auth)', 'budget-setup'],
  inAuthGroup: true,
  inAppGroup: false
}
[AuthRedirectGuard] Completed onboarding, redirecting to app
[AppLayout] Auth state: { isLoaded: true, isSignedIn: true }
```

## Files Changed

1. ✅ `apps/mobile/app/_layout.tsx` - Improved guard logic
2. ✅ `apps/mobile/app/(app)/_layout.tsx` - Removed onboarding check
3. ✅ `apps/mobile/app/(auth)/budget-setup.tsx` - Added logging
4. ✅ `apps/mobile/app/(auth)/sms-permission.tsx` - Added logging
5. ✅ `NAVIGATION_FIXES.md` - Updated documentation

## No TypeScript Errors ✅

All files pass TypeScript validation with no diagnostics.

## Next Steps

1. Test the navigation flow on device/simulator
2. Check console logs to verify the flow
3. If issues persist, check AsyncStorage state:
   ```javascript
   import AsyncStorage from '@react-native-async-storage/async-storage';
   const state = await AsyncStorage.getItem('smartmoney-onboarding');
   console.log('Onboarding state:', JSON.parse(state));
   ```

---

**Status**: ✅ Fixed and Ready for Testing
**Date**: May 2, 2026
