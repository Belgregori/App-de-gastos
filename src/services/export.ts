import * as FileSystem from 'expo-file-system/legacy';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import type { Category, Movement } from '@/types';
import { formatARS } from '@/utils/format';
import { periodLabel } from '@/utils/period';

function csvEscape(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

export function buildCsv(movements: Movement[], categories: Category[]): string {
  const header = 'fecha,periodo,tipo,monto,moneda,monto_ars,categoria,comercio,nota,origen';
  const rows = movements.map((movement) => {
    const category = categories.find((item) => item.id === movement.categoryId)?.name ?? '';
    return [
      movement.occurredAt,
      movement.period,
      movement.type,
      String(movement.amount),
      movement.currency,
      String(movement.amountArs),
      csvEscape(category),
      csvEscape(movement.merchant),
      csvEscape(movement.note),
      movement.source,
    ].join(',');
  });
  return [header, ...rows].join('\n');
}

export function buildPdfHtml(movements: Movement[], categories: Category[], period: string): string {
  const rows = movements
    .map((movement) => {
      const category = categories.find((item) => item.id === movement.categoryId)?.name ?? '';
      return `<tr><td>${movement.period}</td><td>${movement.type}</td><td>${formatARS(movement.amountArs)}</td><td>${category}</td><td>${movement.note}</td></tr>`;
    })
    .join('');

  return `<html><body style="font-family: Georgia, serif; padding: 24px;">
    <h1>Libro</h1>
    <p>Historial hasta ${periodLabel(period)}</p>
    <table border="1" cellpadding="6" cellspacing="0" width="100%">
      <thead><tr><th>Período</th><th>Tipo</th><th>Monto</th><th>Categoría</th><th>Nota</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </body></html>`;
}

async function shareOrDownload(filename: string, content: string, mime: string) {
  if (Platform.OS === 'web') {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    return;
  }

  const path = `${FileSystem.cacheDirectory}${filename}`;
  await FileSystem.writeAsStringAsync(path, content);
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(path);
  }
}

export async function exportCsv(movements: Movement[], categories: Category[]) {
  await shareOrDownload('libro-movimientos.csv', buildCsv(movements, categories), 'text/csv');
}

export async function exportTextFile(filename: string, content: string, mime: string) {
  await shareOrDownload(filename, content, mime);
}

export async function exportPdf(movements: Movement[], categories: Category[], period: string) {
  const html = buildPdfHtml(movements, categories, period);
  if (Platform.OS === 'web') {
    await Print.printAsync({ html });
    return;
  }
  const file = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri);
  }
}
