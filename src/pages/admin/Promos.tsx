import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Megaphone, Pencil, Plus, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import { api } from '../../lib/api';
import { formatPhp } from '../../lib/plan';
import { cn } from '../../lib/utils';
import { OFFER_TEXT_MAX, type AdminBillingResponse, type Plan, type PromoCode, type PromoKind } from '../../shared/billing';
import { OfferBanner } from '../../components/layout/OfferBanner';
import { offerHeadline } from '../../lib/offer';
import { Dialog } from './Dialog';
import {
  buildCreatePromoPayload,
  buildEditPromoPayload,
  emptyPromoDraft,
  formatPromoDiscount,
  formatPromoPlans,
  formatPromoWindow,
  generatePromoCode,
  getPromoStatus,
  localInputToIso,
  matchesPromoFilter,
  previewPromoPlans,
  promoToDraft,
  type PromoFilter,
  type PromoFormDraft,
  type PromoStatus,
} from './promoHelpers';
import { Badge, Btn, ErrorNote, Loading, PageTitle, Tabs, dateTime, fmt, useCanEdit } from './ui';
import { useAdminAction, useAdminData } from './useAdmin';

const field =
  'w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-base sm:text-sm text-slate-900 dark:text-slate-50 disabled:opacity-60';

const STATUS_META: Record<PromoStatus, { label: string; tone: 'green' | 'orange' | 'red' | 'default' }> = {
  active: { label: 'Active', tone: 'green' },
  scheduled: { label: 'Scheduled', tone: 'orange' },
  expired: { label: 'Expired', tone: 'red' },
  used_up: { label: 'Used up', tone: 'red' },
  off: { label: 'Off', tone: 'default' },
};

const BANNER_PLACES = { both: 'Banner: landing page and app', landing: 'Banner: landing page', app: 'Banner: app' };

const PromoCard: React.FC<{
  promo: PromoCode;
  status: PromoStatus;
  plans: readonly Plan[];
  canEdit: boolean;
  busy: boolean;
  onToggleActive: (promo: PromoCode) => void;
  onToggleBanner: (promo: PromoCode) => void;
  onEdit: (promo: PromoCode) => void;
  onDelete: (promo: PromoCode) => void;
}> = ({ promo, status, plans, canEdit, busy, onToggleActive, onToggleBanner, onEdit, onDelete }) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(promo.code);
      setCopied(true);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard may be blocked; text is select-all */
    }
  };

  const statusInfo = STATUS_META[status];
  const usagePct =
    promo.maxUses !== null && promo.maxUses > 0 ? Math.min(100, Math.round((promo.uses / promo.maxUses) * 100)) : 0;

  return (
    <li className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 sm:p-5">
      {/* Code block + discount & status badges */}
      <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-lg sm:text-xl font-bold tracking-wider text-slate-900 dark:text-slate-50 select-all break-all">
              {promo.code}
            </span>
            <Badge tone="orange">{formatPromoDiscount(promo.kind, promo.value)}</Badge>
            <Badge tone={statusInfo.tone}>{statusInfo.label}</Badge>
            {promo.banner && <Badge tone="orange">{BANNER_PLACES[promo.banner]}</Badge>}
          </div>
        </div>
        <Btn onClick={copyCode} aria-label={`Copy promo code ${promo.code}`} className="shrink-0">
          {copied ? <Check className="w-4 h-4 text-green-600 dark:text-green-400" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Copied' : 'Copy'}
        </Btn>
      </div>

      {/* Metadata grid */}
      <dl className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-3 text-sm">
        <div>
          <dt className="text-xs text-slate-500 dark:text-slate-400">Plans</dt>
          <dd className="font-medium text-slate-900 dark:text-slate-50 mt-0.5">
            {formatPromoPlans(promo.planIds, plans)}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-slate-500 dark:text-slate-400">Usage</dt>
          <dd className="mt-0.5">
            <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-50">
              {fmt(promo.uses)} / {promo.maxUses !== null ? fmt(promo.maxUses) : 'unlimited'}
            </span>
            {promo.maxUses !== null && (
              <div
                className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mt-1.5 max-w-[160px]"
                aria-hidden
              >
                <div
                  className={cn('h-full rounded-full', promo.uses >= promo.maxUses ? 'bg-red-500' : 'bg-blue-500')}
                  style={{ width: `${usagePct}%` }}
                />
              </div>
            )}
            <span className="block text-xs text-slate-500 dark:text-slate-400 mt-1">
              {fmt(promo.perUserLimit)} per user
            </span>
          </dd>
        </div>

        <div>
          <dt className="text-xs text-slate-500 dark:text-slate-400">Date window</dt>
          <dd className="text-slate-700 dark:text-slate-200 mt-0.5">
            {formatPromoWindow(promo.startsAt, promo.endsAt, dateTime)}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-slate-500 dark:text-slate-400">Discount given</dt>
          <dd className="mt-0.5">
            <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-50">
              {formatPhp(promo.discountGivenPhp)}
            </span>
            <span className="block text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {fmt(promo.approvedUses)} approved {promo.approvedUses === 1 ? 'payment' : 'payments'}
            </span>
          </dd>
        </div>
      </dl>

      {promo.note && (
        <p className="mt-3 text-sm text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-950 rounded-xl px-3 py-2 whitespace-pre-line">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-0.5">Internal note</span>
          {promo.note}
        </p>
      )}

      {canEdit && (
        <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Btn disabled={busy} onClick={() => onToggleActive(promo)} aria-pressed={promo.active}>
            {promo.active ? 'Turn off' : 'Turn on'}
          </Btn>
          <Btn disabled={busy} onClick={() => onToggleBanner(promo)}>
            <Megaphone className="w-4 h-4" /> {promo.banner ? 'Hide banner' : 'Show banner'}
          </Btn>
          <Btn disabled={busy} onClick={() => onEdit(promo)}>
            <Pencil className="w-4 h-4" /> Edit
          </Btn>
          <Btn disabled={busy} onClick={() => onDelete(promo)} aria-label={`Delete ${promo.code}`}>
            <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" /> Delete
          </Btn>
        </div>
      )}
    </li>
  );
};

