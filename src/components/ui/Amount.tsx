import { AppText } from './AppText';
import { formatARS } from '@/utils/format';
import type { MovementType } from '@/types';

interface AmountProps {
  value: number;
  type?: MovementType | 'balance';
  size?: 'display' | 'title' | 'body';
}

export function Amount({ value, type = 'balance', size = 'body' }: AmountProps) {
  const prefix = type === 'expense' ? '−' : type === 'income' ? '+' : '';
  const formatted = type === 'balance' ? formatARS(value) : `${prefix}${formatARS(Math.abs(value))}`;

  return (
    <AppText
      variant={size}
      tabular
      tone={type === 'expense' ? 'text' : type === 'income' ? 'success' : 'text'}
      style={size === 'display' ? { fontSize: 44, lineHeight: 50 } : undefined}
    >
      {formatted}
    </AppText>
  );
}
