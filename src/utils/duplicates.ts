import type { Movement } from '@/types';
import { dateFromIso } from '@/utils/dates';

function sameDay(left: string, right: string): boolean {
  const a = dateFromIso(left);
  const b = dateFromIso(right);
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function similarText(left: string, right: string): boolean {
  const a = left.trim().toLowerCase();
  const b = right.trim().toLowerCase();
  if (!a || !b) {
    return true;
  }
  return a === b || a.includes(b) || b.includes(a);
}

export function findDuplicate(existing: Movement[], candidate: Pick<Movement, 'amountArs' | 'occurredAt' | 'merchant' | 'note' | 'type'>): Movement | null {
  return (
    existing.find(
      (movement) =>
        movement.type === candidate.type &&
        Math.abs(movement.amountArs - candidate.amountArs) < 0.01 &&
        sameDay(movement.occurredAt, candidate.occurredAt) &&
        (similarText(movement.merchant, candidate.merchant) || similarText(movement.note, candidate.note)),
    ) ?? null
  );
}
