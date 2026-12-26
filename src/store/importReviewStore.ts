import { create } from 'zustand';

import type { Movement } from '@/types';

interface ImportReviewState {
  items: Movement[];
  sourceName: string;
  previewUri: string | null;
  setReview: (payload: { items: Movement[]; sourceName: string; previewUri: string | null }) => void;
  updateItem: (id: string, patch: Partial<Movement>) => void;
  removeItem: (id: string) => void;
  addItem: (item: Movement) => void;
  clear: () => void;
}

export const useImportReviewStore = create<ImportReviewState>((set, get) => ({
  items: [],
  sourceName: '',
  previewUri: null,
  setReview: ({ items, sourceName, previewUri }) => set({ items, sourceName, previewUri }),
  updateItem: (id, patch) =>
    set({
      items: get().items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }),
  removeItem: (id) => set({ items: get().items.filter((item) => item.id !== id) }),
  addItem: (item) => set({ items: [...get().items, item] }),
  clear: () => set({ items: [], sourceName: '', previewUri: null }),
}));
