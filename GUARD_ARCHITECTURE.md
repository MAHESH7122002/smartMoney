# Navigation Guard Architecture

## Guard Hierarchy

```
app/_layout.tsx (Root)
├── AuthRedirectGuard (Handles ALL routing logic)
│   ├── Not signed in? → /(auth)/welcome
│   ├── Signed in but not onboarded + in app group? → /(auth)/sms-permission or budget-setup
│   └── Signed in + onboarded + in auth group? → /(app)/(tabs)
│
└── app/(app)/_layout.tsx (App Routes)
    └── Simple Auth Check (Only checks isSignedIn)
        ├── Not signed in? → Show LoadingScreen
        └── Signed in? → Render children
```

## Before Fix (BROKEN)

```
User clicks "Set Budget"
  ↓
completeOnboarding() called
  ↓
router.replace('/(app)/(tabs)')
  ↓
App Guard checks hasCompletedOnboarding
  ↓
❌ CONFLICT: State update not yet reflected
  ↓
App Guard redirects to /(auth)/sms-permission
  ↓
Root Guard sees user in auth group
  ↓
Root Guard redirects to /(app)/(tabs)
  ↓
🔄 INFINITE LOOP
```

## After Fix (WORKING)

```
User clicks "Set Budget"
  ↓
completeOnboarding() called
  ↓
router.replace('/(app)/(tabs)')
  ↓
App Guard checks isSignedIn only
  ↓
✅ User is signed in → Render children
  ↓
Root Guard sees hasCompletedOnboarding: true
  ↓
Root Guard allows navigation
  ↓
✅ User lands on Dashboard
```

## Guard Responsibilities

### Root AuthRedirectGuard (`app/_layout.tsx`)
**Purpose**: Master traffic controller for all routing

**Responsibilities**:
- ✅ Redirect unauthenticated users to welcome
- ✅ Redirect authenticated users to correct onboarding step (only from app group)
- ✅ Redirect onboarded users away from auth screens
- ✅ Allow free navigation within auth flow

**Does NOT**:
- ❌ Block navigation within auth group
- ❌ Check auth state (Clerk handles this)

### App Layout Guard (`app/(app)/_layout.tsx`)
**Purpose**: Simple authentication gate

**Responsibilities**:
- ✅ Check if user is signed in
- ✅ Show loading screen while auth loads
- ✅ Redirect to welcome if not signed in

**Does NOT**:
- ❌ Check onboarding status (delegated to root)
- ❌ Make routing decisions (root handles this)

## Key Principles

1. **Single Source of Truth**: Only root guard makes routing decisions
2. **Separation of Concerns**: App guard only checks auth, not onboarding
3. **No Conflicts**: Guards don't compete or override each other
4. **Clear Hierarchy**: Root → App → Tabs (each has specific role)

## State Flow

```
Zustand Store (auth-store.ts)
├── hasSmsPermission: boolean
├── hasBudgetSetup: boolean
└── hasCompletedOnboarding: boolean
    ↓
Root Guard reads state
    ↓
Makes routing decision
    ↓
App Guard checks auth only
    ↓
User reaches destination
```

## Debug Checklist

When debugging navigation issues:

1. ✅ Check console logs for guard decisions
2. ✅ Verify Zustand state is updating correctly
3. ✅ Ensure AsyncStorage is persisting state
4. ✅ Confirm no competing guards
5. ✅ Check segments array for current route
6. ✅ Verify router.replace() is being called

## Common Pitfalls (Avoided)

❌ **Multiple guards checking same state**
- Creates race conditions and conflicts

❌ **Guards redirecting within same route group**
- Causes infinite loops

❌ **Not using router.replace() for onboarding**
- Allows back navigation to completed steps

❌ **Checking onboarding in multiple places**
- Single source of truth principle violated

✅ **Our Solution**
- One guard for routing logic (root)
- One guard for auth check (app)
- Clear separation of concerns
- No conflicts or race conditions
