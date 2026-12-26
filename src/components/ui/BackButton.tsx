import { Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';

import { useThemeTokens } from '@/theme/ThemeProvider';

import { AppText } from './AppText';

export function BackButton() {
  const theme = useThemeTokens();
  const router = useRouter();

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/');
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Volver a la pantalla anterior"
      onPress={goBack}
      style={styles.button}
    >
      <ChevronLeft size={18} color={theme.accent} strokeWidth={1.6} />
      <AppText variant="caption" tone="accent">
        Volver
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    minHeight: 32,
  },
});
