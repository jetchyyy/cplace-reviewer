import type { Offer } from '../shared/billing';
import { formatPhp } from './plan';

/** The admin's own headline, or one written from the plan and price. */
export function offerHeadline(o: Pick<Offer, 'text' | 'plan' | 'kind' | 'value'>): string {
  if (o.text) return o.text;
  if (o.plan) return o.plan.finalPhp === 0 ? `${o.plan.name} for free` : `${o.plan.name} for ${formatPhp(o.plan.finalPhp)}`;
  return `${o.kind === 'percent' ? `${o.value}%` : formatPhp(o.value)} off Pro`;
}

/** "2d 10h 13m 17s", dropping leading zero units; null once it's over. */
export function timeLeft(endsAt: string, now: number): string | null {
  const s = Math.floor((Date.parse(endsAt) - now) / 1000);
  if (!(s > 0)) return null;
  const parts = [[Math.floor(s / 86400), 'd'], [Math.floor(s / 3600) % 24, 'h'], [Math.floor(s / 60) % 60, 'm'], [s % 60, 's']] as const;
  return parts.slice(parts.findIndex(([n]) => n > 0)).map(([n, u]) => n + u).join(' ');
}
