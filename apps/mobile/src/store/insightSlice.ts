import { StateCreator } from 'zustand';
import { StoreState, InsightSlice } from './types';

export const createInsightSlice: StateCreator<StoreState, [["zustand/immer", never]], [], InsightSlice> = (set) => ({
  insights: [],
  currentInsight: null,
  period: 'MONTHLY',
  setInsights: (insights) => set((state) => {
    state.insights = insights;
  }),
  setCurrentInsight: (insight) => set((state) => {
    state.currentInsight = insight;
  }),
  setPeriod: (period) => set((state) => {
    state.period = period;
  }),
});
