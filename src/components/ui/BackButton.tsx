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
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: theme.surface,
          borderColor: theme.text,
          opacity: pressed ? 0.72 : 1,
        },
      ]}
    >
      <ChevronLeft size={20} color={theme.text} strokeWidth={1.8} />
      <AppText variant="body" tone="text">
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
    gap: 4,
    minHeight: 40,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
