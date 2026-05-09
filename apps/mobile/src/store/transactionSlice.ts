import { StateCreator } from 'zustand';
import { StoreState, TransactionSlice } from './types';

export const createTransactionSlice: StateCreator<StoreState, [["zustand/immer", never]], [], TransactionSlice> = (set) => ({
  transactions: [],
  isLoadingTransactions: false,
  filters: {
    dateRange: null,
    category: [],
    searchQuery: '',
  },
  pagination: { cursor: null },
  selectedTransaction: null,
  setTransactions: (transactions) => set((state) => {
    state.transactions = transactions;
  }),
  setLoadingTransactions: (isLoading) => set((state) => {
    state.isLoadingTransactions = isLoading;
  }),
  setFilters: (filters) => set((state) => {
    state.filters = { ...state.filters, ...filters };
  }),
  setPagination: (cursor) => set((state) => {
    state.pagination.cursor = cursor;
  }),
  setSelectedTransaction: (transaction) => set((state) => {
    state.selectedTransaction = transaction;
  }),
});
