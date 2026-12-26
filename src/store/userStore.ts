import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { secureGet } from '@/services/storage/secureStorage';
import type { EmploymentStatus } from '@/types';
import { sanitizeDisplayName } from '@/utils/validation';

const migratingStorage = {
  getItem: async (name: string) => {
    const current = await AsyncStorage.getItem(name);
    if (current) {
      return current;
    }
    const legacy = await secureGet(name);
    if (legacy) {
      await AsyncStorage.setItem(name, legacy);
    }
    return legacy;
  },
  setItem: (name: string, value: string) => AsyncStorage.setItem(name, value),
  removeItem: (name: string) => AsyncStorage.removeItem(name),
};

interface UserState {
  name: string | null;
  photoUri: string | null;
  city: string;
  employment: EmploymentStatus | null;
  occupation: string;
  lockEnabled: boolean;
  hydrated: boolean;
  setName: (name: string) => void;
  setPhotoUri: (photoUri: string | null) => void;
  setCity: (city: string) => void;
  setEmployment: (employment: EmploymentStatus | null) => void;
  setOccupation: (occupation: string) => void;
  setLockEnabled: (lockEnabled: boolean) => void;
  setHydrated: (hydrated: boolean) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      name: null,
      photoUri: null,
      city: '',
      employment: null,
      occupation: '',
      lockEnabled: false,
      hydrated: false,
      setName: (name) => set({ name: sanitizeDisplayName(name) }),
      setPhotoUri: (photoUri) => set({ photoUri }),
      setCity: (city) => set({ city: city.trim() }),
      setEmployment: (employment) => set({ employment }),
      setOccupation: (occupation) => set({ occupation: occupation.trim() }),
      setLockEnabled: (lockEnabled) => set({ lockEnabled }),
      setHydrated: (hydrated) => set({ hydrated }),
    }),
    {
      name: 'libro.user',
      storage: createJSONStorage(() => migratingStorage),
      partialize: (state) => ({
        name: state.name,
        photoUri: state.photoUri,
        city: state.city,
        employment: state.employment,
        occupation: state.occupation,
        lockEnabled: state.lockEnabled,
      }),
      merge: (persisted, current) => {
        const stored = (persisted ?? {}) as Partial<UserState>;
        return {
          ...current,
          ...stored,
          photoUri: stored.photoUri ?? null,
          city: stored.city ?? '',
          employment: stored.employment ?? null,
          occupation: stored.occupation ?? '',
          lockEnabled: stored.lockEnabled ?? false,
        };
      },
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
