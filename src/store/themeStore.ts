import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { clampHaloIntensity, getDarkBackdropPreset } from '@/theme/backdrops';
import { normalizeHex } from '@/theme/color';
import { DEFAULT_THEME, LIGHT_BACKGROUND, LIGHT_SURFACE } from '@/theme/tokens';
import type { DarkBackdropId, ThemeMode, ThemePreferences } from '@/types';

import { secureStateStorage } from './persistStorage';

interface ThemeState extends ThemePreferences {
  hydrated: boolean;
  setMode: (mode: ThemeMode) => void;
  setAccent: (accent: string) => void;
  setBackground: (background: string) => void;
  setSurface: (surface: string) => void;
  setDarkPreset: (preset: DarkBackdropId) => void;
  setHaloIntensity: (intensity: number) => void;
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
      setMode: (mode) => {
        if (mode === 'dark') {
          const preset = getDarkBackdropPreset(get().darkPreset);
          set({ mode, background: preset.base, surface: preset.surface });
          return;
        }
        if (mode === 'light') {
          set({ mode, background: LIGHT_BACKGROUND, surface: LIGHT_SURFACE });
          return;
        }
        set({ mode });
      },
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
      setDarkPreset: (darkPreset) => {
        const preset = getDarkBackdropPreset(darkPreset);
        set({
          darkPreset,
          mode: get().mode === 'light' ? 'dark' : get().mode,
          background: preset.base,
          surface: preset.surface,
        });
      },
      setHaloIntensity: (intensity) => set({ haloIntensity: clampHaloIntensity(intensity) }),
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
        darkPreset: state.darkPreset,
        haloIntensity: state.haloIntensity,
      }),
      merge: (persisted, current) => {
        const stored = (persisted ?? {}) as Partial<ThemePreferences>;
        return {
          ...current,
          ...stored,
          darkPreset: stored.darkPreset ?? current.darkPreset,
          haloIntensity: clampHaloIntensity(stored.haloIntensity ?? current.haloIntensity),
        };
      },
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
