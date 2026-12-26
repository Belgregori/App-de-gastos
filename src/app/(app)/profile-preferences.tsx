import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemeControls } from '@/components/settings/ThemeControls';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Divider } from '@/components/ui/Divider';
import { Screen } from '@/components/ui/Screen';
import { getBiometricCapability, type BiometricCapability } from '@/services/biometrics';
import { useThemeStore } from '@/store/themeStore';

export default function ProfilePreferencesScreen() {
  const resetTheme = useThemeStore((state) => state.resetTheme);
  const [biometrics, setBiometrics] = useState<BiometricCapability | null>(null);

  useEffect(() => {
    void getBiometricCapability().then(setBiometrics);
  }, []);

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="label" tone="muted">
          Perfil
        </AppText>
        <AppText variant="title">Preferencias</AppText>
        <AppText tone="muted">Acá cambiás los colores de Libro.</AppText>
      </View>
      <ThemeControls />
      <Button label="Restablecer colores" variant="ghost" onPress={resetTheme} />
      <Divider />
      <View style={styles.block}>
        <AppText variant="label" tone="muted">
          Seguridad
        </AppText>
        <AppText>El desbloqueo biométrico queda preparado para una próxima fase.</AppText>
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
