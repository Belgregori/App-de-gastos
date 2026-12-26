import * as DocumentPicker from 'expo-document-picker';
import { Platform } from 'react-native';

import type { Budget, CardAccount, Category, Movement, TagSpace } from '@/types';

export interface LedgerBackup {
  version: 1;
  exportedAt: string;
  exchangeRateUsd: number;
  movements: Movement[];
  categories: Category[];
  tags: TagSpace[];
  budgets: Budget[];
  cards: CardAccount[];
}

interface EncryptedBackup {
  version: 1;
  kind: 'libro-encrypted';
  salt: string;
  iv: string;
  data: string;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
}

function base64ToBytes(value: string): Uint8Array {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

function asBufferSource(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

function getSubtle(): SubtleCrypto {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error('Este entorno no permite cifrar el respaldo.');
  }
  return subtle;
}

async function deriveKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const subtle = getSubtle();
  const material = await subtle.importKey('raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveKey']);
  return subtle.deriveKey(
    { name: 'PBKDF2', salt: asBufferSource(salt), iterations: 120000, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export function buildBackup(payload: Omit<LedgerBackup, 'version' | 'exportedAt'>): LedgerBackup {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    ...payload,
  };
}

export async function encryptBackup(backup: LedgerBackup, passphrase: string): Promise<string> {
  if (passphrase.trim().length < 6) {
    throw new Error('La clave del respaldo necesita al menos 6 caracteres.');
  }
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(passphrase, salt);
  const encoded = new TextEncoder().encode(JSON.stringify(backup));
  const cipher = await getSubtle().encrypt({ name: 'AES-GCM', iv }, key, encoded);
  const packed: EncryptedBackup = {
    version: 1,
    kind: 'libro-encrypted',
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    data: bytesToBase64(new Uint8Array(cipher)),
  };
  return JSON.stringify(packed);
}

export async function decryptBackup(raw: string, passphrase: string): Promise<LedgerBackup> {
  const parsed = JSON.parse(raw) as EncryptedBackup | LedgerBackup;
  if ('kind' in parsed && parsed.kind === 'libro-encrypted') {
    const key = await deriveKey(passphrase, base64ToBytes(parsed.salt));
    const plain = await getSubtle().decrypt(
      { name: 'AES-GCM', iv: asBufferSource(base64ToBytes(parsed.iv)) },
      key,
      asBufferSource(base64ToBytes(parsed.data)),
    );
    return JSON.parse(new TextDecoder().decode(plain)) as LedgerBackup;
  }
  return parsed as LedgerBackup;
}

export async function pickBackupFile(): Promise<string | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['application/json', 'text/plain'],
    copyToCacheDirectory: true,
  });
  if (result.canceled) {
    return null;
  }
  const asset = result.assets[0];
  if (!asset) {
    return null;
  }
  if (asset.file && Platform.OS === 'web') {
    return asset.file.text();
  }
  const response = await fetch(asset.uri);
  return response.text();
}
