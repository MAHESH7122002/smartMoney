import React, { useEffect } from 'react';
import { Slot, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ClerkProvider, useAuth } from '@clerk/expo';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import * as SecureStore from 'expo-secure-store';
import * as SplashScreen from 'expo-splash-screen';
import { 
  useFonts,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { 
  JetBrainsMono_400Regular,
  JetBrainsMono_500Medium,
} from '@expo-google-fonts/jetbrains-mono';

import { LoadingScreen } from '../src/components/LoadingScreen';
import { useOnboardingStore } from '../src/stores/auth-store';

import '../global.css';

// Prevent the splash screen from auto-hiding
SplashScreen.preventAutoHideAsync();

// ─── Clerk Token Cache (SecureStore) ─────────────────────────────────────────

const tokenCache = {
  async getToken(key: string): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  },
  async saveToken(key: string, value: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(key, value);
    } catch {
      // SecureStore may fail in some environments (e.g. Expo Go on certain devices)
    }
  },
};

// ─── React Query Client ──────────────────────────────────────────────────────

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  },
});

// ─── Clerk Publishable Key ───────────────────────────────────────────────────

// Trim the key in case there are spaces in the .env file
const CLERK_PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim();

// ─── Development Mode Bypass ─────────────────────────────────────────────────

const IS_DEV_MODE = process.env.NODE_ENV === 'development';

// ─── Auth Redirect Logic ─────────────────────────────────────────────────────

function AuthRedirectGuard({ children }: { children: React.ReactNode }): React.JSX.Element {
  const { isLoaded, isSignedIn } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const { hasCompletedOnboarding, hasSmsPermission, hasBudgetSetup } = useOnboardingStore();

  // In dev mode, treat user as signed in if onboarding is complete
  const effectiveIsSignedIn = IS_DEV_MODE && hasCompletedOnboarding ? true : isSignedIn;

  useEffect(() => {
    if (!isLoaded) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inAppGroup = segments[0] === '(app)';

    console.log('[AuthRedirectGuard]', {
      isSignedIn: effectiveIsSignedIn,
      hasCompletedOnboarding,
      hasSmsPermission,
      hasBudgetSetup,
      segments,
      inAuthGroup,
      inAppGroup,
      isDevMode: IS_DEV_MODE,
    });

    // Not signed in - redirect to welcome
    if (!effectiveIsSignedIn && !inAuthGroup) {
      console.log('[AuthRedirectGuard] Not signed in, redirecting to welcome');
      router.replace('/(auth)/welcome');
      return;
    }

    // Signed in but not completed onboarding
    if (effectiveIsSignedIn && !hasCompletedOnboarding) {
      // Only redirect if we're not already in the auth flow
      if (inAppGroup) {
        console.log('[AuthRedirectGuard] In app group but onboarding not complete, redirecting to onboarding');
        if (!hasSmsPermission) {
          router.replace('/(auth)/sms-permission');
        } else if (!hasBudgetSetup) {
          router.replace('/(auth)/budget-setup');
        }
      }
      return;
    }

    // Signed in and completed onboarding - redirect to app if in auth group
    if (effectiveIsSignedIn && hasCompletedOnboarding && inAuthGroup) {
      console.log('[AuthRedirectGuard] Completed onboarding, redirecting to app');
      router.replace('/(app)/(tabs)');
      return;
    }
  }, [isLoaded, effectiveIsSignedIn, segments, hasCompletedOnboarding, hasSmsPermission, hasBudgetSetup]);

  if (!isLoaded) {
    console.log('[AuthRedirectGuard] isLoaded is false. Showing LoadingScreen');
    return <LoadingScreen />;
  }

  return <>{children}</>;
}

// ─── Root Layout ─────────────────────────────────────────────────────────────

export default function RootLayout(): React.JSX.Element | null {
  const [fontsLoaded] = useFonts({
    PlusJakartaSans: PlusJakartaSans_400Regular,
    'PlusJakartaSans-Medium': PlusJakartaSans_500Medium,
    'PlusJakartaSans-SemiBold': PlusJakartaSans_600SemiBold,
    'PlusJakartaSans-Bold': PlusJakartaSans_700Bold,
    JetBrainsMono: JetBrainsMono_400Regular,
    'JetBrainsMono-Medium': JetBrainsMono_500Medium,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    console.log('[RootLayout] fontsLoaded is false. Showing LoadingScreen');
    return <LoadingScreen />;
  }

  // Fallback key if env var is missing (will show a clear error in dev)
  if (!CLERK_PUBLISHABLE_KEY) {
    console.log('[RootLayout] CLERK_PUBLISHABLE_KEY is missing. Showing LoadingScreen');
    return <LoadingScreen />;
  }

  return (
    <ClerkProvider
      publishableKey={CLERK_PUBLISHABLE_KEY}
      tokenCache={tokenCache}
    >
      <QueryClientProvider client={queryClient}>
        <AuthRedirectGuard>
          <StatusBar style="light" />
          <Slot />
        </AuthRedirectGuard>
      </QueryClientProvider>
    </ClerkProvider>
  );
}
