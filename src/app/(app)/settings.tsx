import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemeControls } from '@/components/settings/ThemeControls';
import { Button } from '@/components/ui/Button';
import { AppText } from '@/components/ui/AppText';
import { Divider } from '@/components/ui/Divider';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { getBiometricCapability, type BiometricCapability } from '@/services/biometrics';
import { useThemeStore } from '@/store/themeStore';
import { useUserStore } from '@/store/userStore';
import { sanitizeDisplayName, validateDisplayName } from '@/utils/validation';

export default function SettingsScreen() {
  const storedName = useUserStore((state) => state.name) ?? '';
  const setName = useUserStore((state) => state.setName);
  const resetTheme = useThemeStore((state) => state.resetTheme);
  const [name, setNameDraft] = useState(storedName);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [biometrics, setBiometrics] = useState<BiometricCapability | null>(null);

  useEffect(() => {
    setNameDraft(storedName);
  }, [storedName]);

  useEffect(() => {
    void getBiometricCapability().then(setBiometrics);
  }, []);

  const saveName = () => {
    const nextError = validateDisplayName(name);
    if (nextError) {
      setError(nextError);
      setSaved(false);
      return;
    }
    setName(sanitizeDisplayName(name));
    setSaved(true);
  };

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="label" tone="muted">
          Perfil
        </AppText>
        <AppText variant="title">Tu nombre y tus colores</AppText>
      </View>

      <View style={styles.block}>
        <TextField
          label="Nombre"
          value={name}
          onChangeText={(value) => {
            setNameDraft(value);
            setError(null);
            setSaved(false);
          }}
          autoCapitalize="words"
          error={error}
        />
        <Button label="Guardar nombre" onPress={saveName} />
        {saved ? (
          <AppText variant="caption" tone="muted">
            El saludo ya usa este nombre.
          </AppText>
        ) : null}
      </View>

      <Divider />
      <ThemeControls />
      <Button label="Restablecer colores" variant="ghost" onPress={resetTheme} />

      <Divider />
      <View style={styles.block}>
        <AppText variant="label" tone="muted">
          Seguridad
        </AppText>
        <AppText>
          El desbloqueo biométrico queda preparado para una próxima fase.
        </AppText>
        <AppText variant="caption" tone="muted">
          {biometrics?.available
            ? 'Este dispositivo puede usar huella o rostro.'
            : (biometrics?.reason ?? 'Revisando disponibilidad biométrica…')}
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 8,
  },
  block: {
    gap: 14,
  },
});
