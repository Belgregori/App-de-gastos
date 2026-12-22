const HEX_COLOR = /^#([0-9A-Fa-f]{6})$/;

export function isHexColor(value: string): boolean {
  return HEX_COLOR.test(value.trim());
}

export function normalizeHex(value: string): string | null {
  const trimmed = value.trim();
  const withHash = trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
  return isHexColor(withHash) ? withHash.toUpperCase() : null;
}

function channel(hex: string, start: number): number {
  return Number.parseInt(hex.slice(start, start + 2), 16);
}

export function relativeLuminance(hex: string): number {
  const normalized = normalizeHex(hex);
  if (!normalized) {
    return 0;
  }

  const rgb = [channel(normalized, 1), channel(normalized, 3), channel(normalized, 5)].map((value) => {
    const scaled = value / 255;
    return scaled <= 0.03928 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

export function isDarkColor(hex: string): boolean {
  return relativeLuminance(hex) < 0.42;
}

export function contrastText(hex: string): string {
  return isDarkColor(hex) ? '#F6F3EC' : '#141414';
}

export function contrastRatio(foreground: string, background: string): number {
  const first = relativeLuminance(foreground);
  const second = relativeLuminance(background);
  const lighter = Math.max(first, second);
  const darker = Math.min(first, second);
  return (lighter + 0.05) / (darker + 0.05);
}

export function ensureContrast(foreground: string, background: string, minimum = 4.5): string {
  if (contrastRatio(foreground, background) >= minimum) {
    return foreground;
  }
  return contrastText(background);
}

export function mixHex(base: string, overlay: string, amount: number): string {
  const from = normalizeHex(base);
  const to = normalizeHex(overlay);
  if (!from || !to) {
    return base;
  }

  const mix = (start: number) => {
    const a = channel(from, start);
    const b = channel(to, start);
    return Math.round(a + (b - a) * amount)
      .toString(16)
      .padStart(2, '0');
  };

  return `#${mix(1)}${mix(3)}${mix(5)}`.toUpperCase();
}
