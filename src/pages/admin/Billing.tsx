import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ImageOff,
  Pencil,
  Plus,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { api } from '../../lib/api';
import { cn } from '../../lib/utils';
import {
  AUTO_RENEW_METHODS,
  type AdminBillingResponse,
  type AutoRenewMethod,
  type BillingSettings,
  type BillingSettingsInput,
  type HitpayStatus,
  type PaymentMethod,
  type PaymentMethodInput,
  type PaymentMode,
  type Plan,
  type PlanKind,
} from '../../shared/billing';
import { useAdminAction, useAdminData } from './useAdmin';
import { Badge, Btn, ErrorNote, Loading, PageTitle, Panel, dateTime, useCanEdit } from './ui';
import { Dialog } from './Dialog';
import { diffPlanPatch, planToDraft, processQrImage, type PlanDraft } from './billingHelpers';

const field =
  'w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-base sm:text-sm text-slate-900 dark:text-slate-50 disabled:opacity-60';

const KIND_BADGE: Record<PlanKind, { label: string; tone: 'default' | 'orange' | 'navy' }> = {
  free: { label: 'Free', tone: 'default' },
  paid: { label: 'Paid', tone: 'orange' },
  custom: { label: 'Custom', tone: 'navy' },
};

const AUTO_RENEW_METHOD_LABELS: Record<AutoRenewMethod, string> = {
  gcash: 'GCash',
  card: 'Credit/debit card',
  shopee_pay: 'ShopeePay',
};

const isMonthlyDuration = (days: number | null): boolean =>
  days !== null && Number.isInteger(days) && days >= 28 && days <= 31;

interface MethodFormState {
  label: string;
  accountName: string;
  accountNumber: string;
  instructions: string;
  qrImage: string | null;
  qrChanged: boolean;
  active: boolean;
  sort: string;
}

const emptyMethodForm = (nextSort: number): MethodFormState => ({
  label: '',
  accountName: '',
  accountNumber: '',
  instructions: '',
  qrImage: null,
  qrChanged: false,
  active: true,
  sort: String(nextSort),
});

const methodToForm = (m: PaymentMethod): MethodFormState => ({
  label: m.label,
  accountName: m.accountName,
  accountNumber: m.accountNumber,
  instructions: m.instructions ?? '',
  qrImage: m.qrImage,
  qrChanged: false,
  active: m.active,
  sort: String(m.sort),
});

