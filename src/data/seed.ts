import type { Budget, CardAccount, Category, Movement, TagSpace } from '@/types';

export const DEFAULT_EXCHANGE_RATE = 1450;

export const SEED_CATEGORIES: Category[] = [
  {
    id: 'salary',
    name: 'Sueldo',
    kind: 'income',
    icon: 'Wallet',
    color: '#1F4A3A',
    subcategories: [{ id: 'salary-main', name: 'Haberes', icon: 'Wallet', color: '#1F4A3A' }],
  },
  {
    id: 'food',
    name: 'Alimentos',
    kind: 'expense',
    icon: 'ShoppingBasket',
    color: '#8C3A2F',
    subcategories: [
      { id: 'food-market', name: 'Supermercado', icon: 'ShoppingBasket', color: '#8C3A2F' },
      { id: 'food-delivery', name: 'Delivery', icon: 'ShoppingBasket', color: '#B4532A' },
    ],
  },
  {
    id: 'leisure',
    name: 'Salidas',
    kind: 'expense',
    icon: 'Coffee',
    color: '#B4532A',
    subcategories: [
      { id: 'leisure-cafe', name: 'Café', icon: 'Coffee', color: '#B4532A' },
      { id: 'leisure-out', name: 'Salidas', icon: 'Coffee', color: '#8C3A2F' },
    ],
  },
  {
    id: 'rent',
    name: 'Vivienda',
    kind: 'expense',
    icon: 'House',
    color: '#3D3A32',
    subcategories: [{ id: 'rent-home', name: 'Alquiler', icon: 'House', color: '#3D3A32' }],
  },
  {
    id: 'transport',
    name: 'Transporte',
    kind: 'expense',
    icon: 'Bus',
    color: '#1F3A5F',
    subcategories: [{ id: 'transport-sube', name: 'SUBE', icon: 'Bus', color: '#1F3A5F' }],
  },
  {
    id: 'services',
    name: 'Servicios',
    kind: 'expense',
    icon: 'Receipt',
    color: '#0F5C6B',
    subcategories: [{ id: 'services-stream', name: 'Suscripciones', icon: 'Repeat', color: '#0F5C6B' }],
  },
  {
    id: 'health',
    name: 'Salud',
    kind: 'expense',
    icon: 'HeartPulse',
    color: '#1F4A3A',
    subcategories: [{ id: 'health-pharma', name: 'Farmacia', icon: 'HeartPulse', color: '#1F4A3A' }],
  },
];

export const SEED_TAGS: TagSpace[] = [
  { id: 'tag-home', name: 'Casa', color: '#3D3A32', kind: 'tag' },
  { id: 'space-trip', name: 'Viaje', color: '#1F3A5F', kind: 'space' },
  { id: 'space-couple', name: 'Pareja', color: '#8C3A2F', kind: 'space' },
];

function movement(
  partial: Partial<Movement> &
    Pick<Movement, 'id' | 'amount' | 'type' | 'categoryId' | 'note' | 'occurredAt' | 'period'>,
): Movement {
  const currency = partial.currency ?? 'ARS';
  const exchangeRate = partial.exchangeRate ?? (currency === 'USD' ? DEFAULT_EXCHANGE_RATE : 1);
  return {
    subcategoryId: null,
    merchant: '',
    schedule: 'month',
    seriesId: null,
    installmentIndex: null,
    installmentTotal: null,
    tagIds: [],
    source: 'manual',
    cardId: null,
    ...partial,
    currency,
    exchangeRate,
    amountArs: currency === 'USD' ? partial.amount * exchangeRate : partial.amount,
  };
}

