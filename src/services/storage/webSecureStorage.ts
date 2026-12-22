const DB_NAME = 'libro.secure.v1';
const KV_STORE = 'kv';
const META_STORE = 'meta';
const MASTER_KEY_ID = 'master-key';

interface EncryptedRecord {
  iv: string;
  data: string;
}

function isEncryptedRecord(value: unknown): value is EncryptedRecord {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;
  return typeof record.iv === 'string' && typeof record.data === 'string';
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

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);

    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(KV_STORE)) {
        database.createObjectStore(KV_STORE);
      }
      if (!database.objectStoreNames.contains(META_STORE)) {
        database.createObjectStore(META_STORE);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('No se pudo abrir el almacenamiento web.'));
  });
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Falló una operación de IndexedDB.'));
  });
}

async function getMasterKey(): Promise<CryptoKey> {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Web Crypto no está disponible en este navegador.');
  }

  const database = await openDatabase();
  const existing = await requestToPromise(
    database.transaction(META_STORE, 'readonly').objectStore(META_STORE).get(MASTER_KEY_ID),
  );

  if (existing instanceof CryptoKey) {
    database.close();
    return existing;
  }

  const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  await requestToPromise(database.transaction(META_STORE, 'readwrite').objectStore(META_STORE).put(key, MASTER_KEY_ID));
  database.close();
  return key;
}

export async function webSecureGet(key: string): Promise<string | null> {
  const database = await openDatabase();
  const stored = await requestToPromise(
    database.transaction(KV_STORE, 'readonly').objectStore(KV_STORE).get(key),
  );
  database.close();

  if (!isEncryptedRecord(stored)) {
    return null;
  }

  const masterKey = await getMasterKey();
  const iv = base64ToBytes(stored.iv);
  const cipher = base64ToBytes(stored.data);
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    masterKey,
    cipher as BufferSource,
  );
  return new TextDecoder().decode(plain);
}

export async function webSecureSet(key: string, value: string): Promise<void> {
  const masterKey = await getMasterKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    masterKey,
    new TextEncoder().encode(value),
  );

  const record: EncryptedRecord = {
    iv: bytesToBase64(iv),
    data: bytesToBase64(new Uint8Array(cipher)),
  };

  const database = await openDatabase();
  await requestToPromise(database.transaction(KV_STORE, 'readwrite').objectStore(KV_STORE).put(record, key));
  database.close();
}

export async function webSecureDelete(key: string): Promise<void> {
  const database = await openDatabase();
  await requestToPromise(database.transaction(KV_STORE, 'readwrite').objectStore(KV_STORE).delete(key));
  database.close();
}
