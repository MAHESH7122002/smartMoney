import React from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

/**
 * Dashboard screen — current month summary + top 3 insights.
 *
 * Layout:
 * 1. Navy Hero gradient header with month label, total spend, delta badge
 * 2. Category chips (horizontal scroll)
 * 3. Top 3 insight cards
 * 4. "View All" link to insights tab
 */
export default function DashboardScreen(): React.JSX.Element {
  const router = useRouter();

  return (
    <View className="flex-1 bg-surface-soft">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ── Hero Section ─────────────────────────────────────── */}
        <LinearGradient
          colors={['#0F2744', '#1A3A62']}
          className="pb-space-7 rounded-b-sheet"
        >
          <SafeAreaView edges={['top']}>
            <View className="px-space-6 pt-space-5">
              {/* Header row */}
              <View className="flex-row items-center justify-between mb-space-5">
                <Text className="text-h2 font-jakarta-semibold text-text-inverse">
                  Smart Money
                </Text>
                <Pressable className="w-[44px] h-[44px] items-center justify-center rounded-full bg-artha-navy-light">
                  <Ionicons name="notifications-outline" size={22} color="#FFFFFF" />
                </Pressable>
              </View>

              {/* Month label */}
              <Text className="text-label-lg font-jakarta-medium text-text-inverse/65">
                May 2026
              </Text>

              {/* Total spend */}
              <Text className="text-amount-lg font-jetbrains-medium text-text-inverse mt-space-1">
                ₹ 24,350
              </Text>

              {/* Delta badge */}
              <View className="flex-row items-center mt-space-2">
                <View className="bg-savings-green/20 rounded-pill px-space-2 py-space-1 flex-row items-center">
                  <Ionicons name="trending-down" size={14} color="#00C47D" />
                  <Text className="text-amount-micro font-jetbrains text-savings-green-light ml-space-1">
                    -2.3% vs last month
                  </Text>
                </View>
              </View>

              {/* Budget progress bar */}
              <View className="mt-space-5">
                <View className="flex-row justify-between mb-space-1">
                  <Text className="text-label-sm font-jakarta-medium text-text-inverse/65">
                    Budget used
                  </Text>
                  <Text className="text-label-sm font-jetbrains text-text-inverse/65">
                    65%
                  </Text>
                </View>
                <View className="h-[6px] bg-white/20 rounded-pill overflow-hidden">
                  <View className="h-full w-[65%] bg-savings-green rounded-pill" />
                </View>
              </View>
            </View>
          </SafeAreaView>
        </LinearGradient>

        {/* ── Category Chips ──────────────────────────────────── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="px-space-6 mt-space-5 mb-space-3"
          contentContainerStyle={{ gap: 8 }}
        >
          {[
            { label: 'Food', amount: '₹ 8,200', color: '#F97316', bg: '#FFF7ED' },
            { label: 'Transport', amount: '₹ 3,400', color: '#8B5CF6', bg: '#F5F3FF' },
            { label: 'Shopping', amount: '₹ 5,100', color: '#EC4899', bg: '#FDF2F8' },
            { label: 'Bills', amount: '₹ 4,650', color: '#06B6D4', bg: '#ECFEFF' },
          ].map((cat) => (
            <View
              key={cat.label}
              className="rounded-card px-space-4 py-space-3 mr-space-2"
              style={{ backgroundColor: cat.bg }}
            >
              <Text
                className="text-label-md font-jakarta-medium"
                style={{ color: cat.color }}
              >
                {cat.label}
              </Text>
              <Text className="text-amount-sm font-jetbrains-medium text-text-primary mt-space-1">
                {cat.amount}
              </Text>
            </View>
          ))}
        </ScrollView>

        {/* ── Insights Section ────────────────────────────────── */}
        <View className="px-space-6 mt-space-3">
          <View className="flex-row items-center justify-between mb-space-4">
            <Text className="text-h3 font-jakarta-semibold text-text-primary">
              Insights
            </Text>
            <Pressable onPress={() => router.push('/(app)/(tabs)/insights')}>
              <Text className="text-label-lg font-jakarta-medium text-savings-green">
                View all
              </Text>
            </Pressable>
          </View>

          {/* Insight card 1 — Savings Opportunity */}
          <InsightCard
            type="savings"
            title="₹ 1,500 savings opportunity"
            body="You ordered food 18 times this month — 6 more than last month. Cutting 4 orders saves ₹1,500."
            badge="₹ 1,500/month"
          />

          {/* Insight card 2 — Overspend Alert */}
          <InsightCard
            type="overspend"
            title="Shopping is 40% over budget"
            body="You've spent ₹5,100 vs ₹3,600 budget in Shopping. 12 days remaining this month."
          />

          {/* Insight card 3 — Trend Info */}
          <InsightCard
            type="info"
            title="Transport spending is stable"
            body="Your transport costs have stayed within ±5% for 3 months. Great consistency!"
          />
        </View>

        {/* Bottom spacing */}
        <View className="h-space-7" />
      </ScrollView>
    </View>
  );
}

// ─── Insight Card Component ──────────────────────────────────────────────────

const INSIGHT_STYLES = {
  savings: {
    bg: 'bg-savings-green-pale',
    border: '#00A86B',
  },
  overspend: {
    bg: 'bg-danger-red-pale',
    border: '#EF4444',
  },
  info: {
    bg: 'bg-insight-blue-pale',
    border: '#3B82F6',
  },
  warning: {
    bg: 'bg-alert-amber-pale',
    border: '#F59E0B',
  },
} as const;

function InsightCard({
  type,
  title,
  body,
  badge,
}: {
  type: keyof typeof INSIGHT_STYLES;
  title: string;
  body: string;
  badge?: string;
}): React.JSX.Element {
  const style = INSIGHT_STYLES[type];

  return (
    <View
      className={`${style.bg} rounded-card p-space-4 mb-space-3`}
      style={{ borderLeftWidth: 3, borderLeftColor: style.border }}
    >
      <View className="flex-row items-start justify-between">
        <Text className="text-h3 font-jakarta-semibold text-text-primary flex-1 mr-space-3">
          {title}
        </Text>
        <Pressable className="w-[24px] h-[24px] items-center justify-center">
          <Ionicons name="close" size={18} color="#94A3B8" />
        </Pressable>
      </View>
      <Text className="text-body-md font-jakarta text-text-secondary mt-space-2">
        {body}
      </Text>
      {badge ? (
        <View className="self-start mt-space-3 bg-savings-green-pale border border-savings-green rounded-pill px-space-3 py-space-1">
          <Text className="text-amount-micro font-jetbrains-medium text-savings-green">
            {badge}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
