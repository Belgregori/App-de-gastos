import type { BalanceSummary, Budget, Category, Movement } from '@/types';
import { daysLeftInPeriod, shiftPeriod } from '@/utils/period';

export function movementsInPeriod(movements: Movement[], period: string): Movement[] {
  return movements.filter((movement) => movement.period === period);
}

export function summarizePeriod(movements: Movement[], period: string): BalanceSummary {
  const scoped = movementsInPeriod(movements, period);
  const income = scoped.filter((item) => item.type === 'income').reduce((total, item) => total + item.amountArs, 0);
  const expense = scoped.filter((item) => item.type === 'expense').reduce((total, item) => total + item.amountArs, 0);
  return {
    income,
    expense,
    balance: income - expense,
    available: income - expense,
    currency: 'ARS',
  };
}

export function categoryTotals(movements: Movement[], period: string, categories: Category[]) {
  const expenses = movementsInPeriod(movements, period).filter((item) => item.type === 'expense');
  return categories
    .filter((category) => category.kind !== 'income')
    .map((category) => ({
      category,
      total: expenses.filter((item) => item.categoryId === category.id).reduce((sum, item) => sum + item.amountArs, 0),
    }))
    .filter((item) => item.total > 0)
    .sort((a, b) => b.total - a.total);
}

export function monthEvolution(movements: Movement[], period: string, span = 6) {
  return Array.from({ length: span }, (_, index) => {
    const current = shiftPeriod(period, index - (span - 1));
    const summary = summarizePeriod(movements, current);
    return { period: current, ...summary };
  });
}

export function topMerchants(movements: Movement[], period: string, limit = 5) {
  const totals = new Map<string, number>();
  movementsInPeriod(movements, period)
    .filter((item) => item.type === 'expense')
    .forEach((item) => {
      const key = item.merchant.trim() || item.note;
      totals.set(key, (totals.get(key) ?? 0) + item.amountArs);
    });
  return [...totals.entries()]
    .map(([name, total]) => ({ name, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, limit);
}

export function detectAntExpenses(movements: Movement[], period: string) {
  return movementsInPeriod(movements, period).filter(
    (item) => item.type === 'expense' && item.amountArs > 0 && item.amountArs <= 8000,
  );
}

export function detectSubscriptions(movements: Movement[]) {
  const groups = new Map<string, Movement[]>();
  movements
    .filter((item) => item.type === 'expense')
    .forEach((item) => {
      const key = (item.merchant || item.note).toLowerCase();
      groups.set(key, [...(groups.get(key) ?? []), item]);
    });

  return [...groups.entries()]
    .filter(([, items]) => items.length >= 2 || items.some((item) => item.schedule === 'recurring'))
    .map(([name, items]) => ({
      name: items[0]?.merchant || items[0]?.note || name,
      count: items.length,
      total: items.reduce((sum, item) => sum + item.amountArs, 0),
    }))
    .sort((a, b) => b.total - a.total);
}

export function budgetStatus(budgets: Budget[], movements: Movement[], period: string) {
  return budgets
    .filter((budget) => budget.period === period)
    .map((budget) => {
      const spent = movementsInPeriod(movements, period)
        .filter(
          (item) =>
            item.type === 'expense' &&
            (budget.categoryId ? item.categoryId === budget.categoryId : true) &&
            (budget.cardId ? item.cardId === budget.cardId : true),
        )
        .reduce((sum, item) => sum + item.amountArs, 0);
      const ratio = budget.limitArs === 0 ? 0 : spent / budget.limitArs;
      return {
        budget,
        spent,
        remaining: budget.limitArs - spent,
        ratio,
        alert: ratio >= 0.8,
        exceeded: ratio >= 1,
      };
    });
}

export function projectedAvailable(summary: BalanceSummary, period: string): number {
  const daysLeft = daysLeftInPeriod(period);
  if (daysLeft <= 0) {
    return summary.available;
  }
  return summary.available;
}
