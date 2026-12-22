import { StyleSheet, View } from 'react-native';

import { PeriodSwitcher } from '@/components/PeriodSwitcher';
import { Amount } from '@/components/ui/Amount';
import { AppText } from '@/components/ui/AppText';
import { Divider } from '@/components/ui/Divider';
import { Screen } from '@/components/ui/Screen';
import { useLedgerStore } from '@/store/ledgerStore';
import { useThemeTokens } from '@/theme/ThemeProvider';
import {
  categoryTotals,
  detectAntExpenses,
  detectSubscriptions,
  monthEvolution,
  summarizePeriod,
  topMerchants,
} from '@/utils/insights';
import { daysLeftInPeriod, periodLabel } from '@/utils/period';

function Bar({ value, max, color }: { value: number; max: number; color: string }) {
  const width = max <= 0 ? 0 : Math.max(4, (value / max) * 100);
  return (
    <View style={styles.barTrack}>
      <View style={[styles.barFill, { width: `${width}%`, backgroundColor: color }]} />
    </View>
  );
}

export default function AnalysisScreen() {
  const theme = useThemeTokens();
  const period = useLedgerStore((state) => state.period);
  const movements = useLedgerStore((state) => state.movements);
  const categories = useLedgerStore((state) => state.categories);
  const summary = summarizePeriod(movements, period);
  const categoriesData = categoryTotals(movements, period, categories);
  const evolution = monthEvolution(movements, period);
  const merchants = topMerchants(movements, period);
  const ants = detectAntExpenses(movements, period);
  const subscriptions = detectSubscriptions(movements);
  const maxCategory = categoriesData[0]?.total ?? 0;
  const maxMonth = Math.max(...evolution.map((item) => Math.max(item.income, item.expense)), 1);

  return (
    <Screen>
      <AppText variant="label" tone="muted">
        Análisis
      </AppText>
      <AppText variant="title">Para decidir este mes</AppText>
      <PeriodSwitcher />

      <View style={styles.block}>
        <AppText variant="caption" tone="muted">
          Saldo real · quedan {daysLeftInPeriod(period)} días
        </AppText>
        <Amount value={summary.available} size="title" />
        <AppText>
          Ingresos <Amount value={summary.income} type="income" /> · Gastos <Amount value={summary.expense} type="expense" />
        </AppText>
      </View>

      <Divider />
      <AppText variant="label" tone="muted">
        Distribución por categoría
      </AppText>
      {categoriesData.map((item) => (
        <View key={item.category.id} style={styles.block}>
          <View style={styles.row}>
            <AppText>{item.category.name}</AppText>
            <Amount value={item.total} type="expense" />
          </View>
          <Bar value={item.total} max={maxCategory} color={item.category.color} />
        </View>
      ))}

      <Divider />
      <AppText variant="label" tone="muted">
        Evolución mes a mes
      </AppText>
      {evolution.map((item) => (
        <View key={item.period} style={styles.block}>
          <AppText variant="caption">{periodLabel(item.period)}</AppText>
          <Bar value={item.income} max={maxMonth} color={theme.success} />
          <Bar value={item.expense} max={maxMonth} color={theme.danger} />
        </View>
      ))}

      <Divider />
      <AppText variant="label" tone="muted">
        Top de comercios
      </AppText>
      {merchants.map((item) => (
        <View key={item.name} style={styles.row}>
          <AppText>{item.name}</AppText>
          <Amount value={item.total} type="expense" />
        </View>
      ))}

      <Divider />
      <AppText variant="label" tone="muted">
        Gastos hormiga y suscripciones
      </AppText>
      <AppText>
        {ants.length} gastos chicos · {subscriptions.length} cargos repetidos
      </AppText>
      {subscriptions.slice(0, 4).map((item) => (
        <View key={item.name} style={styles.row}>
          <AppText>{item.name}</AppText>
          <Amount value={item.total} type="expense" />
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  barTrack: {
    height: 6,
    backgroundColor: 'transparent',
  },
  barFill: {
    height: 6,
  },
});
