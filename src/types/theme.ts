export type ThemeMode = 'light' | 'dark' | 'custom';

export interface ThemePreferences {
  mode: ThemeMode;
  accent: string;
  background: string;
  surface: string;
}

export interface ThemeTokens {
  mode: ThemeMode;
  background: string;
  surface: string;
  text: string;
  muted: string;
  line: string;
  accent: string;
  accentText: string;
  danger: string;
  success: string;
  overlay: string;
}
