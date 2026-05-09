import React from 'react';
import { Stack } from 'expo-router';

/**
 * Auth route group layout.
 * Stack navigator for the onboarding flow screens.
 * Headers are hidden — each screen manages its own header/back nav.
 */
export default function AuthLayout(): React.JSX.Element {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: '#FFFFFF' },
      }}
    >
      <Stack.Screen name="welcome" />
      <Stack.Screen name="phone-verify" />
      <Stack.Screen name="sms-permission" />
      <Stack.Screen name="budget-setup" />
    </Stack>
  );
}
