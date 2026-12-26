import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ChoiceRow } from '@/components/ui/ChoiceRow';
import { Amount } from '@/components/ui/Amount';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { useLedgerStore } from '@/store/ledgerStore';
import { useThemeTokens } from '@/theme/ThemeProvider';
import type { CurrencyCode, MovementType } from '@/types';
import { dateInputFromIso, isoFromDateInput, parseDateInput } from '@/utils/dates';
import { parseAmount } from '@/utils/money';
import { nearbyPeriods, periodLabel } from '@/utils/period';

export default function MovementDetailScreen() {
  const router = useRouter();
  const theme = useThemeTokens();
  const params = useLocalSearchParams<{ id: string }>();
  const movement = useLedgerStore((state) => state.movements.find((item) => item.id === params.id));
  const categories = useLedgerStore((state) => state.categories);
  const tags = useLedgerStore((state) => state.tags);
  const cards = useLedgerStore((state) => state.cards);
  const currentPeriod = useLedgerStore((state) => state.period);
  const updateMovement = useLedgerStore((state) => state.updateMovement);
  const removeMovement = useLedgerStore((state) => state.removeMovement);
  const removeSeries = useLedgerStore((state) => state.removeSeries);

  const [amount, setAmount] = useState(movement ? String(movement.amount) : '');
  const [occurredAt, setOccurredAt] = useState(movement ? dateInputFromIso(movement.occurredAt) : '');
  const [period, setPeriod] = useState(movement?.period ?? currentPeriod);
  const [type, setType] = useState<MovementType>(movement?.type ?? 'expense');
  const [currency, setCurrency] = useState<CurrencyCode>(movement?.currency ?? 'ARS');
  const [merchant, setMerchant] = useState(movement?.merchant ?? '');
  const [note, setNote] = useState(movement?.note ?? '');
  const [categoryId, setCategoryId] = useState(movement?.categoryId ?? '');
  const [subcategoryId, setSubcategoryId] = useState(movement?.subcategoryId ?? null);
  const [tagId, setTagId] = useState(movement?.tagIds[0] ?? '');
  const [cardId, setCardId] = useState(movement?.cardId ?? '');
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const visibleCategories = useMemo(
    () => categories.filter((category) => category.kind === 'both' || category.kind === type),
    [categories, type],
  );
  const selectedCategory = categories.find((category) => category.id === categoryId);
  const monthOptions = nearbyPeriods(currentPeriod, -2, 8).map((id) => ({ id, label: periodLabel(id) }));

  if (!movement) {
    return (
      <Screen>
        <AppText variant="title">No encontramos ese movimiento</AppText>
      </Screen>
    );
  }

  const save = () => {
    const nextAmount = parseAmount(amount);
    if (!nextAmount) {
      setError('Ingresá un monto válido.');
      return;
    }
    const isoDate = isoFromDateInput(occurredAt);
    if (!isoDate || !parseDateInput(occurredAt)) {
      setError('Usá una fecha válida, como 27/12/2026.');
      return;
    }
    if (!categoryId) {
      setError('Cada movimiento necesita una categoría.');
      return;
    }
    updateMovement(movement.id, {
      amount: nextAmount,
      occurredAt: isoDate,
      period,
      type,
      currency,
      merchant: merchant.trim(),
      note: note.trim() || merchant.trim() || 'Movimiento',
      categoryId,
      subcategoryId,
      tagIds: tagId ? [tagId] : [],
      cardId: type === 'expense' ? cardId || null : null,
    });
    setError(null);
    setSaved(true);
  };

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="label" tone="muted">
          {movement.type === 'income' ? 'Ingreso' : 'Gasto'}
        </AppText>
        <AppText variant="title">{movement.note}</AppText>
        <Amount value={movement.amountArs} type={movement.type} size="title" />
        {movement.installmentIndex && movement.installmentTotal ? (
          <AppText tone="muted">
            Cuota {movement.installmentIndex} de {movement.installmentTotal}
          </AppText>
        ) : null}
      </View>

      <ChoiceRow
        label="Tipo"
        value={type}
        options={[
          { id: 'expense', label: 'Gasto' },
          { id: 'income', label: 'Ingreso' },
        ]}
        onChange={(id) => {
          setType(id as MovementType);
          setCategoryId('');
          setSubcategoryId(null);
          setSaved(false);
        }}
      />
      <TextField
        label="Monto"
        value={amount}
        onChangeText={(value) => {
          setAmount(value);
          setSaved(false);
        }}
        keyboardType="decimal-pad"
      />
      <TextField
        label="Fecha"
        value={occurredAt}
        onChangeText={(value) => {
          setOccurredAt(value);
          setSaved(false);
        }}
        placeholder="27/12/2026"
      />
      <ChoiceRow
        label="Mes en que entra"
        value={period}
        options={monthOptions}
        onChange={(id) => {
          setPeriod(id);
          setSaved(false);
        }}
      />
      <ChoiceRow
        label="Moneda"
        value={currency}
        options={[
          { id: 'ARS', label: 'Pesos' },
          { id: 'USD', label: 'Dólares' },
        ]}
        onChange={(id) => {
          setCurrency(id as CurrencyCode);
          setSaved(false);
        }}
      />
      <TextField
        label="Comercio"
        value={merchant}
        onChangeText={(value) => {
          setMerchant(value);
          setSaved(false);
        }}
      />
      <TextField
        label="Nota"
        value={note}
        onChangeText={(value) => {
          setNote(value);
          setSaved(false);
        }}
      />
      <ChoiceRow
        label="Categoría"
        value={categoryId}
        options={visibleCategories.map((category) => ({ id: category.id, label: category.name }))}
        onChange={(id) => {
          setCategoryId(id);
          setSubcategoryId(null);
          setSaved(false);
        }}
      />
      {selectedCategory && selectedCategory.subcategories.length > 0 ? (
        <ChoiceRow
          label="Subcategoría"
          value={subcategoryId ?? ''}
          options={selectedCategory.subcategories.map((item) => ({ id: item.id, label: item.name }))}
          onChange={(id) => {
            setSubcategoryId(id);
            setSaved(false);
          }}
        />
      ) : null}
      {type === 'expense' ? (
        <ChoiceRow
          label="Tarjeta"
          value={cardId}
          options={[{ id: '', label: 'Sin tarjeta' }, ...cards.map((card) => ({ id: card.id, label: card.name }))]}
          onChange={(id) => {
            setCardId(id);
            setSaved(false);
          }}
        />
      ) : null}
      <ChoiceRow
        label="Etiquetas o espacios"
        value={tagId}
        options={[{ id: '', label: 'Ninguna' }, ...tags.map((tag) => ({ id: tag.id, label: tag.name }))]}
        onChange={(id) => {
          setTagId(id);
          setSaved(false);
        }}
      />

      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
      {saved ? (
        <AppText variant="caption" tone="muted">
          El movimiento quedó actualizado.
        </AppText>
      ) : null}

      <Button label="Guardar cambios" onPress={save} />

      <View style={[styles.delete, { borderTopColor: theme.line }]}>
        {confirmDelete ? (
          <>
            <AppText>¿Eliminar este movimiento?</AppText>
            <Button
              label="Sí, eliminar"
              onPress={() => {
                removeMovement(movement.id);
                router.replace('/movements');
              }}
            />
            {movement.seriesId ? (
              <Button
                label="Eliminar toda la serie"
                variant="ghost"
                onPress={() => {
                  removeSeries(movement.seriesId as string);
                  router.replace('/movements');
                }}
              />
            ) : null}
            <Button label="Cancelar" variant="ghost" onPress={() => setConfirmDelete(false)} />
          </>
        ) : (
          <Button label="Eliminar" variant="ghost" onPress={() => setConfirmDelete(true)} />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 8,
  },
  delete: {
    gap: 10,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
