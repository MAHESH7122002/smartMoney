import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useOnboardingStore } from '../../src/stores/auth-store';

/**
 * SMS permission request screen.
 * Explains why SMS read access is needed (auto-tracking bank transactions)
 * and provides an allow + skip option.
 *
 * Note: Actual Android SMS permission request (PermissionsAndroid) will be
 * triggered when the user taps "Allow SMS Access". This screen is the
 * explanation/consent UI before the native permission dialog.
 */
export default function SmsPermissionScreen(): React.JSX.Element {
  const router = useRouter();
  const { setSmsPermission } = useOnboardingStore();

  /** Handle granting SMS permission */
  async function handleAllowSms(): Promise<void> {
    console.log('[SmsPermission] Granting SMS permission');
    
    // TODO: Trigger native Android SMS permission request
    // import { PermissionsAndroid } from 'react-native';
    // const granted = await PermissionsAndroid.request(
    //   PermissionsAndroid.PERMISSIONS.READ_SMS,
    // );
    setSmsPermission(true);
    
    console.log('[SmsPermission] Navigating to budget-setup');
    router.push('/(auth)/budget-setup');
  }

  /** Handle skipping SMS permission */
  function handleSkip(): void {
    console.log('[SmsPermission] Skipping SMS permission');
    
    setSmsPermission(false);
    
    console.log('[SmsPermission] Navigating to budget-setup');
    router.push('/(auth)/budget-setup');
  }

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <View className="flex-1 px-space-6">
        {/* Back button */}
        <Pressable
          onPress={() => router.back()}
          className="w-[48px] h-[48px] items-center justify-center -ml-space-3 mt-space-2"
        >
          <Ionicons name="arrow-back" size={24} color="#0F172A" />
        </Pressable>

        {/* Illustration */}
        <View className="items-center mt-space-8 mb-space-7">
          <View className="w-[120px] h-[120px] rounded-full bg-savings-green-pale items-center justify-center">
            <Ionicons name="chatbubble-ellipses" size={56} color="#00A86B" />
          </View>
        </View>

        {/* Title & description */}
        <Text className="text-h1 font-jakarta-semibold text-text-primary text-center">
          Read your bank SMS
        </Text>
        <Text className="text-body-md font-jakarta text-text-secondary text-center mt-space-3 leading-relaxed">
          Smart Money reads your bank transaction SMS to automatically track every expense and income — no manual entry needed.
        </Text>

        {/* Trust indicators */}
        <View className="mt-space-7 bg-surface-soft rounded-card p-space-4">
          <TrustItem
            icon="lock-closed-outline"
            text="SMS data stays on your device — never uploaded to our servers"
          />
          <TrustItem
            icon="eye-off-outline"
            text="We only read bank SMS — personal messages are ignored"
          />
          <TrustItem
            icon="settings-outline"
            text="You can revoke access anytime from Settings"
          />
        </View>
      </View>

      {/* CTAs */}
      <View className="px-space-6 pb-space-8">
        <Pressable
          onPress={handleAllowSms}
          className="bg-savings-green h-[52px] rounded-button items-center justify-center active:bg-savings-green-dark"
        >
          <Text className="text-label-lg font-jakarta-medium text-text-inverse">
            Allow SMS Access
          </Text>
        </Pressable>

        <Pressable
          onPress={handleSkip}
          className="h-[52px] items-center justify-center mt-space-2"
        >
          <Text className="text-label-lg font-jakarta-medium text-text-secondary">
            Skip for now
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

// ─── Trust Item Component ────────────────────────────────────────────────────

function TrustItem({
  icon,
  text,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  text: string;
}): React.JSX.Element {
  return (
    <View className="flex-row items-start mb-space-3 last:mb-0">
      <Ionicons name={icon} size={20} color="#00A86B" style={{ marginTop: 2 }} />
      <Text className="text-body-sm font-jakarta text-text-secondary ml-space-3 flex-1">
        {text}
      </Text>
    </View>
  );
}
