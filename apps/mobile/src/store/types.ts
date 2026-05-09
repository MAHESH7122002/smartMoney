export interface TransactionFilters {
  dateRange: [Date, Date] | null;
  category: string[];
  searchQuery: string;
}

export interface AuthSlice {
  clerkUser: any | null;
  isAuthenticated: boolean;
  userProfile: any | null;
  setAuth: (clerkUser: any, userProfile: any) => void;
  clearAuth: () => void;
}

export interface TransactionSlice {
  transactions: any[];
  isLoadingTransactions: boolean;
  filters: TransactionFilters;
  pagination: { cursor: string | null };
  selectedTransaction: any | null;
  setTransactions: (transactions: any[]) => void;
  setLoadingTransactions: (isLoading: boolean) => void;
  setFilters: (filters: Partial<TransactionFilters>) => void;
  setPagination: (cursor: string | null) => void;
  setSelectedTransaction: (transaction: any | null) => void;
}

export interface InsightSlice {
  insights: any[];
  currentInsight: any | null;
  period: 'WEEKLY' | 'MONTHLY';
  setInsights: (insights: any[]) => void;
  setCurrentInsight: (insight: any | null) => void;
  setPeriod: (period: 'WEEKLY' | 'MONTHLY') => void;
}

export interface BudgetSlice {
  categoryBudgets: Record<string, { allocated: number; spent: number }>;
  monthlyBudget: number;
  currentPeriodStart: string | null;
  setCategoryBudget: (category: string, allocated: number, spent: number) => void;
  setMonthlyBudget: (budget: number) => void;
  setCurrentPeriodStart: (date: string) => void;
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

export interface UiSlice {
  bottomSheetOpen: boolean;
  activeBottomSheet: string | null;
  toastQueue: Toast[];
  setBottomSheetOpen: (isOpen: boolean) => void;
  setActiveBottomSheet: (type: string | null) => void;
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
}

export type StoreState = AuthSlice & TransactionSlice & InsightSlice & BudgetSlice & UiSlice;
