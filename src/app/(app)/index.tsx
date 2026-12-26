import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { FileUp, Plus } from 'lucide-react-native';

import { MovementList } from '@/components/home/MovementList';
import { Amount } from '@/components/ui/Amount';
import { AppText } from '@/components/ui/AppText';
import { Divider } from '@/components/ui/Divider';
import { Screen } from '@/components/ui/Screen';
import { useLedgerStore } from '@/store/ledgerStore';
import { useUserStore } from '@/store/userStore';
import { useThemeTokens } from '@/theme/ThemeProvider';
import { formatLongDate, greetingForHour } from '@/utils/format';
import {
  cardStatementSummary,
  daysUntil,
  formatDueDate,
  lastClosedStatementPeriod,
  monthConsumption,
} from '@/utils/cards';
import { budgetStatus, movementsInPeriod, summarizePeriod } from '@/utils/insights';
import { periodLabel } from '@/utils/period';

export default function HomeScreen() {
  const router = useRouter();
  const theme = useThemeTokens();
  const name = useUserStore((state) => state.name);
  const period = useLedgerStore((state) => state.period);
  const movements = useLedgerStore((state) => state.movements);
  const cards = useLedgerStore((state) => state.cards);
  const budgets = useLedgerStore((state) => state.budgets);
  const categories = useLedgerStore((state) => state.categories);
  const summary = summarizePeriod(movements, period);
  const consumption = monthConsumption(movements, period);
  const dueCards = cards.map((card) => {
    const closed = cardStatementSummary(card, movements, lastClosedStatementPeriod(card));
    return { ...closed, remaining: daysUntil(closed.dueDate) };
  });
  const amountDue = dueCards.reduce((total, item) => total + item.due, 0);
  const dueAlerts = dueCards.filter((item) => item.due > 0 && item.remaining <= 5);
  const budgetAlerts = budgetStatus(budgets, movements, period).filter((item) => item.alert);
  const recent = movementsInPeriod(movements, period)
    .slice()
    .sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime())
    .slice(0, 6);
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
        <AppText variant="caption" tone="muted">
          {periodLabel(period)}
        </AppText>
      </View>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cargar gasto"
          onPress={() => router.push('/capture')}
          style={[styles.action, { backgroundColor: theme.accent }]}
        >
          <Plus size={18} color={theme.accentText} strokeWidth={1.6} />
          <AppText tone="inverse">Cargar gasto</AppText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cargar archivo"
          onPress={() => router.push('/capture?mode=file')}
          style={[styles.action, { borderColor: theme.line, borderWidth: StyleSheet.hairlineWidth }]}
        >
          <FileUp size={18} color={theme.text} strokeWidth={1.6} />
          <AppText>Cargar archivo</AppText>
        </Pressable>
      </View>

      <View style={styles.balance}>
        <AppText variant="label" tone="muted">
          Disponible del período
        </AppText>
        <Amount value={summary.available} size="display" />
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

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Ver tarjetas y vencimientos"
        onPress={() => router.push('/cards')}
        style={styles.cards}
      >
        <View style={styles.totalItem}>
          <AppText variant="caption" tone="muted">
            Consumo del mes
          </AppText>
          <Amount value={consumption} type="expense" />
        </View>
        <View style={[styles.rule, { backgroundColor: theme.line }]} />
        <View style={styles.totalItem}>
          <AppText variant="caption" tone="muted">
            Saldo a pagar al cierre
          </AppText>
          <Amount value={amountDue} type="expense" />
        </View>
      </Pressable>

      {dueAlerts.map((item) => (
        <AppText key={item.card.id} variant="caption" tone="danger">
          {item.card.name}: vence el {formatDueDate(item.dueDate)}
          {item.remaining < 0 ? ' · el pago está vencido' : item.remaining === 0 ? ' · vence hoy' : ` · en ${item.remaining} días`}
        </AppText>
      ))}
      {budgetAlerts.map((item) => (
        <Pressable
          key={item.budget.id}
          accessibilityRole="button"
          accessibilityLabel="Ver presupuesto"
          onPress={() => router.push('/budgets')}
        >
          <AppText variant="caption" tone={item.exceeded ? 'danger' : 'accent'}>
            {item.budget.categoryId
              ? categories.find((category) => category.id === item.budget.categoryId)?.name
              : 'Tope mensual'}
            {item.budget.cardId ? ` · ${cards.find((card) => card.id === item.budget.cardId)?.name}` : ''}
            {item.exceeded ? ': ya superaste el tope.' : ': estás cerca del tope.'}
          </AppText>
        </Pressable>
      ))}

      <Divider />
      <MovementList movements={recent} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 8,
  },
  actions: {
    gap: 10,
  },
  action: {
    minHeight: 48,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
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
  },
  cards: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 20,
  },
});
