import { StateCreator } from 'zustand';
import { StoreState, BudgetSlice } from './types';

export const createBudgetSlice: StateCreator<StoreState, [["zustand/immer", never]], [], BudgetSlice> = (set) => ({
  categoryBudgets: {},
  monthlyBudget: 0,
  currentPeriodStart: null,
  setCategoryBudget: (category, allocated, spent) => set((state) => {
    state.categoryBudgets[category] = { allocated, spent };
  }),
  setMonthlyBudget: (budget) => set((state) => {
    state.monthlyBudget = budget;
  }),
  setCurrentPeriodStart: (date) => set((state) => {
    state.currentPeriodStart = date;
  }),
});
