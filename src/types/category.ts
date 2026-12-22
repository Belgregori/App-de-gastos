export type CategoryKind = 'income' | 'expense' | 'both';

export interface Subcategory {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface Category {
  id: string;
  name: string;
  kind: CategoryKind;
  icon: string;
  color: string;
  subcategories: Subcategory[];
}
