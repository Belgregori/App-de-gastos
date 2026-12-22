import type { CurrencyCode, Movement } from '@/types';

export function toArs(amount: number, currency: CurrencyCode, exchangeRate: number): number {
  if (currency === 'ARS') {
    return amount;
  }
  return amount * exchangeRate;
}

export function movementArs(movement: Movement): number {
  return movement.amountArs;
}

export function parseAmount(value: string): number | null {
  const normalized = value.trim().replace(/\./g, '').replace(',', '.');
  const amount = Number(normalized);
  if (!Number.isFinite(amount) || amount <= 0) {
    return null;
  }
  return Math.round(amount * 100) / 100;
}
