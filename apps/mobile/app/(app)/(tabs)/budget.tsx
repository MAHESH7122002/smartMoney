import React from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

/** Mock category budget data (amounts in paise) */
const CATEGORY_BUDGETS = [
  { id: 'food', label: 'Food & Dining', icon: 'restaurant-outline' as const, color: '#F97316', bg: '#FFF7ED', spent: 820000, budget: 1000000 },
  { id: 'transport', label: 'Transport', icon: 'car-outline' as const, color: '#8B5CF6', bg: '#F5F3FF', spent: 340000, budget: 500000 },
  { id: 'shopping', label: 'Shopping', icon: 'cart-outline' as const, color: '#EC4899', bg: '#FDF2F8', spent: 510000, budget: 360000 },
  { id: 'bills', label: 'Bills & Utilities', icon: 'flash-outline' as const, color: '#06B6D4', bg: '#ECFEFF', spent: 425000, budget: 500000 },
  { id: 'entertainment', label: 'Entertainment', icon: 'game-controller-outline' as const, color: '#F59E0B', bg: '#FFFBEB', spent: 180000, budget: 300000 },
  { id: 'groceries', label: 'Groceries', icon: 'leaf-outline' as const, color: '#84CC16', bg: '#F7FEE7', spent: 280000, budget: 400000 },
] as const;

function formatINR(paise: number): string {
  const rupees = paise / 100;
  return `₹ ${rupees.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

/**
 * Category budget tracker with progress bars.
 * Shows overall monthly budget usage and per-category breakdowns.
 */
export default function BudgetScreen(): React.JSX.Element {
  const totalSpent = CATEGORY_BUDGETS.reduce((sum, c) => sum + c.spent, 0);
  const totalBudget = CATEGORY_BUDGETS.reduce((sum, c) => sum + c.budget, 0);
  const totalPct = Math.round((totalSpent / totalBudget) * 100);

  return (
    <SafeAreaView className="flex-1 bg-surface-soft" edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Header */}
        <View className="px-space-6 pt-space-5 pb-space-4 bg-canvas">
          <View className="flex-row items-center justify-between">
            <Text className="text-h1 font-jakarta-semibold text-text-primary">Budget</Text>
            <Pressable className="h-[36px] rounded-pill px-space-4 items-center justify-center bg-savings-green-pale border border-savings-green">
              <Text className="text-label-md font-jakarta-medium text-savings-green">Edit</Text>
            </Pressable>
          </View>
        </View>

        {/* Overall Budget Card */}
        <View className="mx-space-6 mt-space-4 bg-canvas rounded-card p-space-4 shadow-sm">
          <Text className="text-label-md font-jakarta-medium text-text-secondary uppercase mb-space-1">
            Monthly Budget
          </Text>
          <View className="flex-row items-baseline justify-between mb-space-3">
            <Text className="text-amount-lg font-jetbrains-medium text-text-primary">
              {formatINR(totalSpent)}
            </Text>
            <Text className="text-amount-sm font-jetbrains text-text-tertiary">
              of {formatINR(totalBudget)}
            </Text>
          </View>

          {/* Progress bar */}
          <View className="h-[8px] bg-surface-mid rounded-pill overflow-hidden">
            <View
              className={`h-full rounded-pill ${totalPct > 100 ? 'bg-danger-red' : totalPct > 80 ? 'bg-alert-amber' : 'bg-savings-green'}`}
              style={{ width: `${Math.min(totalPct, 100)}%` }}
            />
          </View>
          <Text className="text-label-sm font-jakarta-medium text-text-tertiary mt-space-2">
            {totalPct}% used • {totalPct <= 100 ? `${formatINR(totalBudget - totalSpent)} remaining` : `${formatINR(totalSpent - totalBudget)} over budget`}
          </Text>
        </View>

        {/* Category Budgets */}
        <Text className="text-h3 font-jakarta-semibold text-text-primary px-space-6 mt-space-6 mb-space-3">
          By Category
        </Text>

        {CATEGORY_BUDGETS.map((cat) => {
          const pct = Math.round((cat.spent / cat.budget) * 100);
          const isOver = pct > 100;

          return (
            <Pressable key={cat.id} className="mx-space-6 bg-canvas rounded-card p-space-4 mb-space-3 shadow-sm active:bg-surface-soft">
              <View className="flex-row items-center mb-space-3">
                {/* Category icon */}
                <View className="w-[40px] h-[40px] rounded-[10px] items-center justify-center mr-space-3" style={{ backgroundColor: cat.bg }}>
                  <Ionicons name={cat.icon} size={20} color={cat.color} />
                </View>
                <View className="flex-1">
                  <Text className="text-body-lg font-jakarta text-text-primary">{cat.label}</Text>
                </View>
                <View className="items-end">
                  <Text className="text-amount-sm font-jetbrains-medium text-text-primary">{formatINR(cat.spent)}</Text>
                  <Text className="text-label-md font-jetbrains text-text-tertiary">{formatINR(cat.budget)}</Text>
                </View>
              </View>

              {/* Progress bar */}
              <View className="h-[4px] bg-surface-mid rounded-pill overflow-hidden">
                <View className="h-full rounded-pill" style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: isOver ? '#EF4444' : cat.color }} />
              </View>
              <Text className={`text-label-sm font-jakarta-medium mt-space-1 ${isOver ? 'text-danger-red' : 'text-text-tertiary'}`}>
                {pct}% {isOver ? '— over budget!' : 'used'}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
