import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

import type { CaptureDraft, Category, Movement } from '@/types';
import { parseAmount, toArs } from '@/utils/money';
import { createId, currentPeriod } from '@/utils/period';

export interface ParsedVoice {
  amount: string;
  note: string;
  type: CaptureDraft['type'];
}

export function parseVoiceTranscript(transcript: string): ParsedVoice {
  const text = transcript.trim().toLowerCase();
  const amountMatch = text.match(/(\d+[.,]?\d*)/);
  const type = text.includes('ingreso') || text.includes('sueldo') || text.includes('cobr') ? 'income' : 'expense';
  return {
    amount: amountMatch?.[1]?.replace(',', '.') ?? '',
    note: transcript.trim(),
    type,
  };
}

export async function listenOnce(): Promise<string> {
  if (Platform.OS !== 'web') {
    throw new Error('La carga por voz está disponible en la versión web. En el teléfono podés dictar con el teclado.');
  }

  const SpeechRecognition = (
    globalThis as typeof globalThis & {
      webkitSpeechRecognition?: new () => {
        lang: string;
        start: () => void;
        onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
      };
    }
  ).webkitSpeechRecognition;

  if (!SpeechRecognition) {
    throw new Error('Este navegador no permite dictado.');
  }

  return new Promise((resolve, reject) => {
    const recognition = new SpeechRecognition();
    recognition.lang = 'es-AR';
    recognition.onresult = (event) => {
      resolve(event.results[0]?.[0]?.transcript ?? '');
    };
    recognition.onerror = () => reject(new Error('No se pudo escuchar el dictado.'));
    recognition.start();
  });
}

export async function pickExpenseImage(): Promise<string | null> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    throw new Error('Necesitamos permiso para leer fotos o tickets.');
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.7,
  });
  if (result.canceled) {
    return null;
  }
  return result.assets[0]?.uri ?? null;
}

export async function pickExpenseFile(): Promise<string | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['text/csv', 'text/plain', 'application/vnd.ms-excel'],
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
  return FileSystem.readAsStringAsync(asset.uri);
}

function findCategoryId(categories: Category[], name: string, type: CaptureDraft['type']): string {
  const match = categories.find(
    (category) => category.name.toLowerCase() === name.trim().toLowerCase() && category.kind !== (type === 'income' ? 'expense' : 'income'),
  );
  return match?.id ?? categories.find((category) => category.kind !== (type === 'income' ? 'expense' : 'income'))?.id ?? '';
}

export function parseExpenseCsv(content: string, categories: Category[], rate: number): Movement[] {
  const lines = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    return [];
  }

  return lines.slice(1).flatMap((line) => {
    const [date, amountText, typeText, categoryText, note, merchant, currencyText] = line.split(',').map((cell) => cell.trim());
    const amount = parseAmount(amountText ?? '');
    if (!amount) {
      return [];
    }
    const type = typeText === 'income' || typeText === 'ingreso' ? 'income' : 'expense';
    const currency = currencyText === 'USD' ? 'USD' : 'ARS';
    const exchangeRate = currency === 'USD' ? rate : 1;
    const occurredAt = date ? new Date(date).toISOString() : new Date().toISOString();
    return [
      {
        id: createId('imp'),
        amount,
        currency,
        exchangeRate,
        amountArs: toArs(amount, currency, exchangeRate),
        type,
        categoryId: findCategoryId(categories, categoryText ?? '', type),
        subcategoryId: null,
        note: note || merchant || 'Importado',
        merchant: merchant ?? '',
        occurredAt,
        period: currentPeriod(new Date(occurredAt)),
        schedule: 'month',
        seriesId: null,
        installmentIndex: null,
        installmentTotal: null,
        tagIds: [],
        source: 'file',
        cardId: null,
      } satisfies Movement,
    ];
  });
}
