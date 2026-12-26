import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemeControls } from '@/components/settings/ThemeControls';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Divider } from '@/components/ui/Divider';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { getBiometricCapability, type BiometricCapability } from '@/services/biometrics';
import { clearLockPin, hasLockPin, saveLockPin, verifyLockPin } from '@/services/lock';
import { useLockStore } from '@/store/lockStore';
import { useThemeStore } from '@/store/themeStore';
import { useUserStore } from '@/store/userStore';

export default function ProfilePreferencesScreen() {
  const resetTheme = useThemeStore((state) => state.resetTheme);
  const lockEnabled = useUserStore((state) => state.lockEnabled);
  const setLockEnabled = useUserStore((state) => state.setLockEnabled);
  const setUnlocked = useLockStore((state) => state.setUnlocked);
  const [biometrics, setBiometrics] = useState<BiometricCapability | null>(null);
  const [pin, setPin] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void getBiometricCapability().then(setBiometrics);
  }, []);

  const enableLock = async () => {
    try {
      await saveLockPin(pin);
      setLockEnabled(true);
      setUnlocked(true);
      setPin('');
      setError(null);
      setStatus('El bloqueo quedó activo. Al abrir Libro vas a necesitar huella o PIN.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'No se pudo guardar el PIN.');
    }
  };

  const disableLock = async () => {
    const pinReady = await hasLockPin();
    if (pinReady && !(await verifyLockPin(pin))) {
      setError('Ingresá el PIN actual para desactivar el bloqueo.');
      return;
    }
    await clearLockPin();
    setLockEnabled(false);
    setUnlocked(true);
    setPin('');
    setError(null);
    setStatus('El bloqueo quedó desactivado.');
  };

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
        <AppText>
          {lockEnabled
            ? 'El bloqueo al abrir está activo.'
            : 'Podés pedir huella o PIN cada vez que se abre Libro.'}
        </AppText>
        <AppText variant="caption" tone="muted">
          {biometrics?.available
            ? 'Este dispositivo puede usar huella o rostro. En la web se usa PIN.'
            : (biometrics?.reason ?? 'Revisando disponibilidad biométrica…')}
        </AppText>
        <TextField label="PIN de 4 a 8 números" value={pin} onChangeText={setPin} keyboardType="number-pad" secureTextEntry />
        {lockEnabled ? (
          <Button label="Desactivar bloqueo" variant="ghost" onPress={() => void disableLock()} />
        ) : (
          <Button label="Activar bloqueo" onPress={() => void enableLock()} />
        )}
        {error ? (
          <AppText variant="caption" tone="danger">
            {error}
          </AppText>
        ) : null}
        {status ? (
          <AppText variant="caption" tone="muted">
            {status}
          </AppText>
        ) : null}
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
