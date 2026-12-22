import { House, Settings } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { usePathname, useRouter } from 'expo-router';

import { AppText } from '@/components/ui/AppText';
import { useThemeTokens } from '@/theme/ThemeProvider';

const ITEMS = [
  { href: '/', label: 'Resumen', icon: House },
  { href: '/settings', label: 'Perfil', icon: Settings },
] as const;

export function NavItems({ direction }: { direction: 'row' | 'column' }) {
  const theme = useThemeTokens();
  const pathname = usePathname();
  const router = useRouter();

  return (
    <View style={[styles.list, direction === 'row' ? styles.row : styles.column]}>
      {ITEMS.map((item) => {
        const active = pathname === item.href;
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