const Promos: React.FC = () => {
  const canEdit = useCanEdit();
  const promos = useAdminData<{ items: PromoCode[] }>('/api/admin/promos');
  const billing = useAdminData<AdminBillingResponse>('/api/admin/billing');
  const toggleAction = useAdminAction();

  const [filter, setFilter] = useState<PromoFilter>('all');
  const [notice, setNotice] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PromoCode | null>(null);
  const [form, setForm] = useState<PromoFormDraft>(() => emptyPromoDraft());
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleting, setDeleting] = useState<PromoCode | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const allPlans = useMemo(() => billing.data?.plans ?? [], [billing.data?.plans]);
  const paidPlans = useMemo(() => allPlans.filter((p) => p.kind === 'paid'), [allPlans]);

  const itemsWithStatus = useMemo(() => {
    const now = Date.now();
    return (promos.data?.items ?? []).map((promo) => ({
      promo,
      status: getPromoStatus(promo, now),
    }));
  }, [promos.data]);

  const counts = useMemo(() => {
    let active = 0;
    let ended = 0;
    let off = 0;
    for (const { status } of itemsWithStatus) {
      if (status === 'active') active += 1;
      else if (status === 'expired' || status === 'used_up') ended += 1;
      else if (status === 'off') off += 1;
    }
    return { all: itemsWithStatus.length, active, ended, off };
  }, [itemsWithStatus]);

  const visibleItems = useMemo(
    () => itemsWithStatus.filter(({ status }) => matchesPromoFilter(status, filter)),
    [itemsWithStatus, filter],
  );

  const livePreviews = useMemo(() => {
    const raw = form.value.trim();
    if (!raw) return [];
    const n = Number(raw);
    const maxVal = form.kind === 'percent' ? 100 : 1_000_000;
    if (!Number.isInteger(n) || n < 1 || n > maxVal) return [];
    const selected = form.allPlans ? null : form.planIds;
    if (selected !== null && selected.length === 0) return [];
    return previewPromoPlans(paidPlans, selected, form.kind, n);
  }, [form.value, form.kind, form.allPlans, form.planIds, paidPlans]);

  // What the banner will say, from what's typed so far.
  const onePlan = livePreviews.length === 1 ? livePreviews[0] : null;
  const bannerDraft = {
    id: 0,
    code: (editing?.code ?? form.code.trim()) || 'CODE',
    text: form.bannerText.trim() || null,
    kind: form.kind,
    value: Number(form.value) || 0,
    endsAt: localInputToIso(form.endsAt),
    plan: onePlan && { id: onePlan.planId, name: onePlan.planName, originalPhp: onePlan.originalPhp, finalPhp: onePlan.finalPhp },
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyPromoDraft());
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (promo: PromoCode) => {
    setEditing(promo);
    setForm(promoToDraft(promo));
    setFormError(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setFormError(null);
  };

  const setKind = (kind: PromoKind) => {
    setFormError(null);
    setForm((f) => {
      let nextVal = f.value;
      if (kind === 'percent' && nextVal.trim() !== '') {
        const n = Number(nextVal.trim());
        if (Number.isFinite(n) && n > 100) nextVal = '100';
      }
      return { ...f, kind, value: nextVal };
    });
  };

  const togglePlanId = (planId: string) => {
    setFormError(null);
    setForm((f) => {
      const exists = f.planIds.includes(planId);
      const nextIds = exists ? f.planIds.filter((id) => id !== planId) : [...f.planIds, planId];
      return { ...f, allPlans: false, planIds: nextIds };
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    setFormError(null);

    if (editing) {
      const { payload, error } = buildEditPromoPayload(form);
      if (error || !payload) {
        setFormError(error ?? 'Check the form fields and try again.');
        return;
      }
      setSaving(true);
      try {
        await api(`/api/admin/promos/${editing.id}`, { method: 'PATCH', body: payload });
        setNotice(`Updated promo code "${editing.code}".`);
        setModalOpen(false);
        promos.reload();
      } catch (err) {
        setFormError((err as Error).message);
      } finally {
        setSaving(false);
      }
    } else {
      const { payload, error } = buildCreatePromoPayload(form);
      if (error || !payload) {
        setFormError(error ?? 'Check the form fields and try again.');
        return;
      }
      setSaving(true);
      try {
        await api<{ ok: true; id: number }>('/api/admin/promos', { method: 'POST', body: payload });
        setNotice(`Created promo code "${payload.code}".`);
        setModalOpen(false);
        promos.reload();
      } catch (err) {
        setFormError((err as Error).message);
      } finally {
        setSaving(false);
      }
    }
  };

  const toggleActive = (promo: PromoCode) => {
    setNotice(null);
    toggleAction.run(
      () => api(`/api/admin/promos/${promo.id}`, { method: 'PATCH', body: { active: !promo.active } }),
      () => {
        setNotice(`"${promo.code}" is now ${promo.active ? 'off' : 'active'}.`);
        promos.reload();
      },
    );
  };

  const toggleBanner = (promo: PromoCode) => {
    setNotice(null);
    toggleAction.run(
      () => api(`/api/admin/promos/${promo.id}`, { method: 'PATCH', body: { banner: promo.banner ? null : 'both' } }),
      () => {
        setNotice(promo.banner ? `The "${promo.code}" banner is hidden.` : `The "${promo.code}" banner shows whenever the code is active.`);
        promos.reload();
      },
    );
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeletingBusy(true);
    setDeleteError(null);
    try {
      const res = await api<{ ok: true; hidden: boolean }>(`/api/admin/promos/${deleting.id}`, {
        method: 'DELETE',
      });
      setNotice(
        res.hidden
          ? `"${deleting.code}" was turned off (deactivated) instead of deleted because past payments used it.`
          : `"${deleting.code}" was deleted.`,
      );
      setDeleting(null);
      promos.reload();
    } catch (err) {
      setDeleteError((err as Error).message);
    } finally {
      setDeletingBusy(false);
    }
  };

  return (
    <>
      <PageTitle
        title="Promo codes"
        sub="Create percentage or fixed-peso discount codes reviewees can enter at checkout, and show one as a banner."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Btn onClick={promos.reload} disabled={promos.loading}>
              <RefreshCw className={`w-4 h-4 ${promos.loading ? 'animate-spin' : ''}`} /> Refresh
            </Btn>
            {canEdit && (
              <Btn tone="primary" onClick={openCreate}>
                <Plus className="w-4 h-4" /> New promo code
              </Btn>
            )}
          </div>
        }
      />

      {notice && (
        <p className="mb-4 rounded-xl bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900/50 text-green-700 dark:text-green-300 text-sm px-4 py-3">
          {notice}
        </p>
      )}
      {toggleAction.error && (
        <div className="mb-4">
          <ErrorNote error={toggleAction.error} />
        </div>
      )}

      <Tabs
        value={filter}
        onChange={(v) => setFilter(v as PromoFilter)}
        options={[
          { value: 'all', label: promos.data ? `All (${counts.all})` : 'All' },
          { value: 'active', label: promos.data ? `Active (${counts.active})` : 'Active' },
          { value: 'ended', label: promos.data ? `Expired/used up (${counts.ended})` : 'Expired/used up' },
          { value: 'off', label: promos.data ? `Off (${counts.off})` : 'Off' },
        ]}
      />

      {promos.error && <ErrorNote error={promos.error} />}
      {promos.loading && !promos.data ? (
        <Loading />
      ) : !visibleItems.length ? (
        <p className="py-16 text-center text-slate-500">
          {filter === 'all' ? 'No promo codes yet.' : 'No promo codes match this filter.'}
        </p>
      ) : (
        <ul className="space-y-3">
          {visibleItems.map(({ promo, status }) => (
            <PromoCard
              key={promo.id}
              promo={promo}
              status={status}
              plans={allPlans}
              canEdit={canEdit}
              busy={toggleAction.busy}
              onToggleActive={toggleActive}
              onToggleBanner={toggleBanner}
              onEdit={openEdit}
              onDelete={(p) => {
                setDeleteError(null);
                setDeleting(p);
              }}
            />
          ))}
        </ul>
      )}

      {/* Create / Edit Promo Dialog */}
      <Dialog
        open={modalOpen}
        title={editing ? `Edit ${editing.code}` : 'New promo code'}
        onClose={closeModal}
        busy={saving}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {editing ? (
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono font-bold text-base tracking-wider text-slate-900 dark:text-slate-50">
                {editing.code}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">Code cannot be changed after creation</span>
            </div>
          ) : (
            <div>
              <label htmlFor="promo-code-input" className="block text-sm text-slate-600 dark:text-slate-300">
                Code
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  id="promo-code-input"
                  value={form.code}
                  onChange={(e) => {
                    setFormError(null);
                    setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }));
                  }}
                  maxLength={30}
                  required
                  placeholder="LAUNCH50"
                  autoComplete="off"
                  spellCheck={false}
                  className={`${field} font-mono uppercase tracking-wider`}
                />
                <Btn
                  onClick={() => {
                    setFormError(null);
                    setForm((f) => ({ ...f, code: generatePromoCode() }));
                  }}
                  disabled={saving}
                  className="shrink-0 h-10"
                >
                  <Sparkles className="w-4 h-4" /> Generate
                </Btn>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                3–30 letters, numbers, or dashes. Uppercase automatically.
              </p>
            </div>
          )}

          {/* Discount type + value */}
          <div className="grid sm:grid-cols-2 gap-3 items-start">
            <div>
              <span className="block text-sm text-slate-600 dark:text-slate-300 mb-1">Discount type</span>
              <div
                role="group"
                aria-label="Discount type"
                className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
              >
                <button
                  type="button"
                  aria-pressed={form.kind === 'percent'}
                  onClick={() => setKind('percent')}
                  className={cn(
                    'h-8 rounded-lg text-xs font-semibold transition-colors',
                    form.kind === 'percent'
                      ? 'bg-navy text-warm-white dark:bg-blue-500 dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white',
                  )}
                >
                  Percentage
                </button>
                <button
                  type="button"
                  aria-pressed={form.kind === 'fixed'}
                  onClick={() => setKind('fixed')}
                  className={cn(
                    'h-8 rounded-lg text-xs font-semibold transition-colors',
                    form.kind === 'fixed'
                      ? 'bg-navy text-warm-white dark:bg-blue-500 dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white',
                  )}
                >
                  Fixed amount
                </button>
              </div>
            </div>

            <label className="block text-sm">
              <span className="text-slate-600 dark:text-slate-300">
                {form.kind === 'percent' ? 'Percent off (1–100)' : 'Amount off (pesos)'}
              </span>
              <div className="relative mt-1">
                {form.kind === 'fixed' && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500 dark:text-slate-400"
                  >
                    ₱
                  </span>
                )}
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={form.kind === 'percent' ? 100 : 1_000_000}
                  step={1}
                  required
                  value={form.value}
                  onChange={(e) => {
                    setFormError(null);
                    setForm((f) => ({ ...f, value: e.target.value }));
                  }}
                  placeholder={form.kind === 'percent' ? '20' : '100'}
                  className={cn(field, 'tabular-nums', form.kind === 'fixed' ? 'pl-7' : 'pr-8')}
                />
                {form.kind === 'percent' && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500 dark:text-slate-400"
                  >
                    %
                  </span>
                )}
              </div>
            </label>
          </div>

          {/* Live price preview */}
          {livePreviews.length > 0 && (
            <div className="rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 px-3.5 py-2.5 text-xs">
              <p className="font-semibold text-blue-800 dark:text-blue-200 mb-1">Checkout preview</p>
              <ul className="space-y-1 text-slate-700 dark:text-slate-200 tabular-nums">
                {livePreviews.map((p) => (
                  <li key={p.planId} className="flex flex-wrap items-center gap-1.5">
                    <span>
                      {p.planName}: <span className="text-slate-500 dark:text-slate-400">{formatPhp(p.originalPhp)}</span>{' '}
                      → <strong className="text-slate-900 dark:text-slate-50">{formatPhp(p.finalPhp)}</strong>
                    </span>
                    {p.finalPhp === 0 && <Badge tone="green">Free</Badge>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Plans picker */}
          <fieldset className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-2.5">
            <legend className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 px-1">
              Eligible plans
            </legend>
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.allPlans}
                onChange={(e) => {
                  setFormError(null);
                  const checked = e.target.checked;
                  setForm((f) => ({ ...f, allPlans: checked, planIds: checked ? [] : f.planIds }));
                }}
                className="w-4 h-4 rounded accent-blue-500"
              />
              <span className="font-medium text-slate-800 dark:text-slate-100">All paid plans</span>
            </label>

            {!form.allPlans && (
              <div className="pt-1 pl-1 space-y-2 border-t border-slate-100 dark:border-slate-800">
                {paidPlans.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {billing.loading ? 'Loading paid plans…' : 'No paid plans found.'}
                  </p>
                ) : (
                  paidPlans.map((plan) => (
                    <label key={plan.id} className="flex items-center gap-2 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.planIds.includes(plan.id)}
                        onChange={() => togglePlanId(plan.id)}
                        className="w-4 h-4 rounded accent-blue-500"
                      />
                      <span className="text-slate-700 dark:text-slate-200">{plan.name}</span>
                      {plan.pricePhp !== null && (
                        <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          ({formatPhp(plan.pricePhp)})
                        </span>
                      )}
                    </label>
                  ))
                )}
              </div>
            )}
          </fieldset>

          {/* Usage caps */}
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm">
              <span className="text-slate-600 dark:text-slate-300">Max total uses</span>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={1_000_000}
                step={1}
                value={form.maxUses}
                onChange={(e) => {
                  setFormError(null);
                  setForm((f) => ({ ...f, maxUses: e.target.value }));
                }}
                placeholder="Unlimited"
                className={`${field} mt-1 tabular-nums`}
              />
            </label>

            <label className="block text-sm">
              <span className="text-slate-600 dark:text-slate-300">Uses per user</span>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={1000}
                step={1}
                value={form.perUserLimit}
                onChange={(e) => {
                  setFormError(null);
                  setForm((f) => ({ ...f, perUserLimit: e.target.value }));
                }}
                placeholder="1"
                className={`${field} mt-1 tabular-nums`}
              />
            </label>
          </div>

          {/* Schedule window */}
          <div className="grid sm:grid-cols-2 gap-3">
            <label className="block text-sm">
              <span className="text-slate-600 dark:text-slate-300">Starts at (optional)</span>
              <input
                type="datetime-local"
                value={form.startsAt}
                onChange={(e) => {
                  setFormError(null);
                  setForm((f) => ({ ...f, startsAt: e.target.value }));
                }}
                className={`${field} mt-1`}
              />
            </label>

            <label className="block text-sm">
              <span className="text-slate-600 dark:text-slate-300">Ends at (optional)</span>
              <input
                type="datetime-local"
                value={form.endsAt}
                onChange={(e) => {
                  setFormError(null);
                  setForm((f) => ({ ...f, endsAt: e.target.value }));
                }}
                className={`${field} mt-1`}
              />
            </label>
          </div>

          {/* Active switch */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2.5">
            <div>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-100">Active</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Allow reviewees to apply this code at checkout.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={form.active}
              aria-label="Active"
              onClick={() => setForm((f) => ({ ...f, active: !f.active }))}
              className={cn(
                'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors',
                form.active ? 'bg-blue-500' : 'bg-slate-300 dark:bg-slate-700',
              )}
            >
              <span
                className={cn(
                  'inline-block h-4.5 w-4.5 rounded-full bg-white shadow transition-transform',
                  form.active ? 'translate-x-5.5' : 'translate-x-1',
                )}
              />
            </button>
          </div>

          {/* Offer banner */}
          <fieldset className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-3">
            <legend className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 px-1">Offer banner</legend>
            <label className="block text-sm">
              <span className="text-slate-600 dark:text-slate-300">Show this code in a banner</span>
              <select value={form.banner} onChange={(e) => setForm((f) => ({ ...f, banner: e.target.value as PromoFormDraft['banner'] }))} className={`${field} mt-1`}>
                <option value="">No banner</option>
                <option value="both">Landing page and app</option>
                <option value="landing">Landing page only</option>
                <option value="app">App only</option>
              </select>
            </label>
            {form.banner && (
              <>
                <label className="block text-sm">
                  <span className="text-slate-600 dark:text-slate-300">Banner text (optional)</span>
                  <input
                    value={form.bannerText}
                    onChange={(e) => setForm((f) => ({ ...f, bannerText: e.target.value }))}
                    maxLength={OFFER_TEXT_MAX}
                    placeholder={bannerDraft.value ? offerHeadline({ ...bannerDraft, text: null }) : 'Written for you from the price'}
                    className={`${field} mt-1`}
                  />
                </label>
                <div className="rounded-xl overflow-hidden"><OfferBanner offer={bannerDraft} preview /></div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Set an end date to show a countdown. In the app it shows on Home and Plans, but not to people who already have Pro or have used the code. If several are live, the newest code shows.
                </p>
              </>
            )}
          </fieldset>

          {/* Internal note */}
          <label className="block text-sm">
            <span className="text-slate-600 dark:text-slate-300">Internal note (optional)</span>
            <textarea
              value={form.note}
              onChange={(e) => {
                setFormError(null);
                setForm((f) => ({ ...f, note: e.target.value }));
              }}
              maxLength={200}
              rows={2}
              placeholder="e.g. Early-bird launch promo for May 2027 reviewees"
              className={`${field} h-auto py-2 mt-1`}
            />
            <span className="block text-right text-xs text-slate-400">{form.note.length}/200</span>
          </label>

          {formError && <ErrorNote error={formError} />}

          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <Btn disabled={saving} onClick={closeModal}>
              Cancel
            </Btn>
            <Btn type="submit" tone="primary" disabled={saving}>
              <Check className="w-4 h-4" /> {saving ? 'Saving…' : editing ? 'Save changes' : 'Create code'}
            </Btn>
          </div>
        </form>
      </Dialog>

      {/* Delete confirmation dialog */}
      <Dialog
        open={Boolean(deleting)}
        title={deleting ? `Delete "${deleting.code}"?` : 'Delete promo code?'}
        onClose={() => setDeleting(null)}
        busy={deletingBusy}
      >
        {deleting && (
          <div className="space-y-4">
            <p className="text-sm text-slate-700 dark:text-slate-200">
              If any payment has already used <strong className="font-mono">{deleting.code}</strong>, it will be turned
              off (deactivated) instead of permanently deleted so payment history stays readable.
            </p>
            {deleteError && <ErrorNote error={deleteError} />}
            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <Btn disabled={deletingBusy} onClick={() => setDeleting(null)}>
                Cancel
              </Btn>
              <Btn tone="danger" disabled={deletingBusy} onClick={confirmDelete}>
                <Trash2 className="w-4 h-4" /> {deletingBusy ? 'Deleting…' : 'Delete code'}
              </Btn>
            </div>
          </div>
        )}
      </Dialog>
    </>
  );
};

export default Promos;
