import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { PeriodSwitcher } from '@/components/PeriodSwitcher';
import { Amount } from '@/components/ui/Amount';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { ChoiceRow } from '@/components/ui/ChoiceRow';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { useLedgerStore } from '@/store/ledgerStore';
import { budgetStatus } from '@/utils/insights';
import { parseAmount } from '@/utils/money';
import { createId } from '@/utils/period';

export default function BudgetsScreen() {
  const period = useLedgerStore((state) => state.period);
  const movements = useLedgerStore((state) => state.movements);
  const categories = useLedgerStore((state) => state.categories);
  const budgets = useLedgerStore((state) => state.budgets);
  const cards = useLedgerStore((state) => state.cards);
  const upsertBudget = useLedgerStore((state) => state.upsertBudget);
  const [categoryId, setCategoryId] = useState('');
  const [cardId, setCardId] = useState('');
  const [limit, setLimit] = useState('');
  const statuses = budgetStatus(budgets, movements, period);

  const save = () => {
    const amount = parseAmount(limit);
    if (!amount) {
      return;
    }
    upsertBudget({
      id: createId('budget'),
      period,
      categoryId: categoryId || null,
      cardId: cardId || null,
      limitArs: amount,
    });
    setLimit('');
  };

  return (
    <Screen>
      <AppText variant="label" tone="muted">
        Presupuesto
      </AppText>
      <AppText variant="title">Topes y avisos</AppText>
      <PeriodSwitcher />
      {statuses.map((item) => (
        <View key={item.budget.id} style={styles.block}>
          <AppText>
            {[
              item.budget.categoryId
                ? categories.find((category) => category.id === item.budget.categoryId)?.name
                : 'Tope mensual',
              item.budget.cardId ? cards.find((card) => card.id === item.budget.cardId)?.name : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </AppText>
          <Amount value={item.spent} type="expense" />
          <AppText variant="caption" tone={item.exceeded ? 'danger' : item.alert ? 'accent' : 'muted'}>
            {item.exceeded
              ? 'Ya superaste el tope.'
              : item.alert
                ? 'Estás cerca del tope.'
                : `Quedan ${item.remaining.toFixed(0)} ARS`}
          </AppText>
        </View>
      ))}
      <ChoiceRow
        label="Categoría"
        value={categoryId}
        options={[{ id: '', label: 'Todo el mes' }, ...categories.filter((item) => item.kind !== 'income').map((item) => ({ id: item.id, label: item.name }))]}
        onChange={setCategoryId}
      />
      <ChoiceRow
        label="Tarjeta"
        value={cardId}
        options={[{ id: '', label: 'Todas' }, ...cards.map((card) => ({ id: card.id, label: card.name }))]}
        onChange={setCardId}
      />
      <TextField label="Tope en ARS" value={limit} onChangeText={setLimit} keyboardType="decimal-pad" />
      <Button label="Guardar tope" onPress={save} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: 6,
  },
});
