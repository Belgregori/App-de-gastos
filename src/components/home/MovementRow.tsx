import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react-native';

import { Amount } from '@/components/ui/Amount';
import { AppText } from '@/components/ui/AppText';
import { useLedgerStore } from '@/store/ledgerStore';
import { useThemeTokens } from '@/theme/ThemeProvider';
import type { Movement } from '@/types';
import { formatMovementDate } from '@/utils/format';

export function MovementRow({ movement }: { movement: Movement }) {
  const theme = useThemeTokens();
  const router = useRouter();
  const categories = useLedgerStore((state) => state.categories);
  const cards = useLedgerStore((state) => state.cards);
  const card = cards.find((item) => item.id === movement.cardId);
  const category = categories.find((item) => item.id === movement.categoryId);
  const subcategory = category?.subcategories.find((item) => item.id === movement.subcategoryId);
  const Icon = movement.type === 'income' ? ArrowDownLeft : ArrowUpRight;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Ver ${movement.note}`}
      onPress={() => router.push({ pathname: '/movement/[id]', params: { id: movement.id } })}
      style={styles.row}
    >
      <View style={styles.meta}>
        <Icon size={16} color={category?.color ?? theme.muted} strokeWidth={1.5} />
        <View style={styles.copy}>
          <AppText>{movement.note}</AppText>
          <AppText variant="caption" tone="muted">
            {category?.name ?? 'Sin categoría'}
            {subcategory ? ` · ${subcategory.name}` : ''} · {formatMovementDate(movement.occurredAt)}
            {movement.currency === 'USD' ? ' · USD' : ''}
            {movement.installmentIndex && movement.installmentTotal
              ? ` · ${movement.installmentIndex}/${movement.installmentTotal}`
              : ''}
            {card ? ` · ${card.name}` : ''}
          </AppText>
        </View>
      </View>
      <Amount value={movement.amountArs} type={movement.type} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 14,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  copy: {
    flex: 1,
    gap: 2,
  },
});
