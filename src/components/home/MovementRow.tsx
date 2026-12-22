import { StyleSheet, View } from 'react-native';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react-native';

import { Amount } from '@/components/ui/Amount';
import { AppText } from '@/components/ui/AppText';
import { getCategoryName } from '@/data/mock';
import { useThemeTokens } from '@/theme/ThemeProvider';
import type { Movement } from '@/types';
import { formatMovementDate } from '@/utils/format';

export function MovementRow({ movement }: { movement: Movement }) {
  const theme = useThemeTokens();
  const Icon = movement.type === 'income' ? ArrowDownLeft : ArrowUpRight;

  return (
    <View style={styles.row}>
      <View style={styles.meta}>
        <Icon size={16} color={theme.muted} strokeWidth={1.5} />
        <View style={styles.copy}>
          <AppText>{movement.note}</AppText>
          <AppText variant="caption" tone="muted">
            {getCategoryName(movement.categoryId)} · {formatMovementDate(movement.occurredAt)}
          </AppText>
        </View>
      </View>
      <Amount value={movement.amount} type={movement.type} />
    </View>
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
