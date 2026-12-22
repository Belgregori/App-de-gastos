import { createContext, useContext, useMemo, type ReactNode } from 'react';

import { useThemeStore } from '@/store/themeStore';
import type { ThemeTokens } from '@/types';

import { resolveTheme } from './tokens';

const ThemeContext = createContext<ThemeTokens | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const mode = useThemeStore((state) => state.mode);
  const accent = useThemeStore((state) => state.accent);
  const background = useThemeStore((state) => state.background);
  const surface = useThemeStore((state) => state.surface);

  const tokens = useMemo(
    () => resolveTheme({ mode, accent, background, surface }),
    [mode, accent, background, surface],
  );

  return <ThemeContext.Provider value={tokens}>{children}</ThemeContext.Provider>;
}

export function useThemeTokens(): ThemeTokens {
  const tokens = useContext(ThemeContext);
  if (!tokens) {
    throw new Error('useThemeTokens debe usarse dentro de ThemeProvider');
  }
  return tokens;
}
