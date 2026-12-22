import type { ThemePreferences, ThemeTokens } from '@/types';

import {
  clampHaloIntensity,
  DEFAULT_DARK_PRESET,
  DEFAULT_HALO_INTENSITY,
  deriveCustomDarkBackdrop,
  getDarkBackdropPreset,
} from './backdrops';
import { contrastText, ensureContrast, isDarkColor, mixHex } from './color';

export const DEFAULT_ACCENT = '#1F4A3A';

export const LIGHT_BACKGROUND = '#F6F3EC';
export const LIGHT_SURFACE = '#FFFCF6';
export const DARK_BACKGROUND = '#12100F';
export const DARK_SURFACE = '#1C1917';

export const DEFAULT_THEME: ThemePreferences = {
  mode: 'light',
  accent: DEFAULT_ACCENT,
  background: LIGHT_BACKGROUND,
  surface: LIGHT_SURFACE,
  darkPreset: DEFAULT_DARK_PRESET,
  haloIntensity: DEFAULT_HALO_INTENSITY,
};

export const ACCENT_SWATCHES = ['#1F4A3A', '#8C3A2F', '#1F3A5F', '#3D3A32', '#B4532A', '#0F5C6B'] as const;

export const BACKGROUND_SWATCHES = ['#F6F3EC', '#F4F1EA', '#EEF1F4', '#F7F7F5', '#12100F', '#101218'] as const;

export const SURFACE_SWATCHES = ['#FFFCF6', '#FFFFFF', '#F3F0E8', '#1C1917', '#181B22', '#1C181E'] as const;

export const fonts = {
  display: 'Newsreader_500Medium',
  displayRegular: 'Newsreader_400Regular',
  sans: 'IBMPlexSans_400Regular',
  sansMedium: 'IBMPlexSans_500Medium',
  sansSemi: 'IBMPlexSans_600SemiBold',
} as const;

export const layout = {
  desktopBreakpoint: 900,
  contentMaxWidth: 720,
  sidebarWidth: 228,
} as const;

export function resolveTheme(preferences: ThemePreferences): ThemeTokens {
  const accent = preferences.accent;
  const haloIntensity = clampHaloIntensity(preferences.haloIntensity);
  const preset = getDarkBackdropPreset(preferences.darkPreset);

  const background =
    preferences.mode === 'dark'
      ? preset.base
      : preferences.mode === 'light'
        ? LIGHT_BACKGROUND
        : preferences.background;
  const surface =
    preferences.mode === 'dark'
      ? preset.surface
      : preferences.mode === 'light'
        ? LIGHT_SURFACE
        : preferences.surface;
  const dark = isDarkColor(background);
  const atmospheric = preferences.mode === 'dark' || (preferences.mode === 'custom' && dark);
  const backdrop = !atmospheric
    ? null
    : preferences.mode === 'dark'
      ? preset
      : deriveCustomDarkBackdrop(background);

  const text = ensureContrast(dark ? '#F3F0E8' : '#141414', background, 7);
  const muted = ensureContrast(dark ? '#C9C2B6' : '#5F5B54', background, 4.5);

  return {
    mode: preferences.mode,
    background,
    surface,
    text,
    muted,
    line: dark ? mixHex(background, '#F3F0E8', 0.18) : mixHex(background, '#141414', 0.16),
    accent,
    accentText: contrastText(accent),
    danger: dark ? '#E07A6A' : '#8C3A2F',
    success: dark ? '#8FBA9C' : '#1F4A3A',
    overlay: dark ? 'rgba(8,7,6,0.5)' : 'rgba(20,20,20,0.08)',
    atmospheric,
    haloIntensity,
    backdrop,
  };
}
