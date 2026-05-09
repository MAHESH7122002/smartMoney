import React from 'react';
import { View, Text, ScrollView, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useClerk, useUser } from '@clerk/expo';
import { Ionicons } from '@expo/vector-icons';

import { useOnboardingStore } from '../../../src/stores/auth-store';

/** Settings menu items */
const SETTINGS_ITEMS: Array<{
  id: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  subtitle?: string;
  color?: string;
  action: 'sms' | 'export' | 'about' | 'signout';
}> = [
  { id: 'sms', icon: 'chatbubble-ellipses-outline', label: 'SMS Permissions', subtitle: 'Manage bank SMS access', action: 'sms' },
  { id: 'export', icon: 'download-outline', label: 'Export Data', subtitle: 'Download your transaction history', action: 'export' },
  { id: 'about', icon: 'information-circle-outline', label: 'About', subtitle: 'Version 1.0.0', action: 'about' },
  { id: 'signout', icon: 'log-out-outline', label: 'Sign Out', color: '#EF4444', action: 'signout' },
];

/**
 * Profile / Settings screen.
 * Shows user info, settings list, and sign-out option.
 */

const IS_DEV_MODE = process.env.NODE_ENV === 'development';

export default function ProfileScreen(): React.JSX.Element {
  const router = useRouter();
  const { signOut } = useClerk();
  const { user } = useUser();
  const { resetOnboarding } = useOnboardingStore();

  // Mock user data for dev mode
  const mockUser = {
    firstName: 'Dev User',
    primaryPhoneNumber: { phoneNumber: '+91 9876543210' },
  };

  const effectiveUser = IS_DEV_MODE ? mockUser : user;

  /** Handle sign out */
  async function handleSignOut(): Promise<void> {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            resetOnboarding();
            if (!IS_DEV_MODE) {
              await signOut();
            }
            router.replace('/(auth)/welcome');
          },
        },
      ],
    );
  }

  /** Handle settings item press */
  function handleSettingsPress(action: string): void {
    switch (action) {
      case 'signout':
        handleSignOut();
        break;
      case 'sms':
        // TODO: Navigate to SMS permission management
        break;
      case 'export':
        // TODO: Trigger data export
        break;
      case 'about':
        // TODO: Show about screen
        break;
    }
  }

  const phoneNumber = effectiveUser?.primaryPhoneNumber?.phoneNumber ?? '+91 XXXXXXXXXX';

  return (
    <SafeAreaView className="flex-1 bg-surface-soft" edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Header */}
        <View className="px-space-6 pt-space-5 pb-space-4 bg-canvas">
          <Text className="text-h1 font-jakarta-semibold text-text-primary">Profile</Text>
        </View>

        {/* User Info Card */}
        <View className="mx-space-6 mt-space-4 bg-canvas rounded-card p-space-5 shadow-sm">
          <View className="flex-row items-center">
            {/* Avatar */}
            <View className="w-[56px] h-[56px] rounded-full bg-artha-navy items-center justify-center mr-space-4">
              <Ionicons name="person" size={28} color="#FFFFFF" />
            </View>

            <View className="flex-1">
              <Text className="text-h3 font-jakarta-semibold text-text-primary">
                {effectiveUser?.firstName ?? 'User'}
              </Text>
              <Text className="text-body-sm font-jetbrains text-text-secondary mt-space-1">
                {phoneNumber}
              </Text>
            </View>
          </View>
        </View>

        {/* Settings List */}
        <View className="mx-space-6 mt-space-5 bg-canvas rounded-card overflow-hidden shadow-sm">
          {SETTINGS_ITEMS.map((item, index) => (
            <Pressable
              key={item.id}
              onPress={() => handleSettingsPress(item.action)}
              className={`flex-row items-center px-space-4 py-space-4 active:bg-surface-soft ${
                index < SETTINGS_ITEMS.length - 1 ? 'border-b border-surface-border' : ''
              }`}
            >
              <View className="w-[40px] h-[40px] rounded-button items-center justify-center bg-surface-soft mr-space-3">
                <Ionicons name={item.icon} size={22} color={item.color ?? '#475569'} />
              </View>
              <View className="flex-1">
                <Text className={`text-body-lg font-jakarta ${item.color ? '' : 'text-text-primary'}`} style={item.color ? { color: item.color } : undefined}>
                  {item.label}
                </Text>
                {item.subtitle ? (
                  <Text className="text-body-sm font-jakarta text-text-tertiary mt-space-1">
                    {item.subtitle}
                  </Text>
                ) : null}
              </View>
              <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
            </Pressable>
          ))}
        </View>

        {/* App info */}
        <Text className="text-label-sm font-jakarta-medium text-text-tertiary text-center mt-space-7">
          Smart Money Assistant v1.0.0
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
