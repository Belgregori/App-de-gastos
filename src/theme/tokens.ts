import type { ThemePreferences, ThemeTokens } from '@/types';

import { contrastText, isDarkColor, mixHex } from './color';

export const DEFAULT_ACCENT = '#1F4A3A';

export const LIGHT_BACKGROUND = '#F6F3EC';
export const LIGHT_SURFACE = '#FFFCF6';
export const DARK_BACKGROUND = '#111110';
export const DARK_SURFACE = '#1A1917';

export const DEFAULT_THEME: ThemePreferences = {
  mode: 'light',
  accent: DEFAULT_ACCENT,
  background: LIGHT_BACKGROUND,
  surface: LIGHT_SURFACE,
};

export const ACCENT_SWATCHES = ['#1F4A3A', '#8C3A2F', '#1F3A5F', '#3D3A32', '#B4532A', '#0F5C6B'] as const;

export const BACKGROUND_SWATCHES = ['#F6F3EC', '#F4F1EA', '#EEF1F4', '#F7F7F5', '#111110', '#161513'] as const;

export const SURFACE_SWATCHES = ['#FFFCF6', '#FFFFFF', '#F3F0E8', '#1A1917', '#22211E', '#2A2824'] as const;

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
  const background =
    preferences.mode === 'dark'
      ? DARK_BACKGROUND
      : preferences.mode === 'light'
        ? LIGHT_BACKGROUND
        : preferences.background;
  const surface =
    preferences.mode === 'dark'
      ? DARK_SURFACE
      : preferences.mode === 'light'
        ? LIGHT_SURFACE
        : preferences.surface;
  const dark = isDarkColor(background);

  return {
    mode: preferences.mode,
    background,
    surface,
    text: dark ? '#F3F0E8' : '#141414',
    muted: dark ? '#A39E93' : '#6B675F',
    line: dark ? mixHex(background, '#F3F0E8', 0.16) : mixHex(background, '#141414', 0.16),
    accent,
    accentText: contrastText(accent),
    danger: dark ? '#E07A6A' : '#8C3A2F',
    success: dark ? '#7DAB8E' : '#1F4A3A',
    overlay: dark ? 'rgba(0,0,0,0.45)' : 'rgba(20,20,20,0.08)',
  };
}
