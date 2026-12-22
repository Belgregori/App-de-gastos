export type CurrencyCode = 'ARS';

export type MovementType = 'income' | 'expense';

export interface Movement {
  id: string;
  amount: number;
  type: MovementType;
  categoryId: string;
  note: string;
  occurredAt: string;
}

export interface BalanceSummary {
  income: number;
  expense: number;
  balance: number;
  currency: CurrencyCode;
}
