import {
  ChartColumn,
  House,
  List,
  Plus,
  Settings,
  SlidersHorizontal,
} from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { usePathname, useRouter } from 'expo-router';

import { AppText } from '@/components/ui/AppText';
import { useThemeTokens } from '@/theme/ThemeProvider';

const MOBILE_ITEMS = [
  { href: '/', label: 'Resumen', icon: House },
  { href: '/capture', label: 'Cargar', icon: Plus },
  { href: '/movements', label: 'Lista', icon: List },
  { href: '/analysis', label: 'Análisis', icon: ChartColumn },
  { href: '/more', label: 'Más', icon: SlidersHorizontal },
] as const;

const DESKTOP_ITEMS = [
  ...MOBILE_ITEMS,
  { href: '/budgets', label: 'Presupuesto', icon: ChartColumn },
  { href: '/organize', label: 'Organizar', icon: List },
  { href: '/profile', label: 'Perfil', icon: Settings },
] as const;

export function NavItems({ direction }: { direction: 'row' | 'column' }) {
  const theme = useThemeTokens();
  const pathname = usePathname();
  const router = useRouter();
  const items = direction === 'row' ? MOBILE_ITEMS : DESKTOP_ITEMS;

  return (
    <View style={[styles.list, direction === 'row' ? styles.row : styles.column]}>
      {items.map((item) => {
        const active = pathname === item.href || (item.href === '/profile' && pathname.startsWith('/profile'));
        const Icon = item.icon;
        const color = active ? theme.accent : theme.muted;

        return (
          <Pressable
            key={item.href}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            onPress={() => router.push(item.href)}
            style={[styles.item, direction === 'row' ? styles.rowItem : styles.columnItem]}
          >
            <Icon size={18} color={color} strokeWidth={1.5} />
            <AppText variant="caption" style={{ color }}>
              {item.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  column: {
    flexDirection: 'column',
  },
  item: {
    alignItems: 'center',
    gap: 6,
  },
  rowItem: {
    flex: 1,
    paddingVertical: 10,
  },
  columnItem: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    paddingVertical: 10,
    gap: 10,
  },
});
