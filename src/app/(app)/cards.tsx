import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { PeriodSwitcher } from '@/components/PeriodSwitcher';
import { Amount } from '@/components/ui/Amount';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { useLedgerStore } from '@/store/ledgerStore';
import { useThemeTokens } from '@/theme/ThemeProvider';
import {
  cardStatementSummary,
  daysUntil,
  formatDueDate,
  lastClosedStatementPeriod,
  monthConsumption,
  openStatementPeriod,
} from '@/utils/cards';
import { createId } from '@/utils/period';

export default function CardsScreen() {
  const theme = useThemeTokens();
  const period = useLedgerStore((state) => state.period);
  const movements = useLedgerStore((state) => state.movements);
  const cards = useLedgerStore((state) => state.cards);
  const upsertCard = useLedgerStore((state) => state.upsertCard);
  const removeCard = useLedgerStore((state) => state.removeCard);
  const [name, setName] = useState('');
  const [closeDay, setCloseDay] = useState('20');
  const [dueDay, setDueDay] = useState('5');
  const [editingId, setEditingId] = useState<string | null>(null);
  const consumption = monthConsumption(movements, period);

  const save = () => {
    const close = Number(closeDay);
    const due = Number(dueDay);
    if (name.trim().length < 2 || close < 1 || close > 31 || due < 1 || due > 31) {
      return;
    }
    upsertCard({
      id: editingId ?? createId('card'),
      name: name.trim(),
      closeDay: close,
      dueDay: due,
    });
    setName('');
    setCloseDay('20');
    setDueDay('5');
    setEditingId(null);
  };

  return (
    <Screen>
      <AppText variant="label" tone="muted">
        Tarjetas
      </AppText>
      <AppText variant="title">Cierre y saldo a pagar</AppText>
      <PeriodSwitcher />

      <View style={styles.block}>
        <AppText variant="caption" tone="muted">
          Consumo del mes
        </AppText>
        <Amount value={consumption} type="expense" size="title" />
        <AppText tone="muted">Suma de gastos imputados a este período, con o sin tarjeta.</AppText>
      </View>

      {cards.map((card) => {
        const closedPeriod = lastClosedStatementPeriod(card);
        const closed = cardStatementSummary(card, movements, closedPeriod);
        const open = cardStatementSummary(card, movements, openStatementPeriod(card));
        const remaining = daysUntil(closed.dueDate);
        return (
          <View key={card.id} style={[styles.card, { borderColor: theme.line }]}>
            <AppText variant="label" tone="muted">
              {card.name}
            </AppText>
            <AppText>
              Cierra el {card.closeDay} · vence el {card.dueDay}
            </AppText>
            <AppText variant="caption" tone="muted">
              Saldo a pagar del último cierre
            </AppText>
            <Amount value={closed.due} type="expense" />
            <AppText variant="caption" tone={remaining <= 5 ? 'danger' : 'muted'}>
              Vence el {formatDueDate(closed.dueDate)}
              {remaining < 0 ? ' · vencido' : remaining === 0 ? ' · vence hoy' : ` · en ${remaining} días`}
            </AppText>
            <AppText variant="caption" tone="muted">
              Consumo abierto después del cierre
            </AppText>
            <Amount value={open.due} type="expense" />
            <View style={styles.actions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Editar ${card.name}`}
                onPress={() => {
                  setEditingId(card.id);
                  setName(card.name);
                  setCloseDay(String(card.closeDay));
                  setDueDay(String(card.dueDay));
                }}
              >
                <AppText variant="caption">Editar</AppText>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Eliminar ${card.name}`}
                onPress={() => removeCard(card.id)}
              >
                <AppText variant="caption" tone="danger">
                  Eliminar
                </AppText>
              </Pressable>
            </View>
          </View>
        );
      })}

      <TextField label="Nombre de la tarjeta" value={name} onChangeText={setName} />
      <TextField label="Día de cierre" value={closeDay} onChangeText={setCloseDay} keyboardType="number-pad" />
      <TextField label="Día de vencimiento" value={dueDay} onChangeText={setDueDay} keyboardType="number-pad" />
      <Button label={editingId ? 'Guardar tarjeta' : 'Agregar tarjeta'} onPress={save} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: 8,
  },
  card: {
    gap: 8,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 16,
  },
  actions: {
    flexDirection: 'row',
    gap: 16,
    paddingTop: 4,
  },
});
