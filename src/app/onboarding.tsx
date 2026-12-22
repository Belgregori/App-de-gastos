import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { ThemeControls } from '@/components/settings/ThemeControls';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { AppText } from '@/components/ui/AppText';
import { TextField } from '@/components/ui/TextField';
import { useUserStore } from '@/store/userStore';
import { sanitizeDisplayName, validateDisplayName } from '@/utils/validation';

export default function OnboardingScreen() {
  const router = useRouter();
  const setName = useUserStore((state) => state.setName);
  const [name, setNameDraft] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    const nextError = validateDisplayName(name);
    if (nextError) {
      setError(nextError);
      return;
    }
    setName(sanitizeDisplayName(name));
    router.replace('/');
  };

  return (
    <Screen>
      <View style={styles.hero}>
        <AppText variant="label" tone="muted">
          Libro
        </AppText>
        <AppText variant="display">Un cuaderno claro para tus gastos.</AppText>
        <AppText tone="muted">
          Elegí cómo querés que te saludemos y el color con el que vas a leer tus números.
        </AppText>
      </View>

      <TextField
        label="Tu nombre"
        value={name}
        onChangeText={(value) => {
          setNameDraft(value);
          setError(null);
        }}
        placeholder="Martina"
        autoCapitalize="words"
        error={error}
      />

      <ThemeControls />

      <Button label="Entrar al resumen" onPress={submit} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: 12,
    paddingTop: 24,
  },
});
