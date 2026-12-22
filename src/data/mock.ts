import type { BalanceSummary, Category, Movement } from '@/types';

export const MOCK_CATEGORIES: Category[] = [
  { id: 'salary', name: 'Sueldo', kind: 'income' },
  { id: 'rent', name: 'Vivienda', kind: 'expense' },
  { id: 'food', name: 'Alimentos', kind: 'expense' },
  { id: 'transport', name: 'Transporte', kind: 'expense' },
  { id: 'services', name: 'Servicios', kind: 'expense' },
  { id: 'leisure', name: 'Ocio', kind: 'expense' },
  { id: 'health', name: 'Salud', kind: 'expense' },
];

export const MOCK_MOVEMENTS: Movement[] = [
  {
    id: 'm1',
    amount: 850000,
    type: 'income',
    categoryId: 'salary',
    note: 'Sueldo diciembre',
    occurredAt: '2026-12-01T09:00:00.000-03:00',
  },
  {
    id: 'm2',
    amount: 280000,
    type: 'expense',
    categoryId: 'rent',
    note: 'Alquiler departamento',
    occurredAt: '2026-12-02T11:20:00.000-03:00',
  },
  {
    id: 'm3',
    amount: 42350.5,
    type: 'expense',
    categoryId: 'food',
    note: 'Coto Palermo',
    occurredAt: '2026-12-18T19:42:00.000-03:00',
  },
  {
    id: 'm4',
    amount: 8500,
    type: 'expense',
    categoryId: 'transport',
    note: 'Carga SUBE',
    occurredAt: '2026-12-19T08:15:00.000-03:00',
  },
  {
    id: 'm5',
    amount: 7999,
    type: 'expense',
    categoryId: 'services',
    note: 'Netflix',
    occurredAt: '2026-12-20T07:00:00.000-03:00',
  },
  {
    id: 'm6',
    amount: 3200,
    type: 'expense',
    categoryId: 'leisure',
    note: 'Café Martínez',
    occurredAt: '2026-12-21T17:10:00.000-03:00',
  },
  {
    id: 'm7',
    amount: 18640,
    type: 'expense',
    categoryId: 'health',
    note: 'Farmacia del Pueblo',
    occurredAt: '2026-12-22T12:05:00.000-03:00',
  },
];

export function getCategoryName(categoryId: string): string {
  return MOCK_CATEGORIES.find((category) => category.id === categoryId)?.name ?? 'Sin categoría';
}

export function getBalanceSummary(movements: Movement[] = MOCK_MOVEMENTS): BalanceSummary {
  const income = movements
    .filter((movement) => movement.type === 'income')
    .reduce((total, movement) => total + movement.amount, 0);
  const expense = movements
    .filter((movement) => movement.type === 'expense')
    .reduce((total, movement) => total + movement.amount, 0);

  return {
    income,
    expense,
    balance: income - expense,
    currency: 'ARS',
  };
}

export function getRecentMovements(limit = 6): Movement[] {
  return [...MOCK_MOVEMENTS]
    .sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime())
    .slice(0, limit);
}
