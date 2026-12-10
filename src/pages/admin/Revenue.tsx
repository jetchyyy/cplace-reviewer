import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, RefreshCw } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { netRevenue, type AdminRevenueResponse, type RevenueBucket } from '../../shared/billing';
import { cn } from '../../lib/utils';
import {
  averageOrder,
  buildByPlanCsv,
  buildSeriesCsv,
  conversionRate,
  daysBetweenInclusive,
  formatBucketLabel,
  formatMethodName,
  formatPeso,
  formatPesoCompact,
  manilaToday,
  pickBucket,
  rangeFromPreset,
  sharePercent,
  type RangePreset,
} from './revenueHelpers';
import { SubscriptionsSection } from './SubscriptionsSection';
import { useAdminData } from './useAdmin';
import { Badge, Btn, ErrorNote, Loading, PageTitle, Panel, Stat, fmt } from './ui';

const PRESETS: { id: RangePreset; label: string }[] = [
  { id: '7d', label: 'Last 7 days' },
  { id: '30d', label: 'Last 30 days' },
  { id: 'month', label: 'This month' },
  { id: '90d', label: 'Last 90 days' },
  { id: 'year', label: 'This year' },
  { id: 'all', label: 'All time (3y)' },
];

const BUCKETS: { id: RevenueBucket; label: string }[] = [
  { id: 'day', label: 'Day' },
  { id: 'week', label: 'Week' },
  { id: 'month', label: 'Month' },
];

const CHART_COLORS = ['#3B82F6', '#FF6F07', '#22C55E', '#8B5CF6', '#EC4899', '#14B8A6', '#F59E0B'];
const PROVIDER_COLORS: Record<'manual' | 'hitpay', string> = {
  hitpay: '#3B82F6',
  manual: '#FF6F07',
};

const dateInputClass =
  'h-9 px-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100';

function downloadCsv(filename: string, csv: string) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

interface SeriesPoint {
  bucket: string;
  label: string;
  grossPhp: number;
  refundsPhp: number;
  feesPhp: number;
  netPhp: number;
  count: number;
}

const SeriesTooltip: React.FC<{ active?: boolean; payload?: { payload?: SeriesPoint }[] }> = ({ active, payload }) => {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return (
    <div className="rounded-xl bg-navy text-warm-white border border-slate-700 px-3 py-2 text-xs shadow-lg space-y-1">
      <p className="font-semibold text-white">{point.label}</p>
      <p className="text-slate-300 tabular-nums">
        Gross: <strong className="text-blue-300">{formatPeso(point.grossPhp)}</strong>
      </p>
      <p className="text-slate-300 tabular-nums">
        Net: <strong className="text-orange-300">{formatPeso(point.netPhp)}</strong>
      </p>
      {point.refundsPhp > 0 && (
        <p className="text-slate-300 tabular-nums">Refunds: {formatPeso(point.refundsPhp)}</p>
      )}
      {point.feesPhp > 0 && (
        <p className="text-slate-300 tabular-nums">HitPay fees: {formatPeso(point.feesPhp)}</p>
      )}
      <p className="text-slate-400 tabular-nums">
        {fmt(point.count)} {point.count === 1 ? 'payment' : 'payments'}
      </p>
    </div>
  );
};

interface BreakdownTipItem {
  name: string;
  grossPhp: number;
  count: number;
  feesPhp?: number;
}

const BreakdownTooltip: React.FC<{ active?: boolean; payload?: { payload?: BreakdownTipItem }[] }> = ({
  active,
  payload,
}) => {
  const item = payload?.[0]?.payload;
  if (!active || !item) return null;
  return (
    <div className="rounded-xl bg-navy text-warm-white border border-slate-700 px-3 py-2 text-xs shadow-lg space-y-0.5">
      <p className="font-semibold text-white">{item.name}</p>
      <p className="text-slate-200 tabular-nums">Gross: {formatPeso(item.grossPhp)}</p>
      {item.feesPhp !== undefined && item.feesPhp > 0 && (
        <p className="text-slate-300 tabular-nums">Fees: {formatPeso(item.feesPhp)}</p>
      )}
      <p className="text-slate-400 tabular-nums">
        {fmt(item.count)} {item.count === 1 ? 'payment' : 'payments'}
      </p>
    </div>
  );
};

