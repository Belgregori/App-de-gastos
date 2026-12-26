import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { DEFAULT_EXCHANGE_RATE, SEED_BUDGETS, SEED_CARDS, SEED_CATEGORIES, SEED_MOVEMENTS, SEED_TAGS } from '@/data/seed';
import type { Budget, CaptureDraft, CardAccount, Category, CurrencyCode, Movement, TagSpace } from '@/types';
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
  cards: CardAccount[];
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
  upsertCard: (card: CardAccount) => void;
  removeCard: (id: string) => void;
  importMovements: (movements: Movement[]) => void;
  replaceLedger: (payload: {
    movements: Movement[];
    categories: Category[];
    tags: TagSpace[];
    budgets: Budget[];
    cards: CardAccount[];
    exchangeRateUsd: number;
  }) => void;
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
      cardId: draft.cardId,
    };
  });
}

const SEED_CARD_BY_MOVEMENT = new Map(SEED_MOVEMENTS.map((movement) => [movement.id, movement.cardId]));

function normalizeMovement(movement: Movement): Movement {
  const cardId = movement.cardId ?? SEED_CARD_BY_MOVEMENT.get(movement.id) ?? null;
  return { ...movement, cardId };
}

function normalizeBudget(budget: Budget): Budget {
  return { ...budget, cardId: budget.cardId ?? null };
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
      cards: SEED_CARDS,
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
      upsertCard: (card) => {
        const exists = get().cards.some((item) => item.id === card.id);
        set({
          cards: exists ? get().cards.map((item) => (item.id === card.id ? card : item)) : [...get().cards, card],
        });
      },
      removeCard: (id) =>
        set({
          cards: get().cards.filter((card) => card.id !== id),
          movements: get().movements.map((movement) => (movement.cardId === id ? { ...movement, cardId: null } : movement)),
        }),
      importMovements: (movements) => set({ movements: [...movements.map(normalizeMovement), ...get().movements] }),
      replaceLedger: (payload) =>
        set({
          movements: payload.movements.map(normalizeMovement),
          categories: payload.categories,
          tags: payload.tags,
          budgets: payload.budgets.map(normalizeBudget),
          cards: payload.cards,
          exchangeRateUsd: payload.exchangeRateUsd,
        }),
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
        cards: state.cards,
      }),
      merge: (persisted, current) => {
        const stored = (persisted ?? {}) as Partial<typeof current>;
        return {
          ...current,
          ...stored,
          movements: (stored.movements ?? current.movements).map(normalizeMovement),
          budgets: (stored.budgets ?? current.budgets).map(normalizeBudget),
          cards: stored.cards ?? current.cards,
        };
      },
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
    cardId: null,
  };
}
