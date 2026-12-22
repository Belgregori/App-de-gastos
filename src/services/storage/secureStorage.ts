import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { webSecureDelete, webSecureGet, webSecureSet } from './webSecureStorage';

const memoryFallback = new Map<string, string>();

async function withFallback<T>(operation: () => Promise<T>, fallback: () => T): Promise<T> {
  try {
    return await operation();
  } catch {
    return fallback();
  }
}

export async function secureGet(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return withFallback(
      () => webSecureGet(key),
      () => memoryFallback.get(key) ?? null,
    );
  }

  return SecureStore.getItemAsync(key);
}

export async function secureSet(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    await withFallback(
      async () => {
        await webSecureSet(key, value);
      },
      () => {
        memoryFallback.set(key, value);
      },
    );
    return;
  }

  await SecureStore.setItemAsync(key, value);
}

export async function secureDelete(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    await withFallback(
      async () => {
        await webSecureDelete(key);
      },
      () => {
        memoryFallback.delete(key);
      },
    );
    return;
  }

  await SecureStore.deleteItemAsync(key);
}