const Revenue: React.FC = () => {
  const initial = useMemo(() => rangeFromPreset('30d'), []);
  const [preset, setPreset] = useState<RangePreset | 'custom'>('30d');
  const [from, setFrom] = useState(initial.from);
  const [to, setTo] = useState(initial.to);
  const [bucket, setBucket] = useState<RevenueBucket>(initial.bucket);
  const [subRefreshKey, setSubRefreshKey] = useState(0);

  const today = manilaToday();

  const rangeValidationError = useMemo(() => {
    if (!from || !to) return 'Pick both a start date and an end date.';
    if (from > to) return 'The start date is after the end date.';
    if (daysBetweenInclusive(from, to) > 3 * 366 + 1) return 'Pick a range of at most 3 years.';
    return null;
  }, [from, to]);

  const queryPath = rangeValidationError
    ? null
    : `/api/admin/revenue?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&bucket=${bucket}`;

  const { data, error, loading, reload } = useAdminData<AdminRevenueResponse>(queryPath);

  const applyPreset = (next: RangePreset) => {
    const r = rangeFromPreset(next);
    setPreset(next);
    setFrom(r.from);
    setTo(r.to);
    setBucket(r.bucket);
  };

  const onCustomDate = (nextFrom: string, nextTo: string) => {
    setPreset('custom');
    setFrom(nextFrom);
    setTo(nextTo);
    if (nextFrom && nextTo && nextFrom <= nextTo) {
      setBucket(pickBucket(nextFrom, nextTo));
    }
  };

  const refreshAll = () => {
    reload();
    setSubRefreshKey((k) => k + 1);
  };

  const seriesChart = useMemo<SeriesPoint[]>(() => {
    if (!data) return [];
    return data.series.map((s) => ({
      ...s,
      label: formatBucketLabel(s.bucket, data.bucket),
      netPhp: netRevenue(s),
    }));
  }, [data]);

  const planChart = useMemo(() => {
    if (!data) return [];
    return data.byPlan.map((p) => ({
      name: p.planName || p.planId,
      grossPhp: p.grossPhp,
      count: p.count,
    }));
  }, [data]);

  const methodChart = useMemo(() => {
    if (!data) return [];
    return data.byMethod.map((m) => ({
      raw: m.method,
      name: formatMethodName(m.method),
      grossPhp: m.grossPhp,
      count: m.count,
    }));
  }, [data]);

  const providerChart = useMemo(() => {
    if (!data) return [];
    return (['hitpay', 'manual'] as const).map((key) => {
      const found = data.byProvider.find((p) => p.provider === key);
      return {
        provider: key,
        name: key === 'hitpay' ? 'HitPay' : 'Manual',
        grossPhp: found?.grossPhp ?? 0,
        feesPhp: found?.feesPhp ?? 0,
        count: found?.count ?? 0,
      };
    });
  }, [data]);

  const totalPlanGross = useMemo(() => (data ? data.byPlan.reduce((s, r) => s + r.grossPhp, 0) : 0), [data]);
  const totalMethodGross = useMemo(() => (data ? data.byMethod.reduce((s, r) => s + r.grossPhp, 0) : 0), [data]);
  const totalProviderGross = useMemo(() => providerChart.reduce((s, r) => s + r.grossPhp, 0), [providerChart]);

  const totals = data?.totals;
  const avgOrder = totals ? averageOrder(totals.grossPhp, totals.paidCount) : null;

  return (
    <>
      <PageTitle
        title="Revenue"
        sub="Gross & net revenue, HitPay fees, checkout conversion, and recurring subscriptions (Asia/Manila dates)."
        actions={
          <Btn onClick={refreshAll} disabled={loading}>
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </Btn>
        }
      />

      {/* Range presets, custom dates, and bucket controls */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 mb-6 space-y-3">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Date range presets">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={preset === p.id}
              onClick={() => applyPreset(p.id)}
              className={cn(
                'h-8 px-3 rounded-lg text-xs font-semibold transition-colors',
                preset === p.id
                  ? 'bg-navy text-warm-white dark:bg-blue-500 dark:text-slate-900'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200',
              )}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-end justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span>From</span>
              <input
                type="date"
                value={from}
                max={to || today}
                onChange={(e) => onCustomDate(e.target.value, to)}
                className={dateInputClass}
                aria-label="Start date"
              />
            </label>
            <label className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span>To</span>
              <input
                type="date"
                value={to}
                min={from || undefined}
                max={today}
                onChange={(e) => onCustomDate(from, e.target.value)}
                className={dateInputClass}
                aria-label="End date"
              />
            </label>
          </div>

          <div className="flex items-center gap-1.5" role="group" aria-label="Chart bucket">
            <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">Group by:</span>
            {BUCKETS.map((b) => (
              <button
                key={b.id}
                type="button"
                aria-pressed={bucket === b.id}
                onClick={() => setBucket(b.id)}
                className={cn(
                  'h-8 px-2.5 rounded-lg text-xs font-semibold transition-colors',
                  bucket === b.id
                    ? 'bg-blue-500 text-slate-900'
                    : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800',
                )}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {rangeValidationError && (
        <div className="mb-6">
          <ErrorNote error={rangeValidationError} />
        </div>
      )}
      {error && (
        <div className="mb-6">
          <ErrorNote error={error} />
        </div>
      )}

      {loading && !data && !rangeValidationError ? (
        <Loading />
      ) : data && totals ? (
        <div className="space-y-6">
          {/* Lifetime strip */}
          <div className="rounded-2xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200/70 dark:border-slate-800 px-4 py-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs sm:text-sm">
            <span className="font-display font-semibold text-slate-700 dark:text-slate-200">Lifetime totals</span>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 tabular-nums text-slate-600 dark:text-slate-300">
              <span>
                Gross: <strong className="text-slate-900 dark:text-slate-50">{formatPeso(data.lifetime.grossPhp)}</strong>
              </span>
              <span>
                Net:{' '}
                <strong className="text-slate-900 dark:text-slate-50">
                  {formatPeso(netRevenue(data.lifetime))}
                </strong>
              </span>
              <span>
                Refunds: <strong>{formatPeso(data.lifetime.refundsPhp)}</strong>
              </span>
              <span>
                Fees: <strong>{formatPeso(data.lifetime.feesPhp)}</strong>
              </span>
              <span>
                Paid: <strong>{fmt(data.lifetime.paidCount)}</strong>
              </span>
            </div>
          </div>

          {/* KPI tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            <Stat
              label="Net revenue"
              value={formatPeso(netRevenue(totals))}
              hint="Gross − refunds − fees"
            />
            <Stat
              label="Gross revenue"
              value={formatPeso(totals.grossPhp)}
              hint={totals.discountsPhp > 0 ? `${formatPeso(totals.discountsPhp)} promo discounts` : 'Before refunds & fees'}
            />
            <Stat label="Refunds" value={formatPeso(totals.refundsPhp)} hint="Refunded in range" />
            <Stat label="HitPay fees" value={formatPeso(totals.feesPhp)} hint="Recorded processing fees" />

            <Stat
              label="Paid payments"
              value={fmt(totals.paidCount)}
              hint={
                [
                  totals.renewalsCount > 0 ? `${fmt(totals.renewalsCount)} renewals` : null,
                  totals.freePromoCount > 0 ? `${fmt(totals.freePromoCount)} free w/ promo` : null,
                ]
                  .filter(Boolean)
                  .join(' · ') || 'Approved & refunded'
              }
            />
            <Stat
              label="Paying users"
              value={fmt(totals.payingUsers)}
              hint={`${fmt(totals.newPayingUsers)} new paying`}
            />
            <Stat
              label="Average order"
              value={avgOrder !== null ? formatPeso(avgOrder) : '—'}
              hint="Gross ÷ paid payments"
            />
            <Stat label="MRR" value={formatPeso(totals.mrrPhp)} hint="From active auto-renew" />

            <Stat
              label="Active subscriptions"
              value={fmt(totals.activeSubscriptions)}
              hint={
                totals.cancelledSubscriptions > 0
                  ? `+ ${fmt(totals.pastDueSubscriptions)} past due · ${fmt(totals.cancelledSubscriptions)} cancelled`
                  : `+ ${fmt(totals.pastDueSubscriptions)} past due`
              }
            />
            <Stat label="Active Pro accounts" value={fmt(totals.activePro)} hint="Right now, all sources" />
            <Stat
              label="Checkout conversion"
              value={conversionRate(totals.checkoutsPaid, totals.checkoutsStarted)}
              hint={
                totals.checkoutsStarted > 0
                  ? `${fmt(totals.checkoutsPaid)} of ${fmt(totals.checkoutsStarted)} paid`
                  : 'No HitPay checkouts in range'
              }
            />
            <Link to="/admin/payments" className="block">
              <Stat
                label="Pending manual"
                value={fmt(totals.pendingCount)}
                tone={totals.pendingCount > 0 ? 'alert' : 'default'}
                hint={`${formatPeso(totals.pendingPhp)} waiting review →`}
              />
            </Link>
          </div>

          {/* Revenue over time chart */}
          <Panel
            title="Revenue over time"
            right={
              <Btn
                onClick={() =>
                  downloadCsv(
                    `ceepa-revenue-series-${data.from}-to-${data.to}.csv`,
                    buildSeriesCsv(data.series, data.bucket),
                  )
                }
                disabled={!data.series.length}
              >
                <Download className="w-4 h-4" /> Download CSV
              </Btn>
            }
          >
            {!seriesChart.length || seriesChart.every((d) => d.grossPhp === 0 && d.refundsPhp === 0) ? (
              <p className="py-12 text-center text-sm text-slate-500">No revenue recorded in this date range.</p>
            ) : (
              <div className="h-72 -ml-2">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={seriesChart} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#8792A3" strokeOpacity={0.2} vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: '#8792A3' }}
                      tickLine={false}
                      axisLine={false}
                      interval="preserveStartEnd"
                      minTickGap={24}
                    />
                    <YAxis
                      tickFormatter={formatPesoCompact}
                      tick={{ fontSize: 11, fill: '#8792A3' }}
                      tickLine={false}
                      axisLine={false}
                      width={52}
                    />
                    <Tooltip content={<SeriesTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="grossPhp" name="Gross" fill="#3B82F6" radius={[4, 4, 0, 0]} maxBarSize={36} />
                    <Line
                      type="monotone"
                      dataKey="netPhp"
                      name="Net (gross − refunds − fees)"
                      stroke="#FF6F07"
                      strokeWidth={2.5}
                      dot={seriesChart.length <= 20 ? { r: 3, fill: '#FF6F07' } : false}
                      activeDot={{ r: 5 }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            )}
          </Panel>

          {/* Breakdown charts */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Revenue by plan (horizontal bar) */}
            <Panel title="Revenue by plan">
              {!planChart.length ? (
                <p className="py-10 text-center text-sm text-slate-500">No paid plans in this range.</p>
              ) : (
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={planChart} layout="vertical" margin={{ top: 4, right: 16, left: 4, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#8792A3" strokeOpacity={0.2} horizontal={false} />
                      <XAxis
                        type="number"
                        tickFormatter={formatPesoCompact}
                        tick={{ fontSize: 11, fill: '#8792A3' }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={104}
                        tick={{ fontSize: 11, fill: '#8792A3' }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip content={<BreakdownTooltip />} />
                      <Bar dataKey="grossPhp" name="Gross" radius={[0, 6, 6, 0]} maxBarSize={24}>
                        {planChart.map((entry, idx) => (
                          <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Panel>

            {/* Revenue by payment method (donut) */}
            <Panel title="By payment method">
              {!methodChart.length ? (
                <p className="py-10 text-center text-sm text-slate-500">No payment method data in this range.</p>
              ) : (
                <div className="space-y-3">
                  <div className="h-44">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={methodChart}
                          dataKey="grossPhp"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={44}
                          outerRadius={72}
                          paddingAngle={2}
                        >
                          {methodChart.map((entry, idx) => (
                            <Cell key={entry.raw} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip content={<BreakdownTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <ul className="space-y-1.5 text-xs">
                    {methodChart.slice(0, 5).map((m, idx) => (
                      <li key={m.raw} className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                            aria-hidden
                          />
                          <span className="truncate text-slate-700 dark:text-slate-200">{m.name}</span>
                        </span>
                        <span className="tabular-nums font-semibold text-slate-900 dark:text-slate-50 shrink-0">
                          {formatPeso(m.grossPhp)} ({sharePercent(m.grossPhp, totalMethodGross)})
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Panel>

            {/* Manual vs HitPay split */}
            <Panel title="Manual vs HitPay">
              {totalProviderGross <= 0 ? (
                <p className="py-10 text-center text-sm text-slate-500">No paid payments in this range.</p>
              ) : (
                <div className="space-y-4">
                  <div className="h-36">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={providerChart} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#8792A3" strokeOpacity={0.2} vertical={false} />
                        <XAxis
                          dataKey="name"
                          tick={{ fontSize: 11, fill: '#8792A3' }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          tickFormatter={formatPesoCompact}
                          tick={{ fontSize: 11, fill: '#8792A3' }}
                          tickLine={false}
                          axisLine={false}
                          width={46}
                        />
                        <Tooltip content={<BreakdownTooltip />} />
                        <Bar dataKey="grossPhp" name="Gross" radius={[6, 6, 0, 0]} maxBarSize={44}>
                          {providerChart.map((entry) => (
                            <Cell key={entry.provider} fill={PROVIDER_COLORS[entry.provider]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {providerChart.map((p) => (
                      <div
                        key={p.provider}
                        className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-0.5"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-semibold text-slate-800 dark:text-slate-100">{p.name}</span>
                          <Badge tone={p.provider === 'hitpay' ? 'orange' : 'default'}>
                            {sharePercent(p.grossPhp, totalProviderGross)}
                          </Badge>
                        </div>
                        <p className="font-display font-bold text-base tabular-nums text-slate-900 dark:text-slate-50">
                          {formatPeso(p.grossPhp)}
                        </p>
                        <p className="text-slate-500 dark:text-slate-400 tabular-nums">
                          {fmt(p.count)} paid
                          {p.feesPhp > 0 ? ` · ${formatPeso(p.feesPhp)} fees` : ''}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Panel>
          </div>

          {/* Breakdown tables */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* By plan table */}
            <Panel
              title="By plan"
              right={
                <Btn
                  onClick={() =>
                    downloadCsv(
                      `ceepa-revenue-by-plan-${data.from}-to-${data.to}.csv`,
                      buildByPlanCsv(data.byPlan),
                    )
                  }
                  disabled={!data.byPlan.length}
                >
                  <Download className="w-4 h-4" /> CSV
                </Btn>
              }
            >
              {!data.byPlan.length ? (
                <p className="py-6 text-center text-sm text-slate-500">No plan revenue in this range.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800">
                        <th className="font-medium py-2 pr-4">Plan</th>
                        <th className="font-medium py-2 pr-4 text-right">Payments</th>
                        <th className="font-medium py-2 pr-4 text-right">Gross</th>
                        <th className="font-medium py-2 text-right">Share</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.byPlan.map((row) => (
                        <tr
                          key={row.planId}
                          className="border-b last:border-0 border-slate-100 dark:border-slate-800"
                        >
                          <td className="py-2.5 pr-4 font-medium text-slate-900 dark:text-slate-50">
                            {row.planName || row.planId}
                          </td>
                          <td className="py-2.5 pr-4 text-right tabular-nums text-slate-600 dark:text-slate-300">
                            {fmt(row.count)}
                          </td>
                          <td className="py-2.5 pr-4 text-right font-semibold tabular-nums text-slate-900 dark:text-slate-50">
                            {formatPeso(row.grossPhp)}
                          </td>
                          <td className="py-2.5 text-right tabular-nums text-slate-500 dark:text-slate-400">
                            {sharePercent(row.grossPhp, totalPlanGross)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>

            {/* By payment method table */}
            <Panel title="By payment method">
              {!data.byMethod.length ? (
                <p className="py-6 text-center text-sm text-slate-500">No method breakdown in this range.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800">
                        <th className="font-medium py-2 pr-4">Method</th>
                        <th className="font-medium py-2 pr-4 text-right">Payments</th>
                        <th className="font-medium py-2 pr-4 text-right">Gross</th>
                        <th className="font-medium py-2 text-right">Share</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.byMethod.map((row) => (
                        <tr
                          key={row.method}
                          className="border-b last:border-0 border-slate-100 dark:border-slate-800"
                        >
                          <td className="py-2.5 pr-4 font-medium text-slate-900 dark:text-slate-50">
                            {formatMethodName(row.method)}
                          </td>
                          <td className="py-2.5 pr-4 text-right tabular-nums text-slate-600 dark:text-slate-300">
                            {fmt(row.count)}
                          </td>
                          <td className="py-2.5 pr-4 text-right font-semibold tabular-nums text-slate-900 dark:text-slate-50">
                            {formatPeso(row.grossPhp)}
                          </td>
                          <td className="py-2.5 text-right tabular-nums text-slate-500 dark:text-slate-400">
                            {sharePercent(row.grossPhp, totalMethodGross)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>
          </div>

          {/* By promo code table */}
          <Panel title="By promo code">
            {!data.byPromo.length ? (
              <p className="py-6 text-center text-sm text-slate-500">No promo codes used in this range.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800">
                      <th className="font-medium py-2 pr-4">Promo code</th>
                      <th className="font-medium py-2 pr-4 text-right">Uses</th>
                      <th className="font-medium py-2 pr-4 text-right">Discount given</th>
                      <th className="font-medium py-2 text-right">Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.byPromo.map((row) => (
                      <tr
                        key={row.code}
                        className="border-b last:border-0 border-slate-100 dark:border-slate-800"
                      >
                        <td className="py-2.5 pr-4 font-mono font-bold text-slate-900 dark:text-slate-50">
                          {row.code}
                        </td>
                        <td className="py-2.5 pr-4 text-right tabular-nums text-slate-600 dark:text-slate-300">
                          {fmt(row.uses)}
                        </td>
                        <td className="py-2.5 pr-4 text-right tabular-nums text-slate-600 dark:text-slate-300">
                          {formatPeso(row.discountPhp)}
                        </td>
                        <td className="py-2.5 text-right font-semibold tabular-nums text-slate-900 dark:text-slate-50">
                          {formatPeso(row.grossPhp)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          {/* Subscriptions table */}
          <SubscriptionsSection key={subRefreshKey} />
        </div>
      ) : (
        /* Even if revenue errored (e.g. range error), keep subscriptions accessible if no migration error */
        !error && (
          <div className="mt-6">
            <SubscriptionsSection key={subRefreshKey} />
          </div>
        )
      )}
    </>
  );
};

export default Revenue;
