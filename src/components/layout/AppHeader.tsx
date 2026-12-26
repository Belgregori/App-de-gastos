import { House } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProfileAvatar } from '@/components/profile/ProfileAvatar';
import { AppText } from '@/components/ui/AppText';
import { useThemeTokens } from '@/theme/ThemeProvider';

const MENU_ITEMS = [
  { href: '/', label: 'Inicio' },
  { href: '/capture', label: 'Cargar' },
  { href: '/movements', label: 'Lista' },
  { href: '/analysis', label: 'Análisis' },
  { href: '/more', label: 'Más' },
] as const;

export function AppHeader() {
  const theme = useThemeTokens();
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.wrap,
        {
          paddingTop: insets.top + 8,
          borderBottomColor: theme.line,
        },
      ]}
    >
      <View style={styles.bar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Inicio"
          onPress={() => router.push('/')}
          style={styles.iconButton}
        >
          <House size={20} color={theme.text} strokeWidth={1.5} />
        </Pressable>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.list}
          style={styles.listScroll}
        >
          {MENU_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Pressable
                key={item.href}
                accessibilityRole="button"
                accessibilityLabel={item.label}
                onPress={() => router.push(item.href)}
                style={styles.listItem}
              >
                <AppText variant="caption" style={{ color: active ? theme.accent : theme.muted }}>
                  {item.label}
                </AppText>
              </Pressable>
            );
          })}
        </ScrollView>

        <ProfileAvatar onPress={() => router.push('/profile')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  bar: {
    minHeight: 52,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconButton: {
    padding: 4,
  },
  listScroll: {
    flex: 1,
  },
  list: {
    alignItems: 'center',
    gap: 16,
    paddingRight: 8,
  },
  listItem: {
    paddingVertical: 8,
  },
});
