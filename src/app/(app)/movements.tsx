import { useMemo, useState } from 'react';

import { PeriodSwitcher } from '@/components/PeriodSwitcher';
import { MovementList } from '@/components/home/MovementList';
import { ChoiceRow } from '@/components/ui/ChoiceRow';
import { AppText } from '@/components/ui/AppText';
import { Screen } from '@/components/ui/Screen';
import { useLedgerStore } from '@/store/ledgerStore';
import { movementsInPeriod } from '@/utils/insights';

export default function MovementsScreen() {
  const period = useLedgerStore((state) => state.period);
  const movements = useLedgerStore((state) => state.movements);
  const tags = useLedgerStore((state) => state.tags);
  const [tagId, setTagId] = useState('');

  const scoped = useMemo(() => {
    return movementsInPeriod(movements, period)
      .filter((movement) => (tagId ? movement.tagIds.includes(tagId) : true))
      .sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime());
  }, [movements, period, tagId]);

  return (
    <Screen>
      <AppText variant="label" tone="muted">
        Movimientos
      </AppText>
      <AppText variant="title">Historial del período</AppText>
      <PeriodSwitcher />
      <ChoiceRow
        label="Filtrar por etiqueta o espacio"
        value={tagId}
        options={[{ id: '', label: 'Todos' }, ...tags.map((tag) => ({ id: tag.id, label: tag.name }))]}
        onChange={setTagId}
      />
      <MovementList movements={scoped} />
      {scoped.length === 0 ? <AppText tone="muted">No hay movimientos en este filtro.</AppText> : null}
    </Screen>
  );
}
