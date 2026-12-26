export function todayDateInput(date: Date = new Date()): string {
  return formatDateInput(date);
}

export function formatDateInput(date: Date): string {
  return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
}

export function parseDateInput(value: string): Date | null {
  const match = value.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) {
    return null;
  }
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(year, month - 1, day, 12, 0, 0);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }
  return date;
}

export function dateFromIso(isoDate: string): Date {
  if (/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    const [year, month, day] = isoDate.split('-').map(Number);
    return new Date(year, month - 1, day, 12, 0, 0);
  }
  return new Date(isoDate);
}

export function dateInputFromIso(isoDate: string): string {
  return formatDateInput(dateFromIso(isoDate));
}

export function isoFromDateInput(value: string): string | null {
  const date = parseDateInput(value);
  return date ? date.toISOString() : null;
}

export function formatPurchaseDate(value: string): string {
  const date = parseDateInput(value) ?? dateFromIso(value);
  return new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long' }).format(date);
}
