import { useMemo, useState } from 'react';

import { PeriodSwitcher } from '@/components/PeriodSwitcher';
import { MovementList } from '@/components/home/MovementList';
import { ChoiceRow } from '@/components/ui/ChoiceRow';
import { AppText } from '@/components/ui/AppText';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { useLedgerStore } from '@/store/ledgerStore';
import { dateFromIso, parseDateInput } from '@/utils/dates';
import { movementsInPeriod } from '@/utils/insights';

type KindFilter = 'all' | 'income' | 'expense' | 'fixed' | 'installment';

export default function MovementsScreen() {
  const period = useLedgerStore((state) => state.period);
  const movements = useLedgerStore((state) => state.movements);
  const tags = useLedgerStore((state) => state.tags);
  const cards = useLedgerStore((state) => state.cards);
  const categories = useLedgerStore((state) => state.categories);
  const [tagId, setTagId] = useState('');
  const [query, setQuery] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [cardId, setCardId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [kind, setKind] = useState<KindFilter>('all');

  const scoped = useMemo(() => {
    const fromDate = parseDateInput(from);
    const toDate = parseDateInput(to);
    const text = query.trim().toLowerCase();
    const base = fromDate || toDate ? movements : movementsInPeriod(movements, period);

    return base
      .filter((movement) => (tagId ? movement.tagIds.includes(tagId) : true))
      .filter((movement) => (cardId ? movement.cardId === cardId : true))
      .filter((movement) => (categoryId ? movement.categoryId === categoryId : true))
      .filter((movement) => {
        if (kind === 'income') {
          return movement.type === 'income';
        }
        if (kind === 'expense') {
          return movement.type === 'expense';
        }
        if (kind === 'fixed') {
          return movement.schedule === 'recurring';
        }
        if (kind === 'installment') {
          return movement.schedule === 'installment';
        }
        return true;
      })
      .filter((movement) => {
        if (!text) {
          return true;
        }
        return `${movement.note} ${movement.merchant}`.toLowerCase().includes(text);
      })
      .filter((movement) => {
        const date = dateFromIso(movement.occurredAt);
        if (fromDate && date < fromDate) {
          return false;
        }
        if (toDate && date > toDate) {
          return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime());
  }, [cardId, categoryId, from, kind, movements, period, query, tagId, to]);

  return (
    <Screen>
      <AppText variant="label" tone="muted">
        Movimientos
      </AppText>
      <AppText variant="title">Historial y filtros</AppText>
      <PeriodSwitcher />
      <TextField label="Buscar" value={query} onChangeText={setQuery} placeholder="Comercio o nota" />
      <TextField label="Desde" value={from} onChangeText={setFrom} placeholder="01/12/2026" />
      <TextField label="Hasta" value={to} onChangeText={setTo} placeholder="31/12/2026" />
      <ChoiceRow
        label="Tipo"
        value={kind}
        options={[
          { id: 'all', label: 'Todos' },
          { id: 'income', label: 'Ingreso' },
          { id: 'expense', label: 'Gasto' },
          { id: 'fixed', label: 'Gasto fijo' },
          { id: 'installment', label: 'Cuota' },
        ]}
        onChange={(id) => setKind(id as KindFilter)}
      />
      <ChoiceRow
        label="Tarjeta"
        value={cardId}
        options={[{ id: '', label: 'Todas' }, ...cards.map((card) => ({ id: card.id, label: card.name }))]}
        onChange={setCardId}
      />
      <ChoiceRow
        label="Categoría"
        value={categoryId}
        options={[{ id: '', label: 'Todas' }, ...categories.map((category) => ({ id: category.id, label: category.name }))]}
        onChange={setCategoryId}
      />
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
