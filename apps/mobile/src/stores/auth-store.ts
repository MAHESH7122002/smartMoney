import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Onboarding state persisted to AsyncStorage.
 * Tracks which onboarding steps the user has completed
 * so we can redirect to the correct auth screen on app launch.
 */
interface OnboardingState {
  /** User has granted SMS read permission (or explicitly skipped) */
  hasSmsPermission: boolean;
  /** User has completed initial budget setup (or explicitly skipped) */
  hasBudgetSetup: boolean;
  /** All onboarding steps completed — user can enter the main app */
  hasCompletedOnboarding: boolean;
}

interface OnboardingActions {
  /** Mark SMS permission step as completed */
  setSmsPermission: (granted: boolean) => void;
  /** Mark budget setup step as completed */
  setBudgetSetup: (completed: boolean) => void;
  /** Mark full onboarding as completed */
  completeOnboarding: () => void;
  /** Reset onboarding state (for testing or account reset) */
  resetOnboarding: () => void;
}

type OnboardingStore = OnboardingState & OnboardingActions;

const initialState: OnboardingState = {
  hasSmsPermission: false,
  hasBudgetSetup: false,
  hasCompletedOnboarding: false,
};

export const useOnboardingStore = create<OnboardingStore>()(
  persist(
    immer((set) => ({
      ...initialState,

      setSmsPermission: (granted: boolean): void =>
        set((state) => {
          state.hasSmsPermission = granted;
        }),

      setBudgetSetup: (completed: boolean): void =>
        set((state) => {
          state.hasBudgetSetup = completed;
        }),

      completeOnboarding: (): void =>
        set((state) => {
          state.hasCompletedOnboarding = true;
        }),

      resetOnboarding: (): void =>
        set(() => ({ ...initialState })),
    })),
    {
      name: 'smartmoney-onboarding',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
