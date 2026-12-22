export type ThemeMode = 'light' | 'dark' | 'custom';

export type DarkBackdropId = 'carbon-bordo' | 'noche-azul' | 'ciruela' | 'tinta-grano';

export interface BackdropLayer {
  color: string;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  opacity: number;
}

export interface BackdropTokens {
  id: DarkBackdropId | 'custom-dark';
  base: string;
  edge: string;
  layers: BackdropLayer[];
  grain: number;
  spark: number;
}

export interface ThemePreferences {
  mode: ThemeMode;
  accent: string;
  background: string;
  surface: string;
  darkPreset: DarkBackdropId;
  haloIntensity: number;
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
  atmospheric: boolean;
  haloIntensity: number;
  backdrop: BackdropTokens | null;
}
