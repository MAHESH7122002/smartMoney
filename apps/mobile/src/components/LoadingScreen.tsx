import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';

/**
 * Full-screen loading indicator shown during:
 * - Clerk auth state hydration
 * - Custom font loading
 * - Initial app startup
 *
 * Uses Artha Navy background with white branding.
 */
export function LoadingScreen(): React.JSX.Element {
  return (
    <View className="flex-1 bg-artha-navy items-center justify-center">
      {/* App branding */}
      <View className="items-center mb-space-7">
        <Text className="text-display font-jakarta-semibold text-text-inverse tracking-tight">
          Smart Money
        </Text>
        <Text className="text-body-md font-jakarta text-text-inverse/65 mt-space-1">
          Your AI Financial Assistant
        </Text>
      </View>

      {/* Loading indicator */}
      <ActivityIndicator size="large" color="#00A86B" />
    </View>
  );
}
