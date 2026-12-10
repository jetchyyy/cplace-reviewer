import { netRevenue, type AdminRevenueResponse, type RevenueBucket } from '../../shared/billing';

export type RangePreset = '7d' | '30d' | 'month' | '90d' | 'year' | 'all';

export interface DateRange {
  from: string;
  to: string;
  bucket: RevenueBucket;
}

const MANILA_OFFSET_MS = 8 * 3_600_000;
const DAY_MS = 86_400_000;

/** Current calendar date (YYYY-MM-DD) in Asia/Manila (UTC+8, no DST). */
export function manilaToday(nowMs = Date.now()): string {
  return new Date(nowMs + MANILA_OFFSET_MS).toISOString().slice(0, 10);
}

/** Add `deltaDays` calendar days to a YYYY-MM-DD date string. */
export function addDays(ymd: string, deltaDays: number): string {
  const ms = Date.parse(`${ymd}T00:00:00Z`);
  return new Date(ms + deltaDays * DAY_MS).toISOString().slice(0, 10);
}

/** Inclusive number of calendar days between `from` and `to` (YYYY-MM-DD). */
export function daysBetweenInclusive(from: string, to: string): number {
  const start = Date.parse(`${from}T00:00:00Z`);
  const end = Date.parse(`${to}T00:00:00Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end)) return 0;
  return Math.floor((end - start) / DAY_MS) + 1;
}

/** Auto-pick chart bucket from an inclusive date range: <=45d day, <=180d week, else month. */
export function pickBucket(from: string, to: string): RevenueBucket {
  const days = daysBetweenInclusive(from, to);
  if (days <= 45) return 'day';
  if (days <= 180) return 'week';
  return 'month';
}

/** Compute `{ from, to, bucket }` in Asia/Manila for a quick range preset. */
export function rangeFromPreset(preset: RangePreset, nowMs = Date.now()): DateRange {
  const to = manilaToday(nowMs);
  let from: string;
  switch (preset) {
    case '7d':
      from = addDays(to, -6);
      break;
    case '30d':
      from = addDays(to, -29);
      break;
    case 'month':
      from = `${to.slice(0, 7)}-01`;
      break;
    case '90d':
      from = addDays(to, -89);
      break;
    case 'year':
      from = `${to.slice(0, 4)}-01-01`;
      break;
    case 'all':
      // Worker caps ranges at 3 years (3 * 366 days); 3 * 365 days is always valid.
      from = addDays(to, -(3 * 365));
      return { from, to, bucket: 'month' };
  }
  return { from, to, bucket: pickBucket(from, to) };
}

/** Format a peso amount. Shows 2 decimals when fractional or `decimals: true`; handles negatives cleanly. */
export function formatPeso(amount: number, opts?: { decimals?: boolean }): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const rounded = Math.round(safe * 100) / 100;
  const neg = rounded < 0;
  const abs = Math.abs(rounded);
  const showDecimals = opts?.decimals === true || !Number.isInteger(abs);
  const formatted = abs.toLocaleString('en-PH', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  });
  return `${neg ? '-' : ''}₱${formatted}`;
}

/** Compact peso formatter for chart axes (e.g. ₱0, ₱1.5k, ₱2.3M). */
export function formatPesoCompact(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const neg = safe < 0;
  const abs = Math.abs(safe);
  const prefix = `${neg ? '-' : ''}₱`;
  if (abs >= 1_000_000) {
    const m = Math.round((abs / 1_000_000) * 10) / 10;
    return `${prefix}${m}M`;
  }
  if (abs >= 1_000) {
    const k = Math.round((abs / 1_000) * 10) / 10;
    return `${prefix}${k}k`;
  }
  return `${prefix}${Math.round(abs)}`;
}

/** Checkout conversion rate formatted as a percentage, or '—' when started is 0. */
export function conversionRate(paid: number, started: number): string {
  if (!Number.isFinite(started) || started <= 0) return '—';
  const pct = Math.round((paid / started) * 1000) / 10;
  return `${pct}%`;
}

/** Average order value (gross / paidCount), or null when there are no paid orders. */
export function averageOrder(grossPhp: number, paidCount: number): number | null {
  if (!Number.isFinite(paidCount) || paidCount <= 0) return null;
  return Math.round((grossPhp / paidCount) * 100) / 100;
}

/** Share percentage (0-100, 1 decimal), or '0%' when total <= 0. */
export function sharePercent(part: number, total: number): string {
  if (!Number.isFinite(total) || total <= 0) return '0%';
  const pct = Math.round((part / total) * 1000) / 10;
  return `${pct}%`;
}

const METHOD_LABELS: Record<string, string> = {
  gcash: 'GCash',
  card: 'Credit/debit card',
  shopee_pay: 'ShopeePay',
  qrph_netbank: 'QR Ph',
  qrph: 'QR Ph',
  paymaya: 'Maya',
  maya: 'Maya',
  grabpay: 'GrabPay',
  billease: 'BillEase',
  'auto-renew': 'Auto-renew',
  hitpay: 'HitPay',
  manual: 'Manual',
};

/** Turn a raw paymentType / method key into a readable label. */
export function formatMethodName(raw: string | null | undefined): string {
  if (!raw) return 'Other';
  const key = raw.trim().toLowerCase();
  return METHOD_LABELS[key] ?? raw;
}

/** Short label for a YYYY-MM-DD series bucket (timezone-safe UTC formatting). */
export function formatBucketLabel(ymd: string, bucket: RevenueBucket): string {
  const ms = Date.parse(`${ymd}T00:00:00Z`);
  if (!Number.isFinite(ms)) return ymd;
  const d = new Date(ms);
  if (bucket === 'month') {
    return d.toLocaleDateString('en-PH', { month: 'short', year: 'numeric', timeZone: 'UTC' });
  }
  const short = d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  return bucket === 'week' ? `Wk ${short}` : short;
}

/** Escape a single cell for RFC 4180 CSV output. */
export function csvEscape(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/** Build a CSV document from a header row and data rows. */
export function buildCsv(headers: readonly string[], rows: readonly (readonly (string | number | null | undefined)[])[]): string {
  const lines = [headers.map(csvEscape).join(',')];
  for (const row of rows) {
    lines.push(row.map(csvEscape).join(','));
  }
  return lines.join('\r\n');
}

/** CSV export for the revenue time series. */
export function buildSeriesCsv(series: AdminRevenueResponse['series'], bucket: RevenueBucket): string {
  const headers = [`Bucket (${bucket})`, 'Payments', 'Gross (PHP)', 'Refunds (PHP)', 'Fees (PHP)', 'Net (PHP)'];
  const rows = series.map((row) => [
    row.bucket,
    row.count,
    row.grossPhp,
    row.refundsPhp,
    row.feesPhp,
    netRevenue(row),
  ]);
  return buildCsv(headers, rows);
}

/** CSV export for the revenue by-plan breakdown. */
export function buildByPlanCsv(byPlan: AdminRevenueResponse['byPlan']): string {
  const totalGross = byPlan.reduce((sum, r) => sum + r.grossPhp, 0);
  const headers = ['Plan ID', 'Plan', 'Payments', 'Gross (PHP)', 'Share (%)'];
  const rows = byPlan.map((row) => [
    row.planId,
    row.planName,
    row.count,
    row.grossPhp,
    sharePercent(row.grossPhp, totalGross),
  ]);
  return buildCsv(headers, rows);
}
