import * as Crypto from 'expo-crypto';

import { authenticateWithBiometrics, getBiometricCapability } from '@/services/biometrics';
import { secureDelete, secureGet, secureSet } from '@/services/storage/secureStorage';

const PIN_KEY = 'libro.lock.pin';

export async function hashPin(pin: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `libro:${pin}`);
}

export async function saveLockPin(pin: string): Promise<void> {
  if (!/^\d{4,8}$/.test(pin)) {
    throw new Error('El PIN tiene que tener entre 4 y 8 números.');
  }
  await secureSet(PIN_KEY, await hashPin(pin));
}

export async function hasLockPin(): Promise<boolean> {
  return Boolean(await secureGet(PIN_KEY));
}

export async function verifyLockPin(pin: string): Promise<boolean> {
  const stored = await secureGet(PIN_KEY);
  if (!stored) {
    return false;
  }
  return stored === (await hashPin(pin));
}

export async function clearLockPin(): Promise<void> {
  await secureDelete(PIN_KEY);
}

export async function unlockWithBiometrics(): Promise<boolean> {
  const capability = await getBiometricCapability();
  if (!capability.available) {
    return false;
  }
  return authenticateWithBiometrics('Desbloqueá Libro');
}
