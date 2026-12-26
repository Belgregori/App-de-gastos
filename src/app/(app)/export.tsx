import { useState } from 'react';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { buildBackup, decryptBackup, encryptBackup, pickBackupFile } from '@/services/backup';
import { exportCsv, exportPdf, exportTextFile } from '@/services/export';
import { useLedgerStore } from '@/store/ledgerStore';

export default function ExportScreen() {
  const movements = useLedgerStore((state) => state.movements);
  const categories = useLedgerStore((state) => state.categories);
  const tags = useLedgerStore((state) => state.tags);
  const budgets = useLedgerStore((state) => state.budgets);
  const cards = useLedgerStore((state) => state.cards);
  const exchangeRateUsd = useLedgerStore((state) => state.exchangeRateUsd);
  const replaceLedger = useLedgerStore((state) => state.replaceLedger);
  const period = useLedgerStore((state) => state.period);
  const [passphrase, setPassphrase] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const snapshot = () =>
    buildBackup({
      exchangeRateUsd,
      movements,
      categories,
      tags,
      budgets,
      cards,
    });

  return (
    <Screen>
      <AppText variant="label" tone="muted">
        Datos tuyos
      </AppText>
      <AppText variant="title">Exportar y respaldar</AppText>
      <AppText tone="muted">
        El historial completo queda disponible para cruzar meses. El respaldo cifrado sirve para pasar de un teléfono a otro.
      </AppText>
      <Button
        label="Exportar Excel / CSV"
        onPress={() => {
          void exportCsv(movements, categories).then(() => setStatus('CSV listo para abrir en Excel.'));
        }}
      />
      <Button
        label="Exportar JSON"
        variant="ghost"
        onPress={() => {
          void exportTextFile('libro-respaldo.json', JSON.stringify(snapshot(), null, 2), 'application/json').then(() =>
            setStatus('JSON listo.'),
          );
        }}
      />
      <Button
        label="Exportar PDF"
        variant="ghost"
        onPress={() => {
          void exportPdf(movements, categories, period).then(() => setStatus('PDF generado.'));
        }}
      />
      <TextField
        label="Clave del respaldo cifrado"
        value={passphrase}
        onChangeText={setPassphrase}
        secureTextEntry
      />
      <Button
        label="Exportar respaldo cifrado"
        onPress={() => {
          void encryptBackup(snapshot(), passphrase)
            .then((content) => exportTextFile('libro-respaldo.cifrado.json', content, 'application/json'))
            .then(() => {
              setError(null);
              setStatus('Respaldo cifrado listo.');
            })
            .catch((caught: unknown) => {
              setError(caught instanceof Error ? caught.message : 'No se pudo cifrar el respaldo.');
            });
        }}
      />
      <Button
        label="Restaurar respaldo"
        variant="ghost"
        onPress={() => {
          void pickBackupFile()
            .then(async (raw) => {
              if (!raw) {
                return;
              }
              const backup = await decryptBackup(raw, passphrase);
              replaceLedger({
                movements: backup.movements,
                categories: backup.categories,
                tags: backup.tags,
                budgets: backup.budgets,
                cards: backup.cards ?? [],
                exchangeRateUsd: backup.exchangeRateUsd,
              });
              setError(null);
              setStatus('Respaldo restaurado.');
            })
            .catch((caught: unknown) => {
              setError(caught instanceof Error ? caught.message : 'No se pudo restaurar el respaldo.');
            });
        }}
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
    </Screen>
  );
}
