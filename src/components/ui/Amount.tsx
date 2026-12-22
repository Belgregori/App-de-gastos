import { AppText } from './AppText';
import { formatARS, formatUSD } from '@/utils/format';
import type { CurrencyCode, MovementType } from '@/types';

interface AmountProps {
  value: number;
  type?: MovementType | 'balance';
  size?: 'display' | 'title' | 'body';
  currency?: CurrencyCode;
}

export function Amount({ value, type = 'balance', size = 'body', currency = 'ARS' }: AmountProps) {
  const prefix = type === 'expense' ? '−' : type === 'income' ? '+' : '';
  const formattedValue = currency === 'USD' ? formatUSD(Math.abs(value)) : formatARS(type === 'balance' ? value : Math.abs(value));
  const formatted = type === 'balance' ? formattedValue : `${prefix}${formattedValue}`;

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
