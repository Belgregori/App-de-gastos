import { useLocalSearchParams, useRouter } from 'expo-router';
import { Camera, FileUp, Mic, Receipt } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ChoiceRow } from '@/components/ui/ChoiceRow';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { listenOnce, parseExpenseCsv, parseVoiceTranscript, pickExpenseFile, pickExpenseImage } from '@/services/capture';
import { emptyDraft, useLedgerStore } from '@/store/ledgerStore';
import { useThemeTokens } from '@/theme/ThemeProvider';
import type { CaptureDraft } from '@/types';
import { formatPurchaseDate, isoFromDateInput, parseDateInput } from '@/utils/dates';
import { findDuplicate } from '@/utils/duplicates';
import { parseAmount } from '@/utils/money';
import { currentPeriod, installmentPeriods, nearbyPeriods, periodLabel } from '@/utils/period';

export default function CaptureScreen() {
  const router = useRouter();
  const theme = useThemeTokens();
  const params = useLocalSearchParams<{ mode?: string }>();
  const period = useLedgerStore((state) => state.period);
  const categories = useLedgerStore((state) => state.categories);
  const tags = useLedgerStore((state) => state.tags);
  const cards = useLedgerStore((state) => state.cards);
  const rate = useLedgerStore((state) => state.exchangeRateUsd);
  const addFromDraft = useLedgerStore((state) => state.addFromDraft);
  const importMovements = useLedgerStore((state) => state.importMovements);
  const movements = useLedgerStore((state) => state.movements);

  const [draft, setDraft] = useState<CaptureDraft>(() => emptyDraft(period, 'expense'));
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(
    params.mode === 'file' ? 'Elegí un CSV con columnas fecha, monto, tipo, categoria, nota, comercio, moneda.' : null,
  );

  const visibleCategories = useMemo(
    () => categories.filter((category) => category.kind === 'both' || category.kind === draft.type),
    [categories, draft.type],
  );
  const selectedCategory = categories.find((category) => category.id === draft.categoryId);
  const monthOptions = nearbyPeriods(period, -1, 2).map((id) => ({ id, label: periodLabel(id) }));
  const installmentStartOptions = nearbyPeriods(currentPeriod(), 0, 6).map((id) => ({ id, label: periodLabel(id) }));
  const installmentMonths = installmentPeriods(draft.period, Math.max(1, draft.installments));

  const update = (patch: Partial<CaptureDraft>) => {
    setDraft((current) => ({ ...current, ...patch }));
    setConfirming(false);
    setDuplicateWarning(null);
  };

  const validate = () => {
    const amount = parseAmount(draft.amount);
    if (!amount) {
      setError('Ingresá un monto válido.');
      return null;
    }
    if (!parseDateInput(draft.occurredAt)) {
      setError('Usá una fecha válida, como 27/12/2026.');
      return null;
    }
    if (!draft.categoryId) {
      setError('Cada movimiento necesita una categoría.');
      return null;
    }
    return amount;
  };

  const persist = (amount: number) => {
    addFromDraft({ ...draft, amount: String(amount) });
    router.replace('/');
  };

  const save = () => {
    const amount = validate();
    if (!amount) {
      return;
    }
    if (draft.schedule === 'installment' && !confirming) {
      setError(null);
      setConfirming(true);
      return;
    }
    const occurredAt = isoFromDateInput(draft.occurredAt);
    const duplicate = occurredAt
      ? findDuplicate(movements, {
          amountArs: draft.currency === 'USD' ? amount * rate : amount,
          occurredAt,
          merchant: draft.merchant,
          note: draft.note,
          type: draft.type,
        })
      : null;
    if (duplicate && !duplicateWarning) {
      setDuplicateWarning(`Ya hay un movimiento parecido: ${duplicate.note}. ¿Lo cargás igual?`);
      return;
    }
    persist(amount);
  };

  const runVoice = async () => {
    try {
      const transcript = await listenOnce();
      const parsed = parseVoiceTranscript(transcript);
      update({ amount: parsed.amount, note: parsed.note, type: parsed.type, source: 'voice' });
      setStatus(`Dictado: ${transcript}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'No se pudo usar el dictado.');
    }
  };

  const runPhoto = async (source: CaptureDraft['source']) => {
    try {
      const uri = await pickExpenseImage();
      if (!uri) {
        return;
      }
      update({ source, note: draft.note || 'Ticket para revisar' });
      setStatus('Foto cargada. Completá monto y categoría antes de guardar.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'No se pudo abrir la foto.');
    }
  };

  const runFile = async () => {
    try {
      const content = await pickExpenseFile();
      if (!content) {
        return;
      }
      const imported = parseExpenseCsv(content, categories, rate);
      if (imported.length === 0) {
        setError('El archivo no tiene movimientos válidos.');
        return;
      }
      importMovements(imported);
      setStatus(`Se cargaron ${imported.length} movimientos.`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'No se pudo leer el archivo.');
    }
  };

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="label" tone="muted">
          Carga rápida
        </AppText>
        <AppText variant="title">Nuevo gasto o ingreso</AppText>
        <AppText tone="muted">Manual, archivo, voz, foto o ticket. La categoría es obligatoria.</AppText>
      </View>

      <View style={styles.shortcuts}>
        {[
          { label: 'Archivo', icon: FileUp, onPress: () => void runFile() },
          { label: 'Voz', icon: Mic, onPress: () => void runVoice() },
          { label: 'Foto', icon: Camera, onPress: () => void runPhoto('photo') },
          { label: 'Ticket', icon: Receipt, onPress: () => void runPhoto('ticket') },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Pressable
              key={item.label}
              accessibilityRole="button"
              accessibilityLabel={item.label}
              onPress={item.onPress}
              style={[styles.shortcut, { borderColor: theme.line }]}
            >
              <Icon size={16} color={theme.text} strokeWidth={1.5} />
              <AppText variant="caption">{item.label}</AppText>
            </Pressable>
          );
        })}
      </View>

      <ChoiceRow
        label="Tipo"
        value={draft.type}
        options={[
          { id: 'expense', label: 'Gasto' },
          { id: 'income', label: 'Ingreso' },
        ]}
        onChange={(id) => update({ type: id as CaptureDraft['type'], categoryId: '', subcategoryId: null })}
      />

      <TextField label="Monto" value={draft.amount} onChangeText={(amount) => update({ amount })} keyboardType="decimal-pad" />
      <TextField
        label="Fecha"
        value={draft.occurredAt}
        onChangeText={(occurredAt) => update({ occurredAt })}
        placeholder="27/12/2026"
      />
      <ChoiceRow
        label="Moneda"
        value={draft.currency}
        options={[
          { id: 'ARS', label: 'Pesos' },
          { id: 'USD', label: 'Dólares' },
        ]}
        onChange={(id) => update({ currency: id as CaptureDraft['currency'] })}
      />
      {draft.currency === 'USD' ? (
        <AppText variant="caption" tone="muted">
          Tipo de cambio actual: {rate} ARS por USD
        </AppText>
      ) : null}

      {draft.type === 'expense' ? (
        <ChoiceRow
          label="Tarjeta"
          value={draft.cardId ?? ''}
          options={[{ id: '', label: 'Sin tarjeta' }, ...cards.map((card) => ({ id: card.id, label: card.name }))]}
          onChange={(cardId) => update({ cardId: cardId || null })}
        />
      ) : null}

      <TextField label="Comercio" value={draft.merchant} onChangeText={(merchant) => update({ merchant })} />
      <TextField label="Nota" value={draft.note} onChangeText={(note) => update({ note })} />

      <ChoiceRow
        label="Categoría"
        value={draft.categoryId}
        options={visibleCategories.map((category) => ({ id: category.id, label: category.name }))}
        onChange={(categoryId) => update({ categoryId, subcategoryId: null })}
      />
      {selectedCategory && selectedCategory.subcategories.length > 0 ? (
        <ChoiceRow
          label="Subcategoría"
          value={draft.subcategoryId ?? ''}
          options={selectedCategory.subcategories.map((item) => ({ id: item.id, label: item.name }))}
          onChange={(subcategoryId) => update({ subcategoryId })}
        />
      ) : null}

      <ChoiceRow
        label="Imputación"
        value={draft.schedule}
        options={[
          { id: 'month', label: 'Este mes' },
          { id: 'recurring', label: 'Recurrente' },
          { id: 'installment', label: 'Cuotas' },
        ]}
        onChange={(id) =>
          update({
            schedule: id as CaptureDraft['schedule'],
            period: id === 'installment' ? currentPeriod() : period,
          })
        }
      />
      {draft.schedule === 'installment' ? (
        <>
          <TextField
            label="Cantidad de cuotas"
            value={String(draft.installments)}
            onChangeText={(value) => update({ installments: Number(value) || 1 })}
            keyboardType="number-pad"
          />
          <ChoiceRow
            label="Empieza a cobrarse"
            value={draft.period}
            options={installmentStartOptions}
            onChange={(nextPeriod) => update({ period: nextPeriod })}
          />
          <AppText variant="caption" tone="muted">
            Si la tarjeta ya cortó, elegí el mes en que entra la primera cuota. Por ejemplo, una compra del 27 de
            diciembre puede empezar recién en febrero.
          </AppText>
        </>
      ) : (
        <ChoiceRow label="Mes" value={draft.period} options={monthOptions} onChange={(nextPeriod) => update({ period: nextPeriod })} />
      )}
      {draft.schedule === 'recurring' ? (
        <TextField
          label="Durante cuántos meses"
          value={String(draft.months)}
          onChangeText={(value) => update({ months: Number(value) || 1 })}
          keyboardType="number-pad"
        />
      ) : null}

      <ChoiceRow
        label="Etiquetas o espacios"
        value={draft.tagIds[0] ?? ''}
        options={[{ id: '', label: 'Ninguna' }, ...tags.map((tag) => ({ id: tag.id, label: tag.name }))]}
        onChange={(id) => update({ tagIds: id ? [id] : [] })}
      />

      {confirming ? (
        <View style={[styles.confirm, { borderColor: theme.line }]}>
          <AppText variant="label" tone="muted">
            Confirmar lapso
          </AppText>
          <AppText>
            Lo comprás el {formatPurchaseDate(draft.occurredAt)}. Empezarías a pagarlo en {periodLabel(draft.period)}.
          </AppText>
          <AppText>
            {Math.max(1, draft.installments)} cuotas: {installmentMonths.map((item) => periodLabel(item)).join(', ')}.
          </AppText>
          <AppText tone="muted">¿Es correcto esto?</AppText>
        </View>
      ) : null}

      {duplicateWarning ? (
        <AppText variant="caption" tone="danger">
          {duplicateWarning}
        </AppText>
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

      {confirming ? (
        <View style={styles.confirmActions}>
          <Button label="Sí, es correcto" onPress={save} />
          <Button label="Revisar" variant="ghost" onPress={() => setConfirming(false)} />
        </View>
      ) : (
        <Button
          label={
            duplicateWarning
              ? 'Guardar de todos modos'
              : draft.schedule === 'installment'
                ? 'Confirmar lapso de tiempo'
                : 'Guardar movimiento'
          }
          onPress={save}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 8,
  },
  shortcuts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  shortcut: {
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  confirm: {
    gap: 10,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 16,
  },
  confirmActions: {
    gap: 10,
  },
});
