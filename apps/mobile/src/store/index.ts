import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { StoreState } from './types';
import { createAuthSlice } from './authSlice';
import { createTransactionSlice } from './transactionSlice';
import { createInsightSlice } from './insightSlice';
import { createBudgetSlice } from './budgetSlice';
import { createUiSlice } from './uiSlice';
import { formatPaise } from './utils';

export const useStore = create<StoreState>()(
  persist(
    immer((...a) => ({
      ...createAuthSlice(...a),
      ...createTransactionSlice(...a),
      ...createInsightSlice(...a),
      ...createBudgetSlice(...a),
      ...createUiSlice(...a),
    })),
    {
      name: 'smart-money-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        // Persist only authSlice and budgetSlice as requested
        // transactionSlice is too large and should be loaded from API
        clerkUser: state.clerkUser,
        isAuthenticated: state.isAuthenticated,
        userProfile: state.userProfile,
        categoryBudgets: state.categoryBudgets,
        monthlyBudget: state.monthlyBudget,
        currentPeriodStart: state.currentPeriodStart,
      }),
    }
  )
);

// Formatted selectors requirement
export const useAuth = () => useStore((state) => ({
  clerkUser: state.clerkUser,
  isAuthenticated: state.isAuthenticated,
  userProfile: state.userProfile,
  setAuth: state.setAuth,
  clearAuth: state.clearAuth,
}));

export const useTransactions = () => useStore((state) => ({
  transactions: state.transactions,
  isLoadingTransactions: state.isLoadingTransactions,
  filters: state.filters,
  pagination: state.pagination,
  selectedTransaction: state.selectedTransaction,
  setTransactions: state.setTransactions,
  setLoadingTransactions: state.setLoadingTransactions,
  setFilters: state.setFilters,
  setPagination: state.setPagination,
  setSelectedTransaction: state.setSelectedTransaction,
  // Format paise values in transactions if available
  formattedTransactions: state.transactions.map((t: any) => ({
    ...t,
    formattedAmount: t?.amount !== undefined ? formatPaise(t.amount) : undefined,
  }))
}));

export const useInsights = () => useStore((state) => ({
  insights: state.insights,
  currentInsight: state.currentInsight,
  period: state.period,
  setInsights: state.setInsights,
  setCurrentInsight: state.setCurrentInsight,
  setPeriod: state.setPeriod,
}));

export const useBudget = () => useStore((state) => {
  const formattedCategoryBudgets: Record<string, { allocated: number; spent: number; formattedAllocated: string; formattedSpent: string }> = {};
  
  for (const [key, value] of Object.entries(state.categoryBudgets)) {
    formattedCategoryBudgets[key] = {
      ...value,
      formattedAllocated: formatPaise(value.allocated),
      formattedSpent: formatPaise(value.spent),
    };
  }

  return {
    categoryBudgets: state.categoryBudgets,
    formattedCategoryBudgets,
    monthlyBudget: state.monthlyBudget,
    formattedMonthlyBudget: formatPaise(state.monthlyBudget),
    currentPeriodStart: state.currentPeriodStart,
    setCategoryBudget: state.setCategoryBudget,
    setMonthlyBudget: state.setMonthlyBudget,
    setCurrentPeriodStart: state.setCurrentPeriodStart,
  };
});

export const useUi = () => useStore((state) => ({
  bottomSheetOpen: state.bottomSheetOpen,
  activeBottomSheet: state.activeBottomSheet,
  toastQueue: state.toastQueue,
  setBottomSheetOpen: state.setBottomSheetOpen,
  setActiveBottomSheet: state.setActiveBottomSheet,
  addToast: state.addToast,
  removeToast: state.removeToast,
}));

// Export utils
export { formatPaise, paiseToRupees } from './utils';
export type { StoreState } from './types';
