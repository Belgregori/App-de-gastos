import { Link, Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useThemeTokens } from '@/theme/ThemeProvider';

export default function NotFoundScreen() {
  const theme = useThemeTokens();

  return (
    <>
      <Stack.Screen options={{ title: 'No encontrado', headerShown: false }} />
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <AppText variant="title">Esta página no existe.</AppText>
        <Link href="/">
          <AppText tone="accent">Volver al resumen</AppText>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'flex-start',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
});
