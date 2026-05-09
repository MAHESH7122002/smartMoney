import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useOnboardingStore } from '../../src/stores/auth-store';

/** Budget category presets with suggested monthly amounts */
const CATEGORY_PRESETS = [
  { id: 'food', label: 'Food & Dining', icon: 'restaurant-outline' as const, color: '#F97316', bgColor: '#FFF7ED', suggested: 8000 },
  { id: 'transport', label: 'Transport', icon: 'car-outline' as const, color: '#8B5CF6', bgColor: '#F5F3FF', suggested: 3000 },
  { id: 'shopping', label: 'Shopping', icon: 'cart-outline' as const, color: '#EC4899', bgColor: '#FDF2F8', suggested: 5000 },
  { id: 'bills', label: 'Bills & Utilities', icon: 'flash-outline' as const, color: '#06B6D4', bgColor: '#ECFEFF', suggested: 4000 },
  { id: 'entertainment', label: 'Entertainment', icon: 'game-controller-outline' as const, color: '#F59E0B', bgColor: '#FFFBEB', suggested: 2000 },
] as const;

/**
 * Initial monthly budget configuration screen.
 * User sets their total monthly budget and optional category budgets.
 * Completes onboarding on submit or skip.
 */
export default function BudgetSetupScreen(): React.JSX.Element {
  const router = useRouter();
  const { setBudgetSetup, completeOnboarding } = useOnboardingStore();

  const [monthlyBudget, setMonthlyBudget] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(new Set());

  /** Toggle category selection */
  function toggleCategory(id: string): void {
    setSelectedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  /** Submit budget and complete onboarding */
  function handleSetBudget(): void {
    const budgetValue = parseInt(monthlyBudget.replace(/,/g, ''), 10);
    
    if (!budgetValue || budgetValue <= 0) {
      // TODO: Show error toast
      console.log('[BudgetSetup] Invalid budget value:', monthlyBudget);
      return;
    }

    console.log('[BudgetSetup] Setting budget and completing onboarding');
    console.log('[BudgetSetup] Budget value:', budgetValue);
    console.log('[BudgetSetup] Selected categories:', Array.from(selectedCategories));

    // TODO: Save budget to backend via tRPC
    // const categoryBudgets = Array.from(selectedCategories).map(id => {
    //   const cat = CATEGORY_PRESETS.find(c => c.id === id);
    //   return { category: id, amount: cat?.suggested || 0 };
    // });

    setBudgetSetup(true);
    completeOnboarding();
    
    console.log('[BudgetSetup] Navigating to /(app)/(tabs)');
    
    // Use replace to prevent going back to onboarding
    router.replace('/(app)/(tabs)');
  }

  /** Skip budget setup and complete onboarding */
  function handleSkip(): void {
    console.log('[BudgetSetup] Skipping budget setup and completing onboarding');
    
    setBudgetSetup(false);
    completeOnboarding();
    
    console.log('[BudgetSetup] Navigating to /(app)/(tabs)');
    
    // Use replace to prevent going back to onboarding
    router.replace('/(app)/(tabs)');
  }

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        {/* Back button */}
        <Pressable
          onPress={() => router.back()}
          className="w-[48px] h-[48px] items-center justify-center ml-space-3 mt-space-2"
        >
          <Ionicons name="arrow-back" size={24} color="#0F172A" />
        </Pressable>

        <ScrollView
          className="flex-1 px-space-6"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <Text className="text-h1 font-jakarta-semibold text-text-primary mt-space-3">
            Set your monthly budget
          </Text>
          <Text className="text-body-md font-jakarta text-text-secondary mt-space-2 mb-space-7">
            We'll help you track spending against your goals. You can always change this later.
          </Text>

          {/* Monthly Budget Input */}
          <Text className="text-label-md font-jakarta-medium text-text-secondary mb-space-1 uppercase">
            Monthly budget
          </Text>
          <View className="flex-row items-center bg-canvas border-[1.5px] border-surface-border rounded-button h-[56px] px-space-4 mb-space-7">
            <Text className="text-amount-md font-jetbrains-medium text-text-primary mr-space-2">
              ₹
            </Text>
            <TextInput
              value={monthlyBudget}
              onChangeText={setMonthlyBudget}
              placeholder="25,000"
              placeholderTextColor="#94A3B8"
              keyboardType="number-pad"
              className="flex-1 text-amount-md font-jetbrains-medium text-text-primary"
            />
          </View>

          {/* Category Selection */}
          <Text className="text-label-md font-jakarta-medium text-text-secondary mb-space-3 uppercase">
            Track these categories
          </Text>

          {CATEGORY_PRESETS.map((cat) => {
            const isSelected = selectedCategories.has(cat.id);
            return (
              <Pressable
                key={cat.id}
                onPress={() => toggleCategory(cat.id)}
                className={`flex-row items-center p-space-4 rounded-card mb-space-3 border-[1.5px] ${
                  isSelected
                    ? 'border-savings-green bg-savings-green-pale'
                    : 'border-surface-border bg-canvas'
                }`}
              >
                {/* Category icon */}
                <View
                  className="w-[44px] h-[44px] rounded-button items-center justify-center mr-space-3"
                  style={{ backgroundColor: cat.bgColor }}
                >
                  <Ionicons name={cat.icon} size={22} color={cat.color} />
                </View>

                {/* Category info */}
                <View className="flex-1">
                  <Text className="text-body-lg font-jakarta-medium text-text-primary">
                    {cat.label}
                  </Text>
                  <Text className="text-body-sm font-jetbrains text-text-tertiary mt-space-1">
                    Suggested: ₹ {cat.suggested.toLocaleString('en-IN')}/mo
                  </Text>
                </View>

                {/* Selection indicator */}
                <View
                  className={`w-[24px] h-[24px] rounded-full items-center justify-center ${
                    isSelected
                      ? 'bg-savings-green'
                      : 'border-[1.5px] border-surface-border'
                  }`}
                >
                  {isSelected ? (
                    <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                  ) : null}
                </View>
              </Pressable>
            );
          })}

          {/* Bottom spacing for scroll */}
          <View className="h-space-5" />
        </ScrollView>

        {/* CTAs */}
        <View className="px-space-6 pb-space-8 pt-space-3 border-t border-surface-border">
          <Pressable
            onPress={handleSetBudget}
            className="bg-savings-green h-[52px] rounded-button items-center justify-center active:bg-savings-green-dark"
          >
            <Text className="text-label-lg font-jakarta-medium text-text-inverse">
              Set Budget
            </Text>
          </Pressable>

          <Pressable
            onPress={handleSkip}
            className="h-[44px] items-center justify-center mt-space-2"
          >
            <Text className="text-label-lg font-jakarta-medium text-text-secondary">
              I'll set this later
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
