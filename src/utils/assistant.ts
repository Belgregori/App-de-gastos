import type { Category, Movement } from '@/types';
import { formatARS } from '@/utils/format';
import { categoryTotals, monthEvolution, summarizePeriod } from '@/utils/insights';
import { periodLabel, shiftPeriod } from '@/utils/period';
import { maskSensitiveText } from '@/utils/privacy';

export function answerLedgerQuestion(
  question: string,
  movements: Movement[],
  categories: Category[],
  period: string,
): string {
  const text = question.trim().toLowerCase();
  const summary = summarizePeriod(movements, period);
  const totals = categoryTotals(movements, period, categories);
  const top = totals[0];
  const previous = summarizePeriod(movements, shiftPeriod(period, -1));
  const fixed = movements
    .filter((movement) => movement.period === period && movement.type === 'expense' && movement.schedule === 'recurring')
    .reduce((sum, movement) => sum + movement.amountArs, 0);
  const leftover = summary.income - fixed;

  if (!text || text.includes('más') || text.includes('mas') || text.includes('fue')) {
    if (!top) {
      return 'Este mes todavía no hay gastos para comparar.';
    }
    return `Este mes se fue más plata en ${top.category.name}: ${formatARS(top.total)}.`;
  }

  if (text.includes('compar') || text.includes('mes anterior') || text.includes('versus')) {
    const delta = summary.expense - previous.expense;
    const direction = delta === 0 ? 'igual que' : delta > 0 ? 'más que' : 'menos que';
    return `En ${periodLabel(period)} gastaste ${formatARS(summary.expense)}, ${direction} el mes anterior (${formatARS(previous.expense)}).`;
  }

  if (text.includes('queda') || text.includes('libre') || text.includes('fijo')) {
    return `Después de los gastos fijos (${formatARS(fixed)}) te quedarían ${formatARS(leftover)} de los ingresos de ${periodLabel(period)}.`;
  }

  if (text.includes('evol') || text.includes('meses')) {
    return monthEvolution(movements, period)
      .map((item) => `${periodLabel(item.period)}: gastos ${formatARS(item.expense)}`)
      .join(' · ');
  }

  return maskSensitiveText(
    `Puedo decirte en qué se fue más plata, comparar meses o proyectar cuánto te queda libre según tus gastos fijos. Disponible ahora: ${formatARS(summary.available)}.`,
  );
}
