import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { DEFAULT_THEME } from '@/theme/tokens';
import { normalizeHex } from '@/theme/color';
import type { ThemeMode, ThemePreferences } from '@/types';

import { secureStateStorage } from './persistStorage';

interface ThemeState extends ThemePreferences {
  hydrated: boolean;
  setMode: (mode: ThemeMode) => void;
  setAccent: (accent: string) => void;
  setBackground: (background: string) => void;
  setSurface: (surface: string) => void;
  resetTheme: () => void;
  setHydrated: (hydrated: boolean) => void;
}

function applyHex(value: string, fallback: string): string {
  return normalizeHex(value) ?? fallback;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_THEME,
      hydrated: false,
      setMode: (mode) => set({ mode }),
      setAccent: (accent) => set({ accent: applyHex(accent, get().accent) }),
      setBackground: (background) =>
        set({
          mode: 'custom',
          background: applyHex(background, get().background),
        }),
      setSurface: (surface) =>
        set({
          mode: 'custom',
          surface: applyHex(surface, get().surface),
        }),
      resetTheme: () => set({ ...DEFAULT_THEME }),
      setHydrated: (hydrated) => set({ hydrated }),
    }),
    {
      name: 'libro.theme',
      storage: createJSONStorage(() => secureStateStorage),
      partialize: (state) => ({
        mode: state.mode,
        accent: state.accent,
        background: state.background,
        surface: state.surface,
      }),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          useThemeStore.setState({ hydrated: true });
          return;
        }
        state?.setHydrated(true);
      },
    },
  ),
);
