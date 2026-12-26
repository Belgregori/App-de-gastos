import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { Amount } from '@/components/ui/Amount';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { ChoiceRow } from '@/components/ui/ChoiceRow';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { discardRawFile, emptyImportItem, parseStatementText, pickStatementFile } from '@/services/statementImport';
import { useImportReviewStore } from '@/store/importReviewStore';
import { useLedgerStore } from '@/store/ledgerStore';
import { useThemeTokens } from '@/theme/ThemeProvider';
import { dateInputFromIso, isoFromDateInput } from '@/utils/dates';
import { findDuplicate } from '@/utils/duplicates';
import { parseAmount, toArs } from '@/utils/money';

export default function ImportScreen() {
  const router = useRouter();
  const theme = useThemeTokens();
  const categories = useLedgerStore((state) => state.categories);
  const cards = useLedgerStore((state) => state.cards);
  const movements = useLedgerStore((state) => state.movements);
  const rate = useLedgerStore((state) => state.exchangeRateUsd);
  const importMovements = useLedgerStore((state) => state.importMovements);
  const items = useImportReviewStore((state) => state.items);
  const sourceName = useImportReviewStore((state) => state.sourceName);
  const previewUri = useImportReviewStore((state) => state.previewUri);
  const setReview = useImportReviewStore((state) => state.setReview);
  const updateItem = useImportReviewStore((state) => state.updateItem);
  const removeItem = useImportReviewStore((state) => state.removeItem);
  const addItem = useImportReviewStore((state) => state.addItem);
  const clear = useImportReviewStore((state) => state.clear);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadFile = async () => {
    try {
      const picked = await pickStatementFile();
      if (!picked) {
        return;
      }
      const parsed = parseStatementText(picked.text, categories, rate);
      const nextItems = parsed.length > 0 ? parsed : [emptyImportItem(categories, rate)];
      setReview({
        items: nextItems,
        sourceName: picked.name,
        previewUri: picked.mimeType.startsWith('image/') ? picked.uri : null,
      });
      await discardRawFile(picked.mimeType.startsWith('image/') ? null : picked.uri);
      setStatus(
        parsed.length > 0
          ? `Se extrajeron ${parsed.length} ítems. Revisalos antes de confirmar.`
          : 'No pude leer ítems automáticos. Completá la revisión a mano antes de guardar.',
      );
      setError(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'No se pudo leer el archivo.');
    }
  };

  const confirm = async () => {
    const ready = items.filter((item) => item.amount > 0 && item.categoryId);
    if (ready.length === 0) {
      setError('Revisá monto y categoría de cada ítem antes de guardar.');
      return;
    }
    importMovements(ready);
    await discardRawFile(previewUri);
    clear();
    router.replace('/movements');
  };

  return (
    <Screen>
      <AppText variant="label" tone="muted">
        Resúmenes
      </AppText>
      <AppText variant="title">Importar y revisar</AppText>
      <AppText tone="muted">
        Subí un CSV, PDF o imagen. Nada se guarda hasta que confirmes. DNI, CBU y números sensibles se enmascaran.
      </AppText>
      <Button label="Elegir archivo" onPress={() => void loadFile()} />
      {sourceName ? (
        <AppText variant="caption" tone="muted">
          Archivo: {sourceName}
        </AppText>
      ) : null}
      {previewUri ? <Image source={{ uri: previewUri }} style={styles.preview} /> : null}

      {items.map((item) => {
        const duplicate = findDuplicate(movements, item);
        return (
          <View key={item.id} style={[styles.item, { borderColor: theme.line }]}>
            <Amount value={item.amountArs} type={item.type} />
            {duplicate ? (
              <AppText variant="caption" tone="danger">
                Posible duplicado de {duplicate.note}
              </AppText>
            ) : null}
            <TextField
              label="Fecha"
              value={dateInputFromIso(item.occurredAt)}
              onChangeText={(value) => {
                const iso = isoFromDateInput(value);
                if (iso) {
                  updateItem(item.id, { occurredAt: iso });
                }
              }}
            />
            <TextField
              label="Monto"
              value={String(item.amount)}
              onChangeText={(value) => {
                const amount = parseAmount(value);
                if (!amount) {
                  return;
                }
                updateItem(item.id, {
                  amount,
                  amountArs: toArs(amount, item.currency, item.exchangeRate),
                });
              }}
              keyboardType="decimal-pad"
            />
            <TextField
              label="Comercio"
              value={item.merchant}
              onChangeText={(merchant) => updateItem(item.id, { merchant })}
            />
            <TextField label="Nota" value={item.note} onChangeText={(note) => updateItem(item.id, { note })} />
            <ChoiceRow
              label="Tipo"
              value={item.type}
              options={[
                { id: 'expense', label: 'Gasto' },
                { id: 'income', label: 'Ingreso' },
              ]}
              onChange={(type) => updateItem(item.id, { type: type as typeof item.type, categoryId: '' })}
            />
            <ChoiceRow
              label="Categoría"
              value={item.categoryId}
              options={categories
                .filter((category) => category.kind === 'both' || category.kind === item.type)
                .map((category) => ({ id: category.id, label: category.name }))}
              onChange={(categoryId) => updateItem(item.id, { categoryId })}
            />
            <ChoiceRow
              label="Tarjeta"
              value={item.cardId ?? ''}
              options={[{ id: '', label: 'Sin tarjeta' }, ...cards.map((card) => ({ id: card.id, label: card.name }))]}
              onChange={(cardId) => updateItem(item.id, { cardId: cardId || null })}
            />
            <Button label="Quitar ítem" variant="ghost" onPress={() => removeItem(item.id)} />
          </View>
        );
      })}

      {items.length > 0 ? (
        <>
          <Button label="Agregar ítem" variant="ghost" onPress={() => addItem(emptyImportItem(categories, rate))} />
          <Button label="Confirmar e importar" onPress={() => void confirm()} />
        </>
      ) : null}
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : null}
      {status ? (
        <AppText variant="caption" tone="muted">
          {status}
        </AppText>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  preview: {
    width: '100%',
    height: 180,
  },
  item: {
    gap: 12,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 16,
  },
});
