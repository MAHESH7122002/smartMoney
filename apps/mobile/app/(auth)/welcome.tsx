import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

/**
 * Welcome screen — app intro & onboarding CTA.
 * First screen users see. Presents the value proposition
 * and directs them to phone verification.
 */
export default function WelcomeScreen(): React.JSX.Element {
  const router = useRouter();

  return (
    <View className="flex-1 bg-canvas">
      {/* Hero Section with Navy Gradient */}
      <LinearGradient
        colors={['#0F2744', '#1A3A62']}
        className="px-space-6 pt-space-10 pb-space-9 rounded-b-sheet"
      >
        <SafeAreaView edges={['top']}>
          <View className="items-center mt-space-8">
            {/* Logo placeholder */}
            <View className="w-[72px] h-[72px] rounded-card bg-savings-green items-center justify-center mb-space-5">
              <Ionicons name="wallet" size={36} color="#FFFFFF" />
            </View>

            <Text className="text-display font-jakarta-semibold text-text-inverse text-center">
              Smart Money
            </Text>
            <Text className="text-body-md font-jakarta text-text-inverse/65 text-center mt-space-2">
              Your AI-powered financial assistant
            </Text>
          </View>
        </SafeAreaView>
      </LinearGradient>

      {/* Value Propositions */}
      <View className="flex-1 px-space-6 pt-space-7">
        <BenefitCard
          icon="analytics-outline"
          title="Smart Insights"
          description="AI analyzes your spending patterns and finds savings opportunities automatically"
        />
        <BenefitCard
          icon="chatbox-ellipses-outline"
          title="SMS Auto-Tracking"
          description="Automatically reads bank SMS to categorize every transaction — zero manual entry"
        />
        <BenefitCard
          icon="shield-checkmark-outline"
          title="Privacy First"
          description="Your data stays on your device. We never share your financial information"
        />
      </View>

      {/* CTA Section */}
      <View className="px-space-6 pb-space-8">
        {/* Primary CTA */}
        <Pressable
          onPress={() => router.push('/(auth)/phone-verify')}
          className="bg-savings-green h-[52px] rounded-button items-center justify-center active:bg-savings-green-dark"
        >
          <Text className="text-label-lg font-jakarta-medium text-text-inverse">
            Get Started
          </Text>
        </Pressable>

        {/* Secondary CTA */}
        <Pressable
          onPress={() => router.push('/(auth)/phone-verify')}
          className="h-[52px] items-center justify-center mt-space-3"
        >
          <Text className="text-label-lg font-jakarta-medium text-artha-navy">
            Already have an account? Sign in
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

// ─── Benefit Card Component ──────────────────────────────────────────────────

function BenefitCard({
  icon,
  title,
  description,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  description: string;
}): React.JSX.Element {
  return (
    <View className="flex-row items-start mb-space-5">
      {/* Icon container */}
      <View className="w-[44px] h-[44px] rounded-button bg-savings-green-pale items-center justify-center mr-space-4">
        <Ionicons name={icon} size={22} color="#00A86B" />
      </View>

      {/* Text content */}
      <View className="flex-1">
        <Text className="text-h3 font-jakarta-semibold text-text-primary mb-space-1">
          {title}
        </Text>
        <Text className="text-body-md font-jakarta text-text-secondary leading-relaxed">
          {description}
        </Text>
      </View>
    </View>
  );
}
