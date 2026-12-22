import type { BackdropTokens, DarkBackdropId } from '@/types';

export interface DarkBackdropPreset extends BackdropTokens {
  id: DarkBackdropId;
  name: string;
  surface: string;
}

export const DEFAULT_DARK_PRESET: DarkBackdropId = 'carbon-bordo';
export const DEFAULT_HALO_INTENSITY = 0.78;

export const DARK_BACKDROP_PRESETS: DarkBackdropPreset[] = [
  {
    id: 'carbon-bordo',
    name: 'Carbón-Bordó',
    base: '#12100F',
    edge: '#0C0B0A',
    surface: '#1C1917',
    grain: 0.045,
    spark: 0.07,
    layers: [
      { color: '#3A221F', cx: 0.48, cy: 0.38, rx: 0.78, ry: 0.62, opacity: 0.78 },
      { color: '#4A2824', cx: 0.62, cy: 0.28, rx: 0.5, ry: 0.4, opacity: 0.52 },
      { color: '#241816', cx: 0.28, cy: 0.72, rx: 0.6, ry: 0.48, opacity: 0.5 },
    ],
  },
  {
    id: 'noche-azul',
    name: 'Noche-Azul',
    base: '#101218',
    edge: '#0B0D12',
    surface: '#181B22',
    grain: 0.04,
    spark: 0.06,
    layers: [
      { color: '#1E2C40', cx: 0.5, cy: 0.34, rx: 0.8, ry: 0.64, opacity: 0.8 },
      { color: '#2A3C56', cx: 0.36, cy: 0.22, rx: 0.46, ry: 0.36, opacity: 0.5 },
      { color: '#18202C', cx: 0.74, cy: 0.7, rx: 0.54, ry: 0.46, opacity: 0.52 },
    ],
  },
  {
    id: 'ciruela',
    name: 'Ciruela Oscuro',
    base: '#121014',
    edge: '#0C0B0E',
    surface: '#1C181E',
    grain: 0.042,
    spark: 0.065,
    layers: [
      { color: '#322838', cx: 0.52, cy: 0.36, rx: 0.76, ry: 0.6, opacity: 0.76 },
      { color: '#3E3044', cx: 0.66, cy: 0.24, rx: 0.44, ry: 0.34, opacity: 0.48 },
      { color: '#221C26', cx: 0.3, cy: 0.74, rx: 0.58, ry: 0.48, opacity: 0.5 },
    ],
  },
  {
    id: 'tinta-grano',
    name: 'Tinta-Grano',
    base: '#12110F',
    edge: '#0D0C0B',
    surface: '#1B1A17',
    grain: 0.07,
    spark: 0.05,
    layers: [
      { color: '#26231F', cx: 0.5, cy: 0.42, rx: 0.82, ry: 0.68, opacity: 0.7 },
      { color: '#312C27', cx: 0.4, cy: 0.3, rx: 0.42, ry: 0.34, opacity: 0.42 },
      { color: '#1C1A18', cx: 0.7, cy: 0.76, rx: 0.52, ry: 0.44, opacity: 0.46 },
    ],
  },
];

export function getDarkBackdropPreset(id: DarkBackdropId): DarkBackdropPreset {
  return DARK_BACKDROP_PRESETS.find((preset) => preset.id === id) ?? DARK_BACKDROP_PRESETS[0];
}

export function clampHaloIntensity(value: number): number {
  if (!Number.isFinite(value)) {
    return DEFAULT_HALO_INTENSITY;
  }
  return Math.min(1, Math.max(0.18, value));
}

export function deriveCustomDarkBackdrop(background: string): BackdropTokens {
  return {
    id: 'custom-dark',
    base: background,
    edge: background,
    grain: 0.05,
    spark: 0.055,
    layers: [
      { color: background, cx: 0.5, cy: 0.38, rx: 0.74, ry: 0.6, opacity: 0.2 },
      { color: '#2A1A18', cx: 0.64, cy: 0.26, rx: 0.42, ry: 0.34, opacity: 0.22 },
      { color: '#1A2433', cx: 0.3, cy: 0.7, rx: 0.5, ry: 0.42, opacity: 0.18 },
    ],
  };
}