const PlanCard: React.FC<{ plan: Plan; canEdit: boolean; onSaved: () => void }> = ({ plan, canEdit, onSaved }) => {
  const [draft, setDraft] = useState<PlanDraft>(() => planToDraft(plan));
  const [autoRenew, setAutoRenew] = useState<boolean>(plan.autoRenew);
  const [savedNotice, setSavedNotice] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const action = useAdminAction();

  // Only resync local draft when this specific plan's server record changes.
  const serverSignature = JSON.stringify(plan);
  useEffect(() => {
    setDraft(planToDraft(plan));
    setAutoRenew(plan.autoRenew);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverSignature]);

  const draftDays = useMemo(() => {
    const trimmed = draft.durationDays.trim();
    if (!trimmed) return null;
    const n = Number(trimmed);
    return Number.isInteger(n) ? n : null;
  }, [draft.durationDays]);

  const canOfferAutoRenew = plan.kind === 'paid' && isMonthlyDuration(draftDays);
  const effectiveAutoRenew = canOfferAutoRenew ? autoRenew : false;

  const { patch, error: diffError } = useMemo(() => {
    const res = diffPlanPatch(plan, draft);
    if (plan.kind === 'paid' && effectiveAutoRenew !== plan.autoRenew) {
      return { patch: { ...res.patch, autoRenew: effectiveAutoRenew }, error: res.error };
    }
    return res;
  }, [plan, draft, effectiveAutoRenew]);
  const dirty = Object.keys(patch).length > 0 || Boolean(diffError);

  const set =
    (k: keyof PlanDraft) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setSavedNotice(false);
      setValidationError(null);
      setDraft((d) => ({ ...d, [k]: e.target.value }));
    };

  const toggle = (k: 'highlight' | 'active') => (e: React.ChangeEvent<HTMLInputElement>) => {
    setSavedNotice(false);
    setValidationError(null);
    setDraft((d) => ({ ...d, [k]: e.target.checked }));
  };

  const toggleAutoRenew = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSavedNotice(false);
    setValidationError(null);
    setAutoRenew(e.target.checked);
  };

  const reset = () => {
    setDraft(planToDraft(plan));
    setAutoRenew(plan.autoRenew);
    setValidationError(null);
    action.setError(null);
    setSavedNotice(false);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    const result = diffPlanPatch(plan, draft);
    if (result.error) {
      setValidationError(result.error);
      return;
    }
    const nextPatch =
      plan.kind === 'paid' && effectiveAutoRenew !== plan.autoRenew
        ? { ...result.patch, autoRenew: effectiveAutoRenew }
        : result.patch;
    if (Object.keys(nextPatch).length === 0) return;

    setValidationError(null);
    const ok = await action.run(
      () => api(`/api/admin/plans/${plan.id}`, { method: 'PATCH', body: nextPatch }),
      () => {
        setSavedNotice(true);
        onSaved();
      },
    );
    if (!ok) setSavedNotice(false);
  };

  const kindInfo = KIND_BADGE[plan.kind];

  return (
    <form
      onSubmit={save}
      className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 flex flex-col gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50">{plan.name}</h3>
          <Badge tone={kindInfo.tone}>{kindInfo.label}</Badge>
          {!plan.active && <Badge>Inactive</Badge>}
          {plan.highlight && <Badge tone="orange">Highlighted</Badge>}
          {plan.kind === 'paid' && plan.autoRenew && <Badge tone="green">Auto-renew</Badge>}
        </div>
        <span className="font-mono text-xs text-slate-400">{plan.id}</span>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <label className="block text-sm sm:col-span-2">
          <span className="text-slate-600 dark:text-slate-300">Plan name</span>
          <input
            value={draft.name}
            onChange={set('name')}
            maxLength={40}
            required
            disabled={!canEdit}
            className={`${field} mt-1`}
          />
        </label>

        {plan.kind !== 'custom' ? (
          <>
            <label className="block text-sm">
              <span className="text-slate-600 dark:text-slate-300">Price (₱)</span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={1000000}
                step={1}
                value={draft.pricePhp}
                onChange={set('pricePhp')}
                required={plan.kind === 'paid'}
                disabled={!canEdit}
                placeholder="0"
                className={`${field} mt-1 tabular-nums`}
              />
            </label>
            <label className="block text-sm">
              <span className="text-slate-600 dark:text-slate-300">Compare-at price (₱, optional)</span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={1000000}
                step={1}
                value={draft.comparePhp}
                onChange={set('comparePhp')}
                disabled={!canEdit}
                placeholder="Regular price struck through"
                className={`${field} mt-1 tabular-nums`}
              />
            </label>
          </>
        ) : (
          <p className="sm:col-span-2 text-xs text-slate-500 dark:text-slate-400 rounded-xl bg-slate-50 dark:bg-slate-950 px-3 py-2">
            Custom plans have no fixed price or duration — they direct organizations to send a partnership inquiry.
          </p>
        )}

        {plan.kind === 'paid' && (
          <label className="block text-sm">
            <span className="text-slate-600 dark:text-slate-300">Duration (days of Pro)</span>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={3650}
              step={1}
              value={draft.durationDays}
              onChange={set('durationDays')}
              required
              disabled={!canEdit}
              placeholder="30"
              className={`${field} mt-1 tabular-nums`}
            />
          </label>
        )}

        <label className="block text-sm">
          <span className="text-slate-600 dark:text-slate-300">Period label</span>
          <input
            value={draft.periodLabel}
            onChange={set('periodLabel')}
            maxLength={40}
            disabled={!canEdit}
            placeholder="e.g. per 30 days, forever"
            className={`${field} mt-1`}
          />
        </label>

        <label className="block text-sm">
          <span className="text-slate-600 dark:text-slate-300">Sort order</span>
          <input
            type="number"
            inputMode="numeric"
            min={-1000}
            max={1000}
            step={1}
            value={draft.sort}
            onChange={set('sort')}
            disabled={!canEdit}
            className={`${field} mt-1 tabular-nums`}
          />
        </label>

        <label className="block text-sm sm:col-span-2">
          <span className="text-slate-600 dark:text-slate-300">Tagline</span>
          <input
            value={draft.tagline}
            onChange={set('tagline')}
            maxLength={120}
            disabled={!canEdit}
            placeholder="Short one-line pitch"
            className={`${field} mt-1`}
          />
        </label>

        <label className="block text-sm sm:col-span-2">
          <span className="text-slate-600 dark:text-slate-300">Features (one per line, up to 12)</span>
          <textarea
            value={draft.featuresText}
            onChange={set('featuresText')}
            rows={5}
            disabled={!canEdit}
            placeholder={'Unlimited questions every day\nAll timed mock board exams'}
            className={`${field} h-auto py-2 mt-1`}
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-5 text-sm">
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={draft.highlight}
            onChange={toggle('highlight')}
            disabled={!canEdit}
            className="w-4 h-4 rounded accent-blue-500"
          />
          <span className="text-slate-700 dark:text-slate-200">Highlight (featured)</span>
        </label>
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={draft.active}
            onChange={toggle('active')}
            disabled={!canEdit}
            className="w-4 h-4 rounded accent-blue-500"
          />
          <span className="text-slate-700 dark:text-slate-200">Active (visible on /plans)</span>
        </label>
        {plan.kind === 'paid' && (
          <div className="w-full space-y-1">
            <label
              className={cn(
                'inline-flex items-center gap-2',
                canEdit && canOfferAutoRenew ? 'cursor-pointer' : 'cursor-not-allowed opacity-60',
              )}
            >
              <input
                type="checkbox"
                checked={effectiveAutoRenew}
                onChange={toggleAutoRenew}
                disabled={!canEdit || !canOfferAutoRenew}
                className="w-4 h-4 rounded accent-blue-500"
              />
              <span className="text-slate-700 dark:text-slate-200">Allow auto-renew</span>
            </label>
            {!canOfferAutoRenew && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Only allowed for monthly plans with duration 28–31 days.
              </p>
            )}
          </div>
        )}
      </div>

      {(validationError || action.error) && <ErrorNote error={validationError || action.error!} />}

      {canEdit && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 mt-auto">
          <div className="flex flex-wrap items-center gap-2">
            <Btn type="submit" tone="primary" disabled={action.busy || !dirty}>
              <Check className="w-4 h-4" /> {action.busy ? 'Saving…' : 'Save plan'}
            </Btn>
            {dirty && (
              <Btn disabled={action.busy} onClick={reset}>
                Reset
              </Btn>
            )}
          </div>
          {savedNotice && !dirty && (
            <span className="text-xs font-semibold text-green-700 dark:text-green-400">Saved</span>
          )}
        </div>
      )}
    </form>
  );
};

