import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';

import type { Category, Movement } from '@/types';
import { isoFromDateInput } from '@/utils/dates';
import { parseAmount, toArs } from '@/utils/money';
import { createId, currentPeriod } from '@/utils/period';
import { maskSensitiveText } from '@/utils/privacy';

export interface PickedStatement {
  name: string;
  mimeType: string;
  uri: string;
  text: string;
}

function findCategoryId(categories: Category[], name: string, type: Movement['type']): string {
  const match = categories.find(
    (category) =>
      category.name.toLowerCase() === name.trim().toLowerCase() && category.kind !== (type === 'income' ? 'expense' : 'income'),
  );
  return match?.id ?? categories.find((category) => category.kind !== (type === 'income' ? 'expense' : 'income'))?.id ?? '';
}

function parseOccurredAt(value: string): string {
  const iso = isoFromDateInput(value);
  if (iso) {
    return iso;
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
}

function buildMovement(
  partial: {
    date: string;
    amount: number;
    type: Movement['type'];
    category: string;
    note: string;
    merchant: string;
    currency: Movement['currency'];
  },
  categories: Category[],
  rate: number,
): Movement {
  const exchangeRate = partial.currency === 'USD' ? rate : 1;
  const occurredAt = parseOccurredAt(partial.date);
  return {
    id: createId('imp'),
    amount: partial.amount,
    currency: partial.currency,
    exchangeRate,
    amountArs: toArs(partial.amount, partial.currency, exchangeRate),
    type: partial.type,
    categoryId: findCategoryId(categories, partial.category, partial.type),
    subcategoryId: null,
    note: maskSensitiveText(partial.note || partial.merchant || 'Importado'),
    merchant: maskSensitiveText(partial.merchant),
    occurredAt,
    period: currentPeriod(new Date(occurredAt)),
    schedule: 'month',
    seriesId: null,
    installmentIndex: null,
    installmentTotal: null,
    tagIds: [],
    source: 'statement',
    cardId: null,
  };
}

export function parseStatementText(content: string, categories: Category[], rate: number): Movement[] {
  const masked = maskSensitiveText(content);
  const lines = masked
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length === 0) {
    return [];
  }

  const delimiter = lines[0]?.includes(';') ? ';' : ',';
  const looksCsv = lines[0]?.toLowerCase().includes('fecha') || lines[0]?.toLowerCase().includes('monto');
  const rows = looksCsv ? lines.slice(1) : lines;

  return rows.flatMap((line) => {
    const cells = line.split(delimiter).map((cell) => cell.trim());
    if (cells.length >= 2 && parseAmount(cells[1] ?? '')) {
      const [date, amountText, typeText, categoryText, note, merchant, currencyText] = cells;
      const amount = parseAmount(amountText ?? '');
      if (!amount) {
        return [];
      }
      const type = typeText === 'income' || typeText === 'ingreso' ? 'income' : 'expense';
      return [
        buildMovement(
          {
            date: date ?? '',
            amount,
            type,
            category: categoryText ?? '',
            note: note ?? '',
            merchant: merchant ?? '',
            currency: currencyText === 'USD' ? 'USD' : 'ARS',
          },
          categories,
          rate,
        ),
      ];
    }

    const loose = line.match(/(\d{1,2}\/\d{1,2}\/\d{2,4}|\d{4}-\d{2}-\d{2}).*?(\d{1,3}(?:\.\d{3})*,\d{2}|\d+[.,]\d{2}|\d+)/);
    if (!loose) {
      return [];
    }
    const amount = parseAmount(loose[2] ?? '');
    if (!amount) {
      return [];
    }
    const merchant = line.replace(loose[0], '').trim() || 'Resumen';
    return [
      buildMovement(
        {
          date: loose[1] ?? '',
          amount,
          type: 'expense',
          category: '',
          note: merchant,
          merchant,
          currency: 'ARS',
        },
        categories,
        rate,
      ),
    ];
  });
}

function extractPdfText(raw: string): string {
  const chunks = raw.match(/\((?:\\.|[^\\)]){2,}\)/g) ?? [];
  return chunks
    .map((chunk) =>
      chunk
        .slice(1, -1)
        .replace(/\\n/g, '\n')
        .replace(/\\r/g, '')
        .replace(/\\\(/g, '(')
        .replace(/\\\)/g, ')')
        .replace(/\\\\/g, '\\'),
    )
    .join('\n');
}

async function readUriAsText(uri: string, mimeType: string): Promise<string> {
  if (mimeType.includes('pdf') || uri.toLowerCase().endsWith('.pdf')) {
    const raw = await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.UTF8 });
    return extractPdfText(raw) || raw;
  }
  return FileSystem.readAsStringAsync(uri);
}

export async function pickStatementFile(): Promise<PickedStatement | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['text/csv', 'text/plain', 'application/pdf', 'image/*', 'application/vnd.ms-excel'],
    copyToCacheDirectory: true,
  });
  if (result.canceled) {
    return null;
  }
  const asset = result.assets[0];
  if (!asset) {
    return null;
  }

  const mimeType = asset.mimeType ?? '';
  let text = '';
  if (asset.file && Platform.OS === 'web') {
    if (mimeType.startsWith('image/')) {
      text = '';
    } else if (mimeType.includes('pdf') || asset.name.toLowerCase().endsWith('.pdf')) {
      text = extractPdfText(await asset.file.text());
    } else {
      text = await asset.file.text();
    }
  } else if (!mimeType.startsWith('image/')) {
    text = await readUriAsText(asset.uri, mimeType);
  }

  return {
    name: asset.name,
    mimeType,
    uri: asset.uri,
    text: maskSensitiveText(text),
  };
}

export async function discardRawFile(uri: string | null): Promise<void> {
  if (!uri || Platform.OS === 'web' || uri.startsWith('blob:') || uri.startsWith('data:')) {
    return;
  }
  try {
    await FileSystem.deleteAsync(uri, { idempotent: true });
  } catch {
    // El archivo temporal puede haber sido limpiado por el sistema.
  }
}

export function emptyImportItem(categories: Category[], rate: number): Movement {
  return buildMovement(
    {
      date: new Date().toISOString(),
      amount: 0,
      type: 'expense',
      category: '',
      note: 'Ítem para revisar',
      merchant: '',
      currency: 'ARS',
    },
    categories,
    rate,
  );
}
