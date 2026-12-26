export type CurrencyCode = 'ARS' | 'USD';

export type MovementType = 'income' | 'expense';

export type MovementSource = 'manual' | 'file' | 'voice' | 'photo' | 'ticket' | 'statement';

export type ScheduleKind = 'month' | 'recurring' | 'installment';

export interface Movement {
  id: string;
  amount: number;
  currency: CurrencyCode;
  exchangeRate: number;
  amountArs: number;
  type: MovementType;
  categoryId: string;
  subcategoryId: string | null;
  note: string;
  merchant: string;
  occurredAt: string;
  period: string;
  schedule: ScheduleKind;
  seriesId: string | null;
  installmentIndex: number | null;
  installmentTotal: number | null;
  tagIds: string[];
  source: MovementSource;
  cardId: string | null;
}

export interface CardAccount {
  id: string;
  name: string;
  closeDay: number;
  dueDay: number;
}

export interface TagSpace {
  id: string;
  name: string;
  color: string;
  kind: 'tag' | 'space';
}

export interface Budget {
  id: string;
  period: string;
  categoryId: string | null;
  cardId: string | null;
  limitArs: number;
}

export interface BalanceSummary {
  income: number;
  expense: number;
  balance: number;
  available: number;
  currency: 'ARS';
}

export interface CaptureDraft {
  amount: string;
  currency: CurrencyCode;
  type: MovementType;
  categoryId: string;
  subcategoryId: string | null;
  note: string;
  merchant: string;
  period: string;
  schedule: ScheduleKind;
  months: number;
  installments: number;
  tagIds: string[];
  source: MovementSource;
  occurredAt: string;
  cardId: string | null;
}
