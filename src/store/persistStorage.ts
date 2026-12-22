import type { StateStorage } from 'zustand/middleware';

import { secureDelete, secureGet, secureSet } from '@/services/storage/secureStorage';

export const secureStateStorage: StateStorage = {
  getItem: async (name) => secureGet(name),
  setItem: async (name, value) => {
    await secureSet(name, value);
  },
  removeItem: async (name) => {
    await secureDelete(name);
  },
};
