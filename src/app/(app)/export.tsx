import { useState } from 'react';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { exportCsv, exportPdf } from '@/services/export';
import { useLedgerStore } from '@/store/ledgerStore';

export default function ExportScreen() {
  const movements = useLedgerStore((state) => state.movements);
  const categories = useLedgerStore((state) => state.categories);
  const period = useLedgerStore((state) => state.period);
  const [status, setStatus] = useState<string | null>(null);

  return (
    <Screen>
      <AppText variant="label" tone="muted">
        Datos tuyos
      </AppText>
      <AppText variant="title">Exportar historial</AppText>
      <AppText tone="muted">
        El historial completo queda disponible para cruzar meses. No hay recorte por versión.
      </AppText>
      <Button
        label="Exportar Excel / CSV"
        onPress={() => {
          void exportCsv(movements, categories).then(() => setStatus('CSV listo para abrir en Excel.'));
        }}
      />
      <Button
        label="Exportar PDF"
        variant="ghost"
        onPress={() => {
          void exportPdf(movements, categories, period).then(() => setStatus('PDF generado.'));
        }}
      />
      {status ? (
        <AppText variant="caption" tone="muted">
          {status}
        </AppText>
      ) : null}
    </Screen>
  );
}
