import { create } from 'zustand';

interface LockState {
  unlocked: boolean;
  setUnlocked: (unlocked: boolean) => void;
}

export const useLockStore = create<LockState>((set) => ({
  unlocked: false,
  setUnlocked: (unlocked) => set({ unlocked }),
}));
