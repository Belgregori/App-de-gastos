import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { sanitizeDisplayName } from '@/utils/validation';

import { secureStateStorage } from './persistStorage';

interface UserState {
  name: string | null;
  hydrated: boolean;
  setName: (name: string) => void;
  setHydrated: (hydrated: boolean) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      name: null,
      hydrated: false,
      setName: (name) => set({ name: sanitizeDisplayName(name) }),
      setHydrated: (hydrated) => set({ hydrated }),
    }),
    {
      name: 'libro.user',
      storage: createJSONStorage(() => secureStateStorage),
      partialize: (state) => ({ name: state.name }),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          useUserStore.setState({ hydrated: true });
          return;
        }
        state?.setHydrated(true);
      },
    },
  ),
);
