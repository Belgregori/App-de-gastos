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
import { parseAmount } from '@/utils/money';
import { periodLabel, shiftPeriod } from '@/utils/period';

export default function CaptureScreen() {
  const router = useRouter();
  const theme = useThemeTokens();
  const params = useLocalSearchParams<{ mode?: string }>();
  const period = useLedgerStore((state) => state.period);
  const categories = useLedgerStore((state) => state.categories);
  const tags = useLedgerStore((state) => state.tags);
  const rate = useLedgerStore((state) => state.exchangeRateUsd);
  const addFromDraft = useLedgerStore((state) => state.addFromDraft);
  const importMovements = useLedgerStore((state) => state.importMovements);

  const [draft, setDraft] = useState<CaptureDraft>(() => emptyDraft(period, 'expense'));
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(
    params.mode === 'file' ? 'Elegí un CSV con columnas fecha, monto, tipo, categoria, nota, comercio, moneda.' : null,
  );

  const visibleCategories = useMemo(
    () => categories.filter((category) => category.kind === 'both' || category.kind === draft.type),
    [categories, draft.type],
  );
  const selectedCategory = categories.find((category) => category.id === draft.categoryId);

  const update = (patch: Partial<CaptureDraft>) => setDraft((current) => ({ ...current, ...patch }));

  const save = () => {
    const amount = parseAmount(draft.amount);
    if (!amount) {
      setError('Ingresá un monto válido.');
      return;
    }
    if (!draft.categoryId) {
      setError('Cada movimiento necesita una categoría.');
      return;
    }
    addFromDraft({ ...draft, amount: String(amount) });
    router.replace('/');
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
        onChange={(id) => update({ schedule: id as CaptureDraft['schedule'] })}
      />
      <ChoiceRow
        label="Mes"
        value={draft.period}
        options={[
          { id: shiftPeriod(period, -1), label: periodLabel(shiftPeriod(period, -1)) },
          { id: period, label: periodLabel(period) },
          { id: shiftPeriod(period, 1), label: periodLabel(shiftPeriod(period, 1)) },
        ]}
        onChange={(nextPeriod) => update({ period: nextPeriod })}
      />
      {draft.schedule === 'recurring' ? (
        <TextField
          label="Durante cuántos meses"
          value={String(draft.months)}
          onChangeText={(value) => update({ months: Number(value) || 1 })}
          keyboardType="number-pad"
        />
      ) : null}
      {draft.schedule === 'installment' ? (
        <TextField
          label="Cantidad de cuotas"
          value={String(draft.installments)}
          onChangeText={(value) => update({ installments: Number(value) || 1 })}
          keyboardType="number-pad"
        />
      ) : null}

      <ChoiceRow
        label="Etiquetas o espacios"
        value={draft.tagIds[0] ?? ''}
        options={[{ id: '', label: 'Ninguna' }, ...tags.map((tag) => ({ id: tag.id, label: tag.name }))]}
        onChange={(id) => update({ tagIds: id ? [id] : [] })}
      />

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

      <Button label="Guardar movimiento" onPress={save} />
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
});
