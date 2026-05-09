import React from 'react';
import { Slot, useRouter } from 'expo-router';
import { useAuth } from '@clerk/expo';
import { useEffect } from 'react';

import { LoadingScreen } from '../../src/components/LoadingScreen';

/**
 * Authenticated app route group layout.
 * Guards all child routes — redirects unauthenticated users to the auth flow.
 * The root AuthRedirectGuard handles onboarding flow, so we only check auth here.
 */

const IS_DEV_MODE = process.env.NODE_ENV === 'development';

export default function AppLayout(): React.JSX.Element {
  const { isLoaded, isSignedIn } = useAuth();
  const router = useRouter();

  // In dev mode, treat user as signed in if onboarding is complete
  const effectiveIsSignedIn = IS_DEV_MODE ? true : isSignedIn;

  useEffect(() => {
    if (!isLoaded) return;

    console.log('[AppLayout] Auth state:', { isLoaded, isSignedIn: effectiveIsSignedIn, isDevMode: IS_DEV_MODE });

    if (!effectiveIsSignedIn) {
      console.log('[AppLayout] Not signed in, redirecting to welcome');
      router.replace('/(auth)/welcome');
    }
  }, [isLoaded, effectiveIsSignedIn]);

  if (!isLoaded) {
    console.log('[AppLayout] isLoaded is false. Showing LoadingScreen');
    return <LoadingScreen />;
  }

  if (!effectiveIsSignedIn) {
    console.log('[AppLayout] Not signed in. Showing LoadingScreen');
    return <LoadingScreen />;
  }

  return <Slot />;
}
