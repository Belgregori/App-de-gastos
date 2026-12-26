import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { DEFAULT_EXCHANGE_RATE, SEED_BUDGETS, SEED_CATEGORIES, SEED_MOVEMENTS, SEED_TAGS } from '@/data/seed';
import type { Budget, CaptureDraft, Category, CurrencyCode, Movement, TagSpace } from '@/types';
import { isoFromDateInput, todayDateInput } from '@/utils/dates';
import { toArs } from '@/utils/money';
import { createId, currentPeriod, shiftPeriod } from '@/utils/period';

interface LedgerState {
  hydrated: boolean;
  period: string;
  exchangeRateUsd: number;
  movements: Movement[];
  categories: Category[];
  tags: TagSpace[];
  budgets: Budget[];
  setHydrated: (hydrated: boolean) => void;
  setPeriod: (period: string) => void;
  setExchangeRateUsd: (rate: number) => void;
  addFromDraft: (draft: CaptureDraft) => void;
  updateMovement: (id: string, patch: Partial<Movement>) => void;
  removeMovement: (id: string) => void;
  removeSeries: (seriesId: string) => void;
  upsertCategory: (category: Category) => void;
  removeCategory: (id: string) => void;
  upsertTag: (tag: TagSpace) => void;
  removeTag: (id: string) => void;
  upsertBudget: (budget: Budget) => void;
  importMovements: (movements: Movement[]) => void;
}

function buildMovements(draft: CaptureDraft, rate: number): Movement[] {
  const total = Number(draft.amount);
  const exchangeRate = draft.currency === 'USD' ? rate : 1;
  const seriesId = draft.schedule === 'month' ? null : createId('series');
  const count =
    draft.schedule === 'recurring' ? Math.max(1, draft.months) : draft.schedule === 'installment' ? Math.max(1, draft.installments) : 1;
  const baseInstallment = draft.schedule === 'installment' ? Math.round((total / count) * 100) / 100 : total;

  return Array.from({ length: count }, (_, index) => {
    const amount =
      draft.schedule === 'installment' && index === count - 1
        ? Math.round((total - baseInstallment * (count - 1)) * 100) / 100
        : baseInstallment;
    const amountArs = toArs(amount, draft.currency, exchangeRate);

    return {
      id: createId('mov'),
      amount,
      currency: draft.currency,
      exchangeRate,
      amountArs,
      type: draft.type,
      categoryId: draft.categoryId,
      subcategoryId: draft.subcategoryId,
      note: draft.note.trim() || draft.merchant.trim() || 'Movimiento',
      merchant: draft.merchant.trim(),
      occurredAt: isoFromDateInput(draft.occurredAt) ?? new Date().toISOString(),
      period: shiftPeriod(draft.period, index),
      schedule: draft.schedule,
      seriesId,
      installmentIndex: draft.schedule === 'installment' ? index + 1 : null,
      installmentTotal: draft.schedule === 'installment' ? count : null,
      tagIds: draft.tagIds,
      source: draft.source,
    };
  });
}

export const useLedgerStore = create<LedgerState>()(
  persist(
    (set, get) => ({
      hydrated: false,
      period: currentPeriod(),
      exchangeRateUsd: DEFAULT_EXCHANGE_RATE,
      movements: SEED_MOVEMENTS,
      categories: SEED_CATEGORIES,
      tags: SEED_TAGS,
      budgets: SEED_BUDGETS,
      setHydrated: (hydrated) => set({ hydrated }),
      setPeriod: (period) => set({ period }),
      setExchangeRateUsd: (rate) => set({ exchangeRateUsd: rate }),
      addFromDraft: (draft) => set({ movements: [...buildMovements(draft, get().exchangeRateUsd), ...get().movements] }),
      updateMovement: (id, patch) =>
        set({
          movements: get().movements.map((movement) => {
            if (movement.id !== id) {
              return movement;
            }
            const next = { ...movement, ...patch };
            const exchangeRate = next.currency === 'USD' ? next.exchangeRate || get().exchangeRateUsd : 1;
            return {
              ...next,
              exchangeRate,
              amountArs: toArs(next.amount, next.currency, exchangeRate),
            };
          }),
        }),
      removeMovement: (id) => set({ movements: get().movements.filter((movement) => movement.id !== id) }),
      removeSeries: (seriesId) => set({ movements: get().movements.filter((movement) => movement.seriesId !== seriesId) }),
      upsertCategory: (category) => {
        const exists = get().categories.some((item) => item.id === category.id);
        set({
          categories: exists
            ? get().categories.map((item) => (item.id === category.id ? category : item))
            : [...get().categories, category],
        });
      },
      removeCategory: (id) => set({ categories: get().categories.filter((category) => category.id !== id) }),
      upsertTag: (tag) => {
        const exists = get().tags.some((item) => item.id === tag.id);
        set({
          tags: exists ? get().tags.map((item) => (item.id === tag.id ? tag : item)) : [...get().tags, tag],
        });
      },
      removeTag: (id) => set({ tags: get().tags.filter((tag) => tag.id !== id) }),
      upsertBudget: (budget) => {
        const exists = get().budgets.some((item) => item.id === budget.id);
        set({
          budgets: exists ? get().budgets.map((item) => (item.id === budget.id ? budget : item)) : [...get().budgets, budget],
        });
      },
      importMovements: (movements) => set({ movements: [...movements, ...get().movements] }),
    }),
    {
      name: 'libro.ledger',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        period: state.period,
        exchangeRateUsd: state.exchangeRateUsd,
        movements: state.movements,
        categories: state.categories,
        tags: state.tags,
        budgets: state.budgets,
      }),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          useLedgerStore.setState({ hydrated: true });
          return;
        }
        state?.setHydrated(true);
      },
    },
  ),
);

export function emptyDraft(period: string, type: CaptureDraft['type'] = 'expense'): CaptureDraft {
  return {
    amount: '',
    currency: 'ARS' as CurrencyCode,
    type,
    categoryId: '',
    subcategoryId: null,
    note: '',
    merchant: '',
    period,
    schedule: 'month',
    months: 6,
    installments: 3,
    tagIds: [],
    source: 'manual',
    occurredAt: todayDateInput(),
  };
}