export const SEED_MOVEMENTS: Movement[] = [
  movement({
    id: 'm-oct-salary',
    amount: 820000,
    type: 'income',
    categoryId: 'salary',
    note: 'Sueldo octubre',
    merchant: 'Empleador',
    occurredAt: '2026-10-01T09:00:00.000-03:00',
    period: '2026-10',
  }),
  movement({
    id: 'm-nov-salary',
    amount: 835000,
    type: 'income',
    categoryId: 'salary',
    note: 'Sueldo noviembre',
    merchant: 'Empleador',
    occurredAt: '2026-11-01T09:00:00.000-03:00',
    period: '2026-11',
  }),
  movement({
    id: 'm1',
    amount: 850000,
    type: 'income',
    categoryId: 'salary',
    note: 'Sueldo diciembre',
    merchant: 'Empleador',
    occurredAt: '2026-12-01T09:00:00.000-03:00',
    period: '2026-12',
  }),
  movement({
    id: 'm2',
    amount: 280000,
    type: 'expense',
    categoryId: 'rent',
    subcategoryId: 'rent-home',
    note: 'Alquiler departamento',
    merchant: 'Alquiler',
    occurredAt: '2026-12-02T11:20:00.000-03:00',
    period: '2026-12',
    schedule: 'recurring',
    seriesId: 'series-rent',
    tagIds: ['tag-home'],
  }),
  movement({
    id: 'm3',
    amount: 42350.5,
    type: 'expense',
    categoryId: 'food',
    subcategoryId: 'food-market',
    note: 'Coto Palermo',
    merchant: 'Coto',
    occurredAt: '2026-12-18T19:42:00.000-03:00',
    period: '2026-12',
    tagIds: ['tag-home'],
    cardId: 'card-visa',
  }),
  movement({
    id: 'm4',
    amount: 8500,
    type: 'expense',
    categoryId: 'transport',
    subcategoryId: 'transport-sube',
    note: 'Carga SUBE',
    merchant: 'SUBE',
    occurredAt: '2026-12-19T08:15:00.000-03:00',
    period: '2026-12',
  }),
  movement({
    id: 'm5',
    amount: 7999,
    type: 'expense',
    categoryId: 'services',
    subcategoryId: 'services-stream',
    note: 'Netflix',
    merchant: 'Netflix',
    occurredAt: '2026-12-20T07:00:00.000-03:00',
    period: '2026-12',
    schedule: 'recurring',
    seriesId: 'series-netflix',
    cardId: 'card-visa',
  }),
  movement({
    id: 'm6',
    amount: 3200,
    type: 'expense',
    categoryId: 'leisure',
    subcategoryId: 'leisure-cafe',
    note: 'Café Martínez',
    merchant: 'Martínez',
    occurredAt: '2026-12-21T17:10:00.000-03:00',
    period: '2026-12',
    cardId: 'card-visa',
  }),
  movement({
    id: 'm7',
    amount: 18640,
    type: 'expense',
    categoryId: 'health',
    subcategoryId: 'health-pharma',
    note: 'Farmacia del Pueblo',
    merchant: 'Farmacia del Pueblo',
    occurredAt: '2026-12-22T12:05:00.000-03:00',
    period: '2026-12',
  }),
  movement({
    id: 'm-nov-coto',
    amount: 39800,
    type: 'expense',
    categoryId: 'food',
    subcategoryId: 'food-market',
    note: 'Coto noviembre',
    merchant: 'Coto',
    occurredAt: '2026-11-16T18:00:00.000-03:00',
    period: '2026-11',
  }),
  movement({
    id: 'm-usd',
    amount: 42,
    currency: 'USD',
    type: 'expense',
    categoryId: 'leisure',
    note: 'Hotel seña',
    merchant: 'Booking',
    occurredAt: '2026-12-12T12:00:00.000-03:00',
    period: '2026-12',
    tagIds: ['space-trip'],
  }),
];

export const SEED_BUDGETS: Budget[] = [
  { id: 'b-food', period: '2026-12', categoryId: 'food', cardId: null, limitArs: 180000 },
  { id: 'b-month', period: '2026-12', categoryId: null, cardId: null, limitArs: 520000 },
  { id: 'b-visa', period: '2026-12', categoryId: null, cardId: 'card-visa', limitArs: 60000 },
];

export const SEED_CARDS: CardAccount[] = [
  { id: 'card-visa', name: 'Visa', closeDay: 20, dueDay: 5 },
];
