import { StateCreator } from 'zustand';
import { StoreState, AuthSlice } from './types';

export const createAuthSlice: StateCreator<StoreState, [["zustand/immer", never]], [], AuthSlice> = (set) => ({
  clerkUser: null,
  isAuthenticated: false,
  userProfile: null,
  setAuth: (clerkUser, userProfile) => set((state) => {
    state.clerkUser = clerkUser;
    state.userProfile = userProfile;
    state.isAuthenticated = !!clerkUser;
  }),
  clearAuth: () => set((state) => {
    state.clerkUser = null;
    state.userProfile = null;
    state.isAuthenticated = false;
  }),
});