const PaymentModePanel: React.FC<{
  settings: BillingSettings;
  hitpay: HitpayStatus;
  canEdit: boolean;
  onUpdated: (next: BillingSettings, msg: string) => void;
}> = ({ settings, hitpay, canEdit, onUpdated }) => {
  const [pendingMode, setPendingMode] = useState<PaymentMode | null>(null);
  const [saving, setSaving] = useState(false);
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const copyWebhookUrl = async () => {
    try {
      await navigator.clipboard.writeText(hitpay.webhookUrl);
      setCopiedUrl(true);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopiedUrl(false), 1600);
    } catch {
      /* clipboard may be blocked; text is select-all */
    }
  };

  const saveSettings = async (body: BillingSettingsInput, msg: string): Promise<boolean> => {
    setSaving(true);
    setSettingsError(null);
    setDialogError(null);
    try {
      const updated = await api<BillingSettings>('/api/admin/billing/settings', { method: 'PUT', body });
      onUpdated(updated, msg);
      return true;
    } catch (err) {
      const message = (err as Error).message;
      if (pendingMode) setDialogError(message);
      else setSettingsError(message);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const confirmModeSwitch = async () => {
    if (!pendingMode) return;
    const label = pendingMode === 'automated' ? 'Automated payments (HitPay)' : 'Manual payments';
    const ok = await saveSettings({ paymentMode: pendingMode }, `Switched to ${label}.`);
    if (ok) setPendingMode(null);
  };

  const toggleAutoRenewEnabled = () => {
    if (!canEdit || saving || settings.paymentMode !== 'automated') return;
    const next = !settings.autoRenewEnabled;
    void saveSettings(
      { autoRenewEnabled: next },
      next ? 'Monthly auto-renew turned on.' : 'Monthly auto-renew turned off.',
    );
  };

  const toggleAutoRenewMethod = (method: AutoRenewMethod) => {
    if (!canEdit || saving || settings.paymentMode !== 'automated') return;
    const has = settings.autoRenewMethods.includes(method);
    const next = has
      ? settings.autoRenewMethods.filter((m) => m !== method)
      : [...settings.autoRenewMethods, method];
    void saveSettings({ autoRenewMethods: next }, 'Updated auto-renew payment methods.');
  };

  const automated = settings.paymentMode === 'automated';
  const canPickAutomated = canEdit && hitpay.configured && !saving;

  return (
    <>
      <Panel
        title="Payment mode"
        right={
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={automated ? 'green' : 'default'}>
              {automated ? 'Automated (HitPay)' : 'Manual'}
            </Badge>
            <Badge tone={hitpay.sandbox ? 'orange' : 'green'}>
              {hitpay.sandbox ? 'Sandbox' : 'Live'}
            </Badge>
          </div>
        }
      >
        <div className="space-y-5">
          {settingsError && <ErrorNote error={settingsError} />}

          {/* Mode segmented control */}
          <div>
            <div className="grid sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Payment mode">
              <button
                type="button"
                role="radio"
                aria-checked={!automated}
                disabled={!canEdit || saving}
                onClick={() => {
                  if (automated) {
                    setDialogError(null);
                    setPendingMode('manual');
                  }
                }}
                className={cn(
                  'text-left rounded-xl border p-4 transition-colors disabled:cursor-not-allowed',
                  !automated
                    ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/30 ring-1 ring-blue-500/30'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 hover:border-slate-300 dark:hover:border-slate-700',
                  !canEdit && 'opacity-75',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-semibold text-slate-900 dark:text-slate-50">
                    Manual payments
                  </span>
                  {!automated && <Badge tone="orange">Active</Badge>}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                  GCash/bank transfer, you approve each reference number.
                </p>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={automated}
                disabled={!canPickAutomated && !automated}
                onClick={() => {
                  if (!automated && hitpay.configured && canEdit) {
                    setDialogError(null);
                    setPendingMode('automated');
                  }
                }}
                className={cn(
                  'text-left rounded-xl border p-4 transition-colors disabled:cursor-not-allowed',
                  automated
                    ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/30 ring-1 ring-blue-500/30'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 hover:border-slate-300 dark:hover:border-slate-700',
                  (!hitpay.configured || !canEdit) && !automated && 'opacity-60',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-semibold text-slate-900 dark:text-slate-50">
                    Automated payments (HitPay)
                  </span>
                  {automated && <Badge tone="green">Active</Badge>}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                  Pro starts automatically after payment.
                </p>
                {!hitpay.configured && (
                  <p className="text-xs font-medium text-amber-700 dark:text-amber-400 mt-2">
                    Set the HITPAY_API_KEY secret on the Worker first.
                  </p>
                )}
              </button>
            </div>
            {settings.updatedAt && (
              <p className="text-xs text-slate-400 mt-2">Last updated {dateTime(settings.updatedAt)}</p>
            )}
          </div>

          {/* HitPay status */}
          <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                HitPay setup
              </h3>
              <Badge tone={hitpay.sandbox ? 'orange' : 'green'}>
                {hitpay.sandbox ? 'Sandbox environment' : 'Live environment'}
              </Badge>
            </div>

            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                {hitpay.configured ? (
                  <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400 shrink-0" aria-hidden />
                ) : (
                  <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" aria-hidden />
                )}
                <span className="text-slate-700 dark:text-slate-200">
                  API key (<span className="font-mono text-xs">HITPAY_API_KEY</span>):{' '}
                  <strong className={hitpay.configured ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}>
                    {hitpay.configured ? 'Set' : 'Missing'}
                  </strong>
                </span>
              </li>
              <li className="flex flex-wrap items-center gap-2">
                {hitpay.webhookSalt ? (
                  <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400 shrink-0" aria-hidden />
                ) : (
                  <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" aria-hidden />
                )}
                <span className="text-slate-700 dark:text-slate-200">
                  Webhook salt (<span className="font-mono text-xs">HITPAY_WEBHOOK_SALT</span>):{' '}
                  <strong className={hitpay.webhookSalt ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}>
                    {hitpay.webhookSalt ? 'Set' : 'Missing'}
                  </strong>
                </span>
              </li>
            </ul>

            {!hitpay.webhookSalt && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 px-3 py-2 text-xs text-amber-800 dark:text-amber-300"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden />
                <span>Webhooks are not signature-checked until HITPAY_WEBHOOK_SALT is set.</span>
              </div>
            )}

            <div className="pt-1 space-y-1.5">
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Webhook URL</p>
              <div className="flex flex-wrap items-center gap-2">
                <code className="flex-1 min-w-0 font-mono text-xs sm:text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-slate-100 select-all break-all">
                  {hitpay.webhookUrl}
                </code>
                <Btn onClick={copyWebhookUrl} aria-label="Copy HitPay webhook URL" className="shrink-0">
                  {copiedUrl ? <Check className="w-4 h-4 text-green-600 dark:text-green-400" /> : <Copy className="w-4 h-4" />}
                  {copiedUrl ? 'Copied' : 'Copy'}
                </Btn>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Add this in HitPay → Developers → Webhook endpoints, subscribe to{' '}
                <span className="font-mono">payment_request.completed</span>,{' '}
                <span className="font-mono">charge.created</span> and{' '}
                <span className="font-mono">recurring_billing</span> events, then paste that endpoint&rsquo;s salt into{' '}
                <span className="font-mono">HITPAY_WEBHOOK_SALT</span>.
              </p>
            </div>
          </div>

          {/* Auto-renew settings */}
          <div
            className={cn(
              'pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3',
              !automated && 'opacity-70',
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-50">
                  Monthly auto-renew
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {automated
                    ? 'Let reviewees opt into monthly recurring billing on plans with Allow auto-renew enabled.'
                    : 'Only applies when Automated payments (HitPay) is on.'}
                </p>
              </div>
              <label
                className={cn(
                  'inline-flex items-center gap-2.5 text-sm font-medium',
                  canEdit && automated ? 'cursor-pointer' : 'cursor-not-allowed',
                )}
              >
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.autoRenewEnabled}
                  aria-label="Offer monthly auto-renew"
                  disabled={!canEdit || saving || !automated}
                  onClick={toggleAutoRenewEnabled}
                  className={cn(
                    'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-50',
                    settings.autoRenewEnabled ? 'bg-blue-500' : 'bg-slate-300 dark:bg-slate-700',
                  )}
                >
                  <span
                    className={cn(
                      'inline-block h-4 w-4 rounded-full bg-white shadow transition-transform',
                      settings.autoRenewEnabled ? 'translate-x-6' : 'translate-x-1',
                    )}
                  />
                </button>
                <span className="text-slate-700 dark:text-slate-200">Offer monthly auto-renew</span>
              </label>
            </div>

            {automated && (
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3.5 space-y-2.5">
                <div>
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Recurring payment methods
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Leave all unchecked to let HitPay decide which methods to show.
                  </p>
                </div>
                <div className="flex flex-wrap gap-4 text-sm">
                  {AUTO_RENEW_METHODS.map((method) => {
                    const checked = settings.autoRenewMethods.includes(method);
                    return (
                      <label
                        key={method}
                        className={cn(
                          'inline-flex items-center gap-2',
                          canEdit ? 'cursor-pointer' : 'cursor-not-allowed opacity-70',
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={!canEdit || saving}
                          onChange={() => toggleAutoRenewMethod(method)}
                          className="w-4 h-4 rounded accent-blue-500"
                        />
                        <span className="text-slate-700 dark:text-slate-200">
                          {AUTO_RENEW_METHOD_LABELS[method]}
                        </span>
                      </label>
                    );
                  })}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  GCash recurring must be enabled in your HitPay dashboard first.
                </p>
              </div>
            )}
          </div>
        </div>
      </Panel>

      {/* Confirm payment mode switch */}
      <Dialog
        open={Boolean(pendingMode)}
        title={
          pendingMode === 'automated'
            ? 'Switch to automated payments (HitPay)?'
            : 'Switch to manual payments?'
        }
        onClose={() => setPendingMode(null)}
        busy={saving}
      >
        {pendingMode && (
          <div className="space-y-4">
            {pendingMode === 'automated' ? (
              <p className="text-sm text-slate-700 dark:text-slate-200">
                Reviewees on <span className="font-mono text-xs">/plans</span> will check out online through HitPay, and
                Pro will activate automatically as soon as HitPay confirms payment. Any manual payments already waiting
                stay reviewable in Payments.
              </p>
            ) : (
              <p className="text-sm text-slate-700 dark:text-slate-200">
                Reviewees on <span className="font-mono text-xs">/plans</span> will see your manual GCash/bank transfer
                accounts and submit reference numbers for admin approval. New online checkouts and auto-renew sign-ups
                will pause while manual mode is active.
              </p>
            )}
            {dialogError && <ErrorNote error={dialogError} />}
            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <Btn disabled={saving} onClick={() => setPendingMode(null)}>
                Cancel
              </Btn>
              <Btn tone="primary" disabled={saving} onClick={confirmModeSwitch}>
                <Check className="w-4 h-4" />{' '}
                {saving
                  ? 'Switching…'
                  : pendingMode === 'automated'
                    ? 'Turn on automated payments'
                    : 'Switch to manual payments'}
              </Btn>
            </div>
          </div>
        )}
      </Dialog>
    </>
  );
};

const Billing: React.FC = () => {
  const canEdit = useCanEdit();
  const { data, error, loading, reload } = useAdminData<AdminBillingResponse>('/api/admin/billing');
  const [settingsOverride, setSettingsOverride] = useState<BillingSettings | null>(null);
  const methodAction = useAdminAction();

  // Clear optimistic settings override once fresh billing data arrives.
  const serverSettingsSig = data?.settings ? JSON.stringify(data.settings) : '';
  useEffect(() => {
    setSettingsOverride(null);
  }, [serverSettingsSig]);

  const effectiveSettings = settingsOverride ?? data?.settings ?? null;

  const [notice, setNotice] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMethod, setEditingMethod] = useState<PaymentMethod | null>(null);
  const [methodForm, setMethodForm] = useState<MethodFormState>(() => emptyMethodForm(10));
  const [formError, setFormError] = useState<string | null>(null);
  const [processingQr, setProcessingQr] = useState(false);
  const [savingMethod, setSavingMethod] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [deletingMethod, setDeletingMethod] = useState<PaymentMethod | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const openNewMethod = () => {
    const maxSort = Math.max(0, ...(data?.methods.map((m) => m.sort) ?? [0]));
    setEditingMethod(null);
    setMethodForm(emptyMethodForm(maxSort + 10));
    setFormError(null);
    setModalOpen(true);
  };

  const openEditMethod = (m: PaymentMethod) => {
    setEditingMethod(m);
    setMethodForm(methodToForm(m));
    setFormError(null);
    setModalOpen(true);
  };

  const closeMethodModal = () => {
    if (savingMethod || processingQr) return;
    setModalOpen(false);
    setFormError(null);
  };

  const onQrSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProcessingQr(true);
    setFormError(null);
    try {
      const dataUrl = await processQrImage(file);
      setMethodForm((f) => ({ ...f, qrImage: dataUrl, qrChanged: true }));
    } catch (err) {
      setFormError((err as Error).message);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
      setProcessingQr(false);
    }
  };

  const removeQr = () => {
    setMethodForm((f) => ({ ...f, qrImage: null, qrChanged: true }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const saveMethod = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit || processingQr) return;

    const label = methodForm.label.trim();
    const accountName = methodForm.accountName.trim();
    const accountNumber = methodForm.accountNumber.trim();
    const instructions = methodForm.instructions.trim() || null;
    const sortNum = methodForm.sort.trim() === '' ? 0 : Number(methodForm.sort.trim());

    if (!label) return setFormError('Give the method a name, e.g. GCash.');
    if (!accountName) return setFormError('Enter the account name.');
    if (!accountNumber) return setFormError('Enter the account number.');
    if (!Number.isInteger(sortNum) || sortNum < -1000 || sortNum > 1000) {
      return setFormError('Sort order must be a whole number from -1000 to 1000.');
    }

    setSavingMethod(true);
    setFormError(null);
    try {
      if (editingMethod) {
        const patch: Partial<PaymentMethodInput> = {};
        if (label !== editingMethod.label) patch.label = label;
        if (accountName !== editingMethod.accountName) patch.accountName = accountName;
        if (accountNumber !== editingMethod.accountNumber) patch.accountNumber = accountNumber;
        if (instructions !== (editingMethod.instructions ?? null)) patch.instructions = instructions;
        if (methodForm.qrChanged) patch.qrImage = methodForm.qrImage;
        if (methodForm.active !== editingMethod.active) patch.active = methodForm.active;
        if (sortNum !== editingMethod.sort) patch.sort = sortNum;

        if (Object.keys(patch).length > 0) {
          await api(`/api/admin/methods/${editingMethod.id}`, { method: 'PATCH', body: patch });
        }
        setNotice(`Updated "${label}".`);
      } else {
        const payload: PaymentMethodInput = {
          label,
          accountName,
          accountNumber,
          instructions,
          qrImage: methodForm.qrImage,
          active: methodForm.active,
          sort: sortNum,
        };
        await api('/api/admin/methods', { method: 'POST', body: payload });
        setNotice(`Added "${label}".`);
      }
      setModalOpen(false);
      reload();
    } catch (err) {
      setFormError((err as Error).message);
    } finally {
      setSavingMethod(false);
    }
  };

  const toggleMethodActive = (m: PaymentMethod) => {
    setNotice(null);
    methodAction.run(
      () => api(`/api/admin/methods/${m.id}`, { method: 'PATCH', body: { active: !m.active } }),
      () => {
        setNotice(`"${m.label}" is now ${m.active ? 'hidden' : 'active'}.`);
        reload();
      },
    );
  };

  const confirmDeleteMethod = async () => {
    if (!deletingMethod) return;
    setDeletingBusy(true);
    setDeleteError(null);
    try {
      const res = await api<{ ok: true; hidden: boolean }>(`/api/admin/methods/${deletingMethod.id}`, {
        method: 'DELETE',
      });
      setNotice(
        res.hidden
          ? `"${deletingMethod.label}" was hidden (set inactive) instead of deleted because past payments reference it.`
          : `"${deletingMethod.label}" was deleted.`,
      );
      setDeletingMethod(null);
      reload();
    } catch (err) {
      setDeleteError((err as Error).message);
    } finally {
      setDeletingBusy(false);
    }
  };

  return (
    <>
      <PageTitle
        title="Plans & payment setup"
        sub="Choose manual or HitPay checkout, set manual transfer accounts, and manage the plans shown on /plans."
      />

      {notice && (
        <p className="mb-4 rounded-xl bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900/50 text-green-700 dark:text-green-300 text-sm px-4 py-3">
          {notice}
        </p>
      )}
      {error && (
        <div className="mb-4">
          <ErrorNote error={error} />
        </div>
      )}

      {loading && !data ? (
        <Loading />
      ) : data ? (
        <div className="space-y-8">
          {/* 1. Payment mode & HitPay setup */}
          {effectiveSettings && (
            <PaymentModePanel
              settings={effectiveSettings}
              hitpay={data.hitpay}
              canEdit={canEdit}
              onUpdated={(next, msg) => {
                setSettingsOverride(next);
                setNotice(msg);
                reload();
              }}
            />
          )}

          {/* 2. Manual payment methods */}
          <Panel
            title="Payment methods"
            right={
              canEdit && (
                <Btn tone="primary" onClick={openNewMethod}>
                  <Plus className="w-4 h-4" /> Add method
                </Btn>
              )
            }
          >
            {effectiveSettings?.paymentMode === 'automated' && (
              <p className="mb-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-xs text-slate-600 dark:text-slate-300">
                Only used when manual payments are on.
              </p>
            )}

            {methodAction.error && (
              <div className="mb-4">
                <ErrorNote error={methodAction.error} />
              </div>
            )}

            {!data.methods.length ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
                No payment methods yet. Add a GCash, Maya, or bank account so reviewees know where to send payment.
              </p>
            ) : (
              <ul className="space-y-3">
                {data.methods.map((m) => (
                  <li
                    key={m.id}
                    className="rounded-xl border border-slate-100 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      {m.qrImage ? (
                        <img
                          src={m.qrImage}
                          alt={`${m.label} QR code`}
                          className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-contain bg-white border border-slate-200 dark:border-slate-700 p-1 shrink-0"
                        />
                      ) : (
                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-slate-50 dark:bg-slate-950 border border-dashed border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400 shrink-0">
                          <ImageOff className="w-5 h-5" aria-hidden />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display font-semibold text-slate-900 dark:text-slate-50">{m.label}</span>
                          {m.active ? <Badge tone="green">Active</Badge> : <Badge>Hidden</Badge>}
                          <span className="text-xs text-slate-400">Sort {m.sort}</span>
                        </div>
                        <p className="text-sm text-slate-700 dark:text-slate-200 mt-1">{m.accountName}</p>
                        <p className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-50 break-all">
                          {m.accountNumber}
                        </p>
                        {m.instructions && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 whitespace-pre-line">
                            {m.instructions}
                          </p>
                        )}
                      </div>
                    </div>

                    {canEdit && (
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <Btn
                          disabled={methodAction.busy}
                          onClick={() => toggleMethodActive(m)}
                          aria-pressed={m.active}
                        >
                          {m.active ? 'Turn off' : 'Turn on'}
                        </Btn>
                        <Btn disabled={methodAction.busy} onClick={() => openEditMethod(m)}>
                          <Pencil className="w-4 h-4" /> Edit
                        </Btn>
                        <Btn
                          disabled={methodAction.busy}
                          onClick={() => {
                            setDeleteError(null);
                            setDeletingMethod(m);
                          }}
                          aria-label={`Delete ${m.label}`}
                        >
                          <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
                        </Btn>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          {/* 2. Plans */}
          <section>
            <div className="mb-4">
              <h2 className="font-display font-bold text-xl text-slate-900 dark:text-slate-50">Plans</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                Changes save per plan and apply immediately to /plans. Plan kind is fixed.
              </p>
            </div>
            <div className="grid lg:grid-cols-2 gap-4">
              {data.plans.map((plan) => (
                <PlanCard key={plan.id} plan={plan} canEdit={canEdit} onSaved={reload} />
              ))}
            </div>
          </section>
        </div>
      ) : null}

      {/* Add / Edit Payment Method modal */}
      <Dialog
        open={modalOpen}
        title={editingMethod ? `Edit ${editingMethod.label}` : 'Add payment method'}
        onClose={closeMethodModal}
        busy={savingMethod || processingQr}
      >
        <form onSubmit={saveMethod} className="space-y-3.5">
          <label className="block text-sm">
            <span className="text-slate-600 dark:text-slate-300">Label</span>
            <input
              value={methodForm.label}
              onChange={(e) => setMethodForm((f) => ({ ...f, label: e.target.value }))}
              maxLength={40}
              required
              placeholder="GCash, Maya, BPI"
              className={`${field} mt-1`}
            />
          </label>

          <label className="block text-sm">
            <span className="text-slate-600 dark:text-slate-300">Account name</span>
            <input
              value={methodForm.accountName}
              onChange={(e) => setMethodForm((f) => ({ ...f, accountName: e.target.value }))}
              maxLength={80}
              required
              placeholder="Name shown in the recipient app"
              className={`${field} mt-1`}
            />
          </label>

          <label className="block text-sm">
            <span className="text-slate-600 dark:text-slate-300">Account number</span>
            <input
              value={methodForm.accountNumber}
              onChange={(e) => setMethodForm((f) => ({ ...f, accountNumber: e.target.value }))}
              maxLength={60}
              required
              placeholder="0917 123 4567"
              className={`${field} font-mono mt-1`}
            />
          </label>

          <label className="block text-sm">
            <span className="text-slate-600 dark:text-slate-300">Instructions (optional)</span>
            <textarea
              value={methodForm.instructions}
              onChange={(e) => setMethodForm((f) => ({ ...f, instructions: e.target.value }))}
              maxLength={300}
              rows={2}
              placeholder="e.g. Send the exact amount and save your reference number."
              className={`${field} h-auto py-2 mt-1`}
            />
          </label>

          <div className="grid grid-cols-2 gap-3 items-end">
            <label className="block text-sm">
              <span className="text-slate-600 dark:text-slate-300">Sort order</span>
              <input
                type="number"
                inputMode="numeric"
                min={-1000}
                max={1000}
                step={1}
                value={methodForm.sort}
                onChange={(e) => setMethodForm((f) => ({ ...f, sort: e.target.value }))}
                className={`${field} mt-1 tabular-nums`}
              />
            </label>
            <label className="inline-flex items-center gap-2 h-10 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={methodForm.active}
                onChange={(e) => setMethodForm((f) => ({ ...f, active: e.target.checked }))}
                className="w-4 h-4 rounded accent-blue-500"
              />
              <span className="text-slate-700 dark:text-slate-200">Active</span>
            </label>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-100">QR code image (optional)</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  PNG, JPG, or WebP. Resized to max 600×600 before saving.
                </p>
              </div>
              <label className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl text-sm font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 cursor-pointer">
                <Upload className="w-4 h-4" />
                {processingQr ? 'Resizing…' : methodForm.qrImage ? 'Replace QR' : 'Choose image'}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={onQrSelect}
                  disabled={processingQr || savingMethod}
                  className="sr-only"
                />
              </label>
            </div>

            {methodForm.qrImage && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <img
                  src={methodForm.qrImage}
                  alt="QR code preview"
                  className="w-32 h-32 rounded-xl object-contain bg-white border border-slate-200 dark:border-slate-700 p-1.5"
                />
                <div className="space-y-2">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    ~{Math.round(methodForm.qrImage.length / 1024)} KB data URL
                  </p>
                  <Btn onClick={removeQr} disabled={processingQr || savingMethod}>
                    <Trash2 className="w-4 h-4" /> Remove QR
                  </Btn>
                </div>
              </div>
            )}
          </div>

          {formError && <ErrorNote error={formError} />}

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <Btn disabled={savingMethod || processingQr} onClick={closeMethodModal}>
              Cancel
            </Btn>
            <Btn type="submit" tone="primary" disabled={savingMethod || processingQr}>
              <Check className="w-4 h-4" /> {savingMethod ? 'Saving…' : editingMethod ? 'Save changes' : 'Add method'}
            </Btn>
          </div>
        </form>
      </Dialog>

      {/* Delete Payment Method confirmation dialog */}
      <Dialog
        open={Boolean(deletingMethod)}
        title={deletingMethod ? `Delete "${deletingMethod.label}"?` : 'Delete payment method?'}
        onClose={() => setDeletingMethod(null)}
        busy={deletingBusy}
      >
        {deletingMethod && (
          <div className="space-y-4">
            <p className="text-sm text-slate-700 dark:text-slate-200">
              If any past payment already used <strong>{deletingMethod.label}</strong>, it will be hidden (marked
              inactive) instead of permanently deleted so payment history stays readable.
            </p>
            {deleteError && <ErrorNote error={deleteError} />}
            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <Btn disabled={deletingBusy} onClick={() => setDeletingMethod(null)}>
                Cancel
              </Btn>
              <Btn tone="danger" disabled={deletingBusy} onClick={confirmDeleteMethod}>
                <Trash2 className="w-4 h-4" /> {deletingBusy ? 'Deleting…' : 'Delete method'}
              </Btn>
            </div>
          </div>
        )}
      </Dialog>
    </>
  );
};

export default Billing;
