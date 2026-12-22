import { StyleSheet, View } from 'react-native';

import { MovementList } from '@/components/home/MovementList';
import { Amount } from '@/components/ui/Amount';
import { AppText } from '@/components/ui/AppText';
import { Divider } from '@/components/ui/Divider';
import { Screen } from '@/components/ui/Screen';
import { getBalanceSummary, getRecentMovements } from '@/data/mock';
import { useUserStore } from '@/store/userStore';
import { useThemeTokens } from '@/theme/ThemeProvider';
import { formatLongDate, greetingForHour } from '@/utils/format';

export default function HomeScreen() {
  const name = useUserStore((state) => state.name);
  const theme = useThemeTokens();
  const summary = getBalanceSummary();
  const movements = getRecentMovements();
  const greeting = greetingForHour(new Date().getHours());

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="caption" tone="muted">
          {formatLongDate()}
        </AppText>
        <AppText variant="title">
          {greeting}, {name}
        </AppText>
      </View>

      <View style={styles.balance}>
        <AppText variant="label" tone="muted">
          Balance del mes
        </AppText>
        <Amount value={summary.balance} size="display" />
      </View>

      <View style={styles.totals}>
        <View style={styles.totalItem}>
          <AppText variant="caption" tone="muted">
            Ingresos
          </AppText>
          <Amount value={summary.income} type="income" />
        </View>
        <View style={[styles.rule, { backgroundColor: theme.line }]} />
        <View style={styles.totalItem}>
          <AppText variant="caption" tone="muted">
            Gastos
          </AppText>
          <Amount value={summary.expense} type="expense" />
        </View>
      </View>

      <Divider />
      <MovementList movements={movements} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 8,
  },
  balance: {
    gap: 8,
  },
  totals: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 20,
  },
  totalItem: {
    flex: 1,
    gap: 6,
  },
  rule: {
    width: StyleSheet.hairlineWidth,
    backgroundColor: 'transparent',
  },
});
