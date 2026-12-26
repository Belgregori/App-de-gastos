import { type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useResponsive } from '@/hooks/useResponsive';
import { useUserStore } from '@/store/userStore';
import { layout } from '@/theme/tokens';
import { useThemeTokens } from '@/theme/ThemeProvider';

import { AppText } from '../ui/AppText';
import { AppHeader } from './AppHeader';
import { NavItems } from './NavItems';

export function AppShell({ children }: { children: ReactNode }) {
  const theme = useThemeTokens();
  const { isDesktop } = useResponsive();
  const insets = useSafeAreaInsets();
  const name = useUserStore((state) => state.name);

  return (
    <View style={[styles.root, { flexDirection: isDesktop ? 'row' : 'column' }]}>
      {isDesktop ? (
        <View
          style={[
            styles.sidebar,
            {
              width: layout.sidebarWidth,
              borderRightColor: theme.line,
              paddingTop: insets.top + 28,
              paddingBottom: insets.bottom + 24,
            },
          ]}
        >
          <View style={styles.brand}>
            <AppText variant="title">Libro</AppText>
            <AppText variant="caption" tone="muted">
              {name ?? 'Tu cuaderno'}
            </AppText>
          </View>
          <NavItems direction="column" />
        </View>
      ) : null}

      <View style={styles.main}>
        <AppHeader />
        <View style={[styles.content, { maxWidth: layout.contentMaxWidth }]}>{children}</View>
      </View>

      {!isDesktop ? (
        <View
          style={[
            styles.bottom,
            {
              borderTopColor: theme.line,
              backgroundColor: 'transparent',
              paddingBottom: Math.max(insets.bottom, 8),
            },
          ]}
        >
          <NavItems direction="row" />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  sidebar: {
    borderRightWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 24,
    gap: 36,
  },
  brand: {
    gap: 4,
  },
  main: {
    flex: 1,
    alignItems: 'center',
  },
  content: {
    flex: 1,
    width: '100%',
  },
  bottom: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 4,
  },
});
