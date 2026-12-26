import { dateFromIso } from '@/utils/dates';

const arsFormatter = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const usdFormatter = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat('es-AR', {
  day: '2-digit',
  month: 'short',
});

const longDateFormatter = new Intl.DateTimeFormat('es-AR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

export function formatARS(amount: number): string {
  return arsFormatter.format(amount);
}

export function formatUSD(amount: number): string {
  return usdFormatter.format(amount);
}

export function formatMovementDate(isoDate: string): string {
  return dateFormatter.format(dateFromIso(isoDate));
}

export function formatLongDate(date: Date = new Date()): string {
  return longDateFormatter.format(date);
}

export function greetingForHour(hour: number): string {
  if (hour < 12) {
    return 'Buenos días';
  }
  if (hour < 20) {
    return 'Buenas tardes';
  }
  return 'Buenas noches';
}
