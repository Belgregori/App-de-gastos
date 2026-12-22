export function currentPeriod(date: Date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function shiftPeriod(period: string, delta: number): string {
  const [yearText, monthText] = period.split('-');
  const date = new Date(Number(yearText), Number(monthText) - 1 + delta, 1);
  return currentPeriod(date);
}

export function periodLabel(period: string): string {
  const [yearText, monthText] = period.split('-');
  const date = new Date(Number(yearText), Number(monthText) - 1, 1);
  return new Intl.DateTimeFormat('es-AR', { month: 'long', year: 'numeric' }).format(date);
}

export function daysLeftInPeriod(period: string, today: Date = new Date()): number {
  const [yearText, monthText] = period.split('-');
  const end = new Date(Number(yearText), Number(monthText), 0);
  if (currentPeriod(today) !== period) {
    return 0;
  }
  return Math.max(0, end.getDate() - today.getDate());
}

export function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
