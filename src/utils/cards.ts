import type { CardAccount, Movement } from '@/types';
import { dateFromIso } from '@/utils/dates';
import { currentPeriod, shiftPeriod } from '@/utils/period';

export function statementPeriodForDate(isoDate: string, closeDay: number): string {
  const date = dateFromIso(isoDate);
  const period = currentPeriod(date);
  return date.getDate() > closeDay ? shiftPeriod(period, 1) : period;
}

export function dueDateForStatement(statementPeriod: string, dueDay: number): Date {
  const payPeriod = shiftPeriod(statementPeriod, 1);
  const [yearText, monthText] = payPeriod.split('-');
  const year = Number(yearText);
  const month = Number(monthText);
  const lastDay = new Date(year, month, 0).getDate();
  return new Date(year, month - 1, Math.min(dueDay, lastDay), 12, 0, 0);
}

export function cardStatementSummary(card: CardAccount, movements: Movement[], statementPeriod: string) {
  const items = movements.filter(
    (movement) =>
      movement.cardId === card.id &&
      movement.type === 'expense' &&
      statementPeriodForDate(movement.occurredAt, card.closeDay) === statementPeriod,
  );
  const due = items.reduce((total, item) => total + item.amountArs, 0);
  const dueDate = dueDateForStatement(statementPeriod, card.dueDay);
  return { card, items, due, dueDate, statementPeriod };
}

export function lastClosedStatementPeriod(card: CardAccount, today: Date = new Date()): string {
  const period = currentPeriod(today);
  return today.getDate() > card.closeDay ? period : shiftPeriod(period, -1);
}

export function openStatementPeriod(card: CardAccount, today: Date = new Date()): string {
  return shiftPeriod(lastClosedStatementPeriod(card, today), 1);
}

export function monthConsumption(movements: Movement[], period: string): number {
  return movements
    .filter((movement) => movement.period === period && movement.type === 'expense')
    .reduce((total, movement) => total + movement.amountArs, 0);
}

export function formatDueDate(date: Date): string {
  return new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long' }).format(date);
}

export function daysUntil(date: Date, today: Date = new Date()): number {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const end = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((end.getTime() - start.getTime()) / 86400000);
}
