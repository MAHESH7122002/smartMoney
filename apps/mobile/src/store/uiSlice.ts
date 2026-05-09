import { StateCreator } from 'zustand';
import { StoreState, UiSlice } from './types';

export const createUiSlice: StateCreator<StoreState, [["zustand/immer", never]], [], UiSlice> = (set) => ({
  bottomSheetOpen: false,
  activeBottomSheet: null,
  toastQueue: [],
  setBottomSheetOpen: (isOpen) => set((state) => {
    state.bottomSheetOpen = isOpen;
    if (!isOpen) state.activeBottomSheet = null;
  }),
  setActiveBottomSheet: (type) => set((state) => {
    state.activeBottomSheet = type;
    state.bottomSheetOpen = !!type;
  }),
  addToast: (toast) => set((state) => {
    // Generate a simple unique ID for the toast
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 9);
    state.toastQueue.push({ ...toast, id });
  }),
  removeToast: (id) => set((state) => {
    state.toastQueue = state.toastQueue.filter((t) => t.id !== id);
  }),
});
