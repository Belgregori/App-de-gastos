import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { getBiometricCapability } from '@/services/biometrics';
import { unlockWithBiometrics, verifyLockPin } from '@/services/lock';
import { useLockStore } from '@/store/lockStore';
import { useThemeTokens } from '@/theme/ThemeProvider';

export function LockScreen() {
  const theme = useThemeTokens();
  const setUnlocked = useLockStore((state) => state.setUnlocked);
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [biometricReady, setBiometricReady] = useState(false);

  useEffect(() => {
    void getBiometricCapability().then((capability) => setBiometricReady(capability.available));
  }, []);

  const unlockPin = async () => {
    const ok = await verifyLockPin(pin);
    if (!ok) {
      setError('El PIN no coincide.');
      return;
    }
    setUnlocked(true);
  };

  return (
    <View style={[styles.wrap, { backgroundColor: theme.background }]}>
      <AppText variant="label" tone="muted">
        Libro
      </AppText>
      <AppText variant="title">Desbloqueá para entrar</AppText>
      {biometricReady ? (
        <Button
          label="Usar huella o PIN del sistema"
          onPress={() => {
            void unlockWithBiometrics().then((ok) => {
              if (ok) {
                setUnlocked(true);
              }
            });
          }}
        />
      ) : null}
      <TextField label="PIN" value={pin} onChangeText={setPin} keyboardType="number-pad" secureTextEntry />
      <Button label="Entrar" onPress={() => void unlockPin()} />
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 16,
  },
});
