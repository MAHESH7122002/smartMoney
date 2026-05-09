import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const PERIODS = [
  { id: 'week', label: 'This Week' },
  { id: 'month', label: 'This Month' },
  { id: 'quarter', label: 'Last 3 Months' },
] as const;

const INSIGHTS = [
  { id: '1', type: 'savings' as const, title: '₹ 1,500 savings opportunity', body: 'You ordered food 18 times — cutting 4 orders saves ₹1,500.', badge: '₹ 1,500/mo', time: '2h ago' },
  { id: '2', type: 'overspend' as const, title: 'Shopping 40% over budget', body: "₹5,100 spent vs ₹3,600 budget. 12 days remaining.", time: '5h ago' },
  { id: '3', type: 'info' as const, title: 'Transport is stable', body: 'Costs within ±5% for 3 months. Great consistency!', time: 'Yesterday' },
  { id: '4', type: 'warning' as const, title: 'Bills approaching limit', body: "85% of Bills budget used. ₹600 left.", time: 'Yesterday' },
  { id: '5', type: 'savings' as const, title: 'UPI cashback opportunity', body: 'Switch 3 card payments to UPI to save ₹200.', badge: '₹ 200/mo', time: '2d ago' },
  { id: '6', type: 'milestone' as const, title: '🎉 Saved ₹ 3,200 this month!', body: 'Spending is 12% lower than last month.', time: '3d ago' },
];

const STYLES: Record<string, { bg: string; border: string; icon: React.ComponentProps<typeof Ionicons>['name']; iconColor: string }> = {
  savings: { bg: 'bg-savings-green-pale', border: '#00A86B', icon: 'leaf', iconColor: '#00A86B' },
  overspend: { bg: 'bg-danger-red-pale', border: '#EF4444', icon: 'warning', iconColor: '#EF4444' },
  info: { bg: 'bg-insight-blue-pale', border: '#3B82F6', icon: 'information-circle', iconColor: '#3B82F6' },
  warning: { bg: 'bg-alert-amber-pale', border: '#F59E0B', icon: 'alert-circle', iconColor: '#F59E0B' },
  milestone: { bg: 'bg-savings-green', border: '#00875A', icon: 'trophy', iconColor: '#FFFFFF' },
};

export default function InsightsScreen(): React.JSX.Element {
  const [period, setPeriod] = useState('month');

  return (
    <SafeAreaView className="flex-1 bg-surface-soft" edges={['top']}>
      <View className="px-space-6 pt-space-5 pb-space-3 bg-canvas">
        <Text className="text-h1 font-jakarta-semibold text-text-primary">Insights</Text>
        <Text className="text-body-md font-jakarta text-text-secondary mt-space-1">AI-powered spending analysis</Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="bg-canvas border-b border-surface-border" contentContainerStyle={{ paddingHorizontal: 24, paddingVertical: 12, gap: 8 }}>
        {PERIODS.map((p) => (
          <Pressable key={p.id} onPress={() => setPeriod(p.id)} className={`h-[36px] rounded-pill px-space-4 items-center justify-center border ${period === p.id ? 'bg-savings-green-pale border-savings-green' : 'bg-surface-mid border-transparent'}`}>
            <Text className={`text-label-md font-jakarta-medium ${period === p.id ? 'text-savings-green' : 'text-text-secondary'}`}>{p.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView className="flex-1 px-space-6 pt-space-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {INSIGHTS.map((item) => {
          const s = STYLES[item.type] ?? STYLES.info;
          const isMilestone = item.type === 'milestone';
          return (
            <View key={item.id} className={`${s.bg} rounded-card p-space-4 mb-space-3`} style={{ borderLeftWidth: 3, borderLeftColor: s.border }}>
              <View className="flex-row items-start justify-between">
                <View className="flex-row items-center flex-1 mr-space-3">
                  <Ionicons name={s.icon} size={20} color={s.iconColor} style={{ marginRight: 8, marginTop: 2 }} />
                  <Text className={`text-h3 font-jakarta-semibold flex-1 ${isMilestone ? 'text-text-inverse' : 'text-text-primary'}`}>{item.title}</Text>
                </View>
                <Pressable className="w-[24px] h-[24px] items-center justify-center">
                  <Ionicons name="close" size={18} color={isMilestone ? 'rgba(255,255,255,0.65)' : '#94A3B8'} />
                </Pressable>
              </View>
              <Text className={`text-body-md font-jakarta mt-space-2 ${isMilestone ? 'text-text-inverse/80' : 'text-text-secondary'}`}>{item.body}</Text>
              <View className="flex-row items-center justify-between mt-space-3">
                {item.badge ? (
                  <View className="bg-savings-green-pale border border-savings-green rounded-pill px-space-3 py-space-1">
                    <Text className="text-amount-micro font-jetbrains-medium text-savings-green">{item.badge}</Text>
                  </View>
                ) : <View />}
                <Text className={`text-label-sm font-jakarta-medium ${isMilestone ? 'text-text-inverse/50' : 'text-text-tertiary'}`}>{item.time}</Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
