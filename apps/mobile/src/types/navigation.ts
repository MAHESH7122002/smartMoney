/**
 * Typed route params for Expo Router navigation.
 * These types provide compile-time safety for route parameters
 * across the Smart Money Assistant navigation structure.
 */

// ─── Auth Flow Routes ────────────────────────────────────────────────────────

/** Welcome / onboarding intro screen — no params */
export type WelcomeParams = undefined;

/** Phone OTP verification screen */
export type PhoneVerifyParams = {
  /** Pre-filled phone number (optional, e.g. from deep link) */
  phoneNumber?: string;
};

/** SMS read permission request screen — no params */
export type SmsPermissionParams = undefined;

/** Initial monthly budget configuration screen — no params */
export type BudgetSetupParams = undefined;

// ─── App (Authenticated) Routes ──────────────────────────────────────────────

/** Dashboard — current month summary + top 3 insights */
export type DashboardParams = undefined;

/** Full transaction list with filter + search */
export type TransactionsParams = {
  /** Filter by spending category slug */
  category?: string;
  /** Pre-filled search query */
  search?: string;
};

/** All AI insights with period selector */
export type InsightsParams = {
  /** Time period for insight aggregation */
  period?: 'week' | 'month' | 'quarter';
};

/** Category budget tracker with progress bars */
export type BudgetParams = {
  /** Deep-link to a specific category's budget detail */
  categoryId?: string;
};

/** Settings, bank management, export — no params */
export type ProfileParams = undefined;

// ─── Route Map (for use with Expo Router typed routes) ───────────────────────

/**
 * Complete route parameter map for the app.
 * Key = route path (as Expo Router resolves it), Value = param type.
 */
export type RouteParams = {
  // Auth group
  '/(auth)/welcome': WelcomeParams;
  '/(auth)/phone-verify': PhoneVerifyParams;
  '/(auth)/sms-permission': SmsPermissionParams;
  '/(auth)/budget-setup': BudgetSetupParams;

  // App > Tabs group
  '/(app)/(tabs)': DashboardParams;
  '/(app)/(tabs)/transactions': TransactionsParams;
  '/(app)/(tabs)/insights': InsightsParams;
  '/(app)/(tabs)/budget': BudgetParams;
  '/(app)/(tabs)/profile': ProfileParams;
};

// ─── Declare module augmentation for Expo Router ─────────────────────────────

declare module 'expo-router' {
  export namespace ExpoRouter {
    export interface __routes<T extends string = string>
      extends Record<string, unknown> {
      StaticRoutes:
        | '/(auth)/welcome'
        | '/(auth)/phone-verify'
        | '/(auth)/sms-permission'
        | '/(auth)/budget-setup'
        | '/(app)/(tabs)'
        | '/(app)/(tabs)/transactions'
        | '/(app)/(tabs)/insights'
        | '/(app)/(tabs)/budget'
        | '/(app)/(tabs)/profile';
      DynamicRoutes: never;
      DynamicRouteTemplate: never;
    }
  }
}
