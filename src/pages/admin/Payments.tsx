import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, RefreshCw, RotateCcw, TicketPercent, X } from 'lucide-react';
import { api } from '../../lib/api';
import { formatPhp } from '../../lib/plan';
import { proDaysLeft } from '../../lib/referral';
import { cn } from '../../lib/utils';
import type { AdminPayment, AdminRefundBody, PaymentProvider, PaymentStatus } from '../../shared/billing';
import { formatMethodName, formatPeso } from './revenueHelpers';
import { useAdminData } from './useAdmin';
import { Badge, Btn, ErrorNote, Loading, PageTitle, Tabs, date, dateTime, useCanEdit } from './ui';
import { Dialog } from './Dialog';

interface ReviewResponse {
  status: PaymentStatus;
  daysGranted?: number;
  proUntil?: string;
}

interface RefundResponse {
  status: PaymentStatus;
  refundedPhp: number;
  proUntil?: string | null;
}

type ProviderFilter = 'all' | PaymentProvider;

const displayName = (p: AdminPayment) => p.userName || p.userEmail || 'this user';

const promoMath = (p: AdminPayment) => {
  const original = p.originalAmountPhp ?? p.amountPhp + p.discountPhp;
  return `${formatPhp(original)} − ${formatPhp(p.discountPhp)} promo = ${formatPhp(p.amountPhp)}`;
};

const methodText = (p: AdminPayment) => {
  if (p.paymentType) return formatMethodName(p.paymentType);
  if (p.methodLabel) return p.methodLabel;
  if (p.amountPhp === 0) return 'No payment needed';
  if (p.provider === 'hitpay') return p.subscriptionId ? 'HitPay auto-renew' : 'HitPay';
  return 'Removed method';
};

const ProBadge: React.FC<{ proUntil: string | null }> = ({ proUntil }) => {
  const days = proDaysLeft(proUntil);
  if (days > 0) {
    return (
      <span title={proUntil ? `Pro until ${date(proUntil)}` : undefined}>
        <Badge tone="orange">
          Pro · {days} {days === 1 ? 'day' : 'days'} left
        </Badge>
      </span>
    );
  }
  return <Badge>Free</Badge>;
};

const ProviderBadge: React.FC<{ p: AdminPayment }> = ({ p }) => {
  if (p.subscriptionId) {
    return (
      <span title={`HitPay auto-renew · Subscription #${p.subscriptionId}`}>
        <Badge tone="navy">Auto-renew</Badge>
      </span>
    );
  }
  if (p.provider === 'hitpay') return <Badge tone="orange">HitPay</Badge>;
  return <Badge>Manual</Badge>;
};

const PaymentCard: React.FC<{
  p: AdminPayment;
  canEdit: boolean;
  onApprove?: (p: AdminPayment) => void;
  onReject?: (p: AdminPayment) => void;
  onRefund?: (p: AdminPayment) => void;
}> = ({ p, canEdit, onApprove, onReject, onRefund }) => {
  const [copied, setCopied] = useState(false);
  const [proofExpanded, setProofExpanded] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const copyRef = async () => {
    try {
      await navigator.clipboard.writeText(p.referenceNo);
      setCopied(true);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard may be blocked; text is select-all */
    }
  };

  const remainingRefundable = Math.max(0, p.amountPhp - (p.refundedPhp ?? 0));
  const hasFee = p.feePhp !== null && p.feePhp !== undefined;
  const hasRefund = (p.refundedPhp ?? 0) > 0;

  return (
    <li className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
        <div className="min-w-0">
          <Link to={`/admin/users/${p.userId}`} className="group block min-w-0">
            <span className="font-semibold text-slate-900 dark:text-slate-50 group-hover:text-blue-600 dark:group-hover:text-blue-400">
              {p.userName || '(no name)'}
            </span>
            <span className="block text-xs text-slate-500 break-all">{p.userEmail || p.userId}</span>
          </Link>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <ProviderBadge p={p} />
          <ProBadge proUntil={p.proUntil} />
          {p.amountPhp === 0 && <Badge tone="green">Free with promo</Badge>}
          {p.status === 'pending' && <Badge tone="orange">Pending</Badge>}
          {p.status === 'approved' && (
            <Badge tone="green">Approved{p.daysGranted ? ` · +${p.daysGranted}d` : ''}</Badge>
          )}
          {p.status === 'approved' && hasRefund && (
            <Badge tone="red">Partially refunded · {formatPeso(p.refundedPhp)}</Badge>
          )}
          {p.status === 'rejected' && <Badge tone="red">Rejected</Badge>}
          {p.status === 'expired' && <Badge>Expired</Badge>}
          {p.status === 'refunded' && <Badge tone="red">Refunded</Badge>}
        </div>
      </div>

      {/* Reference number block */}
      <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Reference number
          </p>
          <p className="font-mono text-lg sm:text-xl font-bold tracking-wider text-slate-900 dark:text-slate-50 select-all break-all">
            {p.referenceNo}
          </p>
        </div>
        <Btn onClick={copyRef} aria-label={`Copy reference number ${p.referenceNo}`} className="shrink-0">
          {copied ? <Check className="w-4 h-4 text-green-600 dark:text-green-400" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Copied' : 'Copy'}
        </Btn>
      </div>

      {(p.promoCode || p.amountPhp === 0) && (
        <div className="rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 px-3.5 py-2.5 mb-4 text-sm space-y-1">
          {p.promoCode && (
            <div className="flex flex-wrap items-center gap-2 text-slate-800 dark:text-slate-100">
              <TicketPercent className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden />
              <span className="font-mono font-bold tracking-wide">{p.promoCode}</span>
              <span className="text-slate-400" aria-hidden>
                ·
              </span>
              <span className="tabular-nums text-slate-700 dark:text-slate-200">{promoMath(p)}</span>
            </div>
          )}
          {p.amountPhp === 0 && (
            <p className="text-xs text-slate-600 dark:text-slate-300">
              No money to check — this plan is 100% covered by the promo code. Only verify the code before approving.
            </p>
          )}
        </div>
      )}

      <dl className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-4 gap-y-2.5 text-sm">
        <div>
          <dt className="text-xs text-slate-500 dark:text-slate-400">Plan</dt>
          <dd className="font-medium text-slate-900 dark:text-slate-50">{p.planName}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500 dark:text-slate-400">Amount</dt>
          <dd className="font-semibold tabular-nums text-slate-900 dark:text-slate-50">{formatPhp(p.amountPhp)}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500 dark:text-slate-400">Method</dt>
          <dd className="text-slate-700 dark:text-slate-200" title={p.paymentType ?? undefined}>
            {methodText(p)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500 dark:text-slate-400">Payer name</dt>
          <dd className="text-slate-700 dark:text-slate-200 break-words">{p.payerName}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500 dark:text-slate-400">Submitted</dt>
          <dd className="text-slate-700 dark:text-slate-200">{dateTime(p.createdAt)}</dd>
        </div>
        {hasFee && (
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">HitPay fee</dt>
            <dd className="tabular-nums text-slate-700 dark:text-slate-200">{formatPeso(p.feePhp!)}</dd>
          </div>
        )}
        {hasRefund && (
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">Refunded</dt>
            <dd className="font-semibold tabular-nums text-red-700 dark:text-red-400">
              {formatPeso(p.refundedPhp)}
            </dd>
          </div>
        )}
      </dl>

      {p.note && (
        <p className="mt-3 text-sm text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-950 rounded-xl px-3 py-2 whitespace-pre-line">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-0.5">Note from payer</span>
          {p.note}
        </p>
      )}

      {p.studentProof && (
        <div className="mt-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Student ID / enrollment proof <span className="font-normal">(deleted once you approve or reject)</span>
            </span>
            <button
              type="button"
              onClick={() => setProofExpanded((v) => !v)}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              {proofExpanded ? 'Shrink' : 'Expand'}
            </button>
          </div>
          <img
            src={p.studentProof}
            alt="Student ID or enrollment proof"
            onClick={() => setProofExpanded((v) => !v)}
            className={`rounded-lg bg-white dark:bg-slate-900 object-contain cursor-pointer ${
              proofExpanded ? 'w-full max-h-[32rem]' : 'max-h-48'
            }`}
          />
        </div>
      )}

      {(p.reviewedAt || p.refundedAt || p.adminNote) && (
        <div className="mt-3 text-xs text-slate-500 dark:text-slate-400 space-y-1">
          {p.reviewedAt && <p>Reviewed {dateTime(p.reviewedAt)}</p>}
          {p.refundedAt && <p>Refunded {dateTime(p.refundedAt)}</p>}
          {p.adminNote && (
            <p className="text-sm text-slate-700 dark:text-slate-200">
              <span className="font-semibold">{p.status === 'rejected' ? 'Reason sent to user:' : 'Admin note:'}</span>{' '}
              {p.adminNote}
            </p>
          )}
        </div>
      )}

      {canEdit && p.status === 'pending' && onApprove && onReject && (
        <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Btn tone="primary" onClick={() => onApprove(p)}>
            <Check className="w-4 h-4" /> Approve
          </Btn>
          <Btn tone="danger" onClick={() => onReject(p)}>
            <X className="w-4 h-4" /> Reject
          </Btn>
        </div>
      )}

      {canEdit && p.status === 'approved' && remainingRefundable > 0 && onRefund && (
        <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Btn onClick={() => onRefund(p)}>
            <RotateCcw className="w-4 h-4" /> Refund
          </Btn>
        </div>
      )}
    </li>
  );
};

const PaymentHistoryList: React.FC<{
  status: Exclude<PaymentStatus, 'pending'>;
  provider: ProviderFilter;
  canEdit: boolean;
  onRefund?: (p: AdminPayment) => void;
}> = ({ status, provider, canEdit, onRefund }) => {
  const path =
    provider === 'all'
      ? `/api/admin/payments?status=${status}`
      : `/api/admin/payments?status=${status}&provider=${provider}`;
  const { data, error, loading } = useAdminData<{ items: AdminPayment[] }>(path);

  if (error) return <ErrorNote error={error} />;
  if (loading && !data) return <Loading />;
  if (!data?.items.length) {
    return (
      <p className="py-16 text-center text-slate-500">
        {status === 'expired' ? 'No expired HitPay checkouts yet.' : `No ${status} payments yet.`}
      </p>
    );
  }
  return (
    <ul className="space-y-3">
      {data.items.map((p) => (
        <PaymentCard
          key={p.id}
          p={p}
          canEdit={canEdit}
          onRefund={status === 'approved' ? onRefund : undefined}
        />
      ))}
    </ul>
  );
};

const Payments: React.FC = () => {
  const canEdit = useCanEdit();
  const [status, setStatus] = useState<PaymentStatus>('pending');
  const [provider, setProvider] = useState<ProviderFilter>('all');
  const [refreshKey, setRefreshKey] = useState(0);
  const pending = useAdminData<{ items: AdminPayment[] }>('/api/admin/payments?status=pending');

  const [approving, setApproving] = useState<AdminPayment | null>(null);
  const [rejecting, setRejecting] = useState<AdminPayment | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const [refunding, setRefunding] = useState<AdminPayment | null>(null);
  const [refundAmount, setRefundAmount] = useState('');
  const [revokePro, setRevokePro] = useState(true);
  const [refundNote, setRefundNote] = useState('');

  const [busy, setBusy] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const pendingCount = pending.data?.items.length;

  const openApprove = (p: AdminPayment) => {
    setModalError(null);
    setApproving(p);
  };

  const openReject = (p: AdminPayment) => {
    setModalError(null);
    setRejectReason('');
    setRejecting(p);
  };

  const openRefund = (p: AdminPayment) => {
    const remaining = Math.max(0, p.amountPhp - (p.refundedPhp ?? 0));
    setModalError(null);
    setRefundAmount(String(remaining));
    setRevokePro(true);
    setRefundNote('');
    setRefunding(p);
  };

  const confirmApprove = async () => {
    if (!approving) return;
    setBusy(true);
    setModalError(null);
    try {
      const res = await api<ReviewResponse>(`/api/admin/payments/${approving.id}`, {
        body: { approve: true },
      });
      const who = displayName(approving);
      const granted = res.daysGranted ? ` Added ${res.daysGranted} days of Pro` : ' Added Pro days';
      const until = res.proUntil ? ` (Pro until ${date(res.proUntil)})` : '';
      setNotice(`Approved ${formatPhp(approving.amountPhp)} for ${who}.${granted}${until}.`);
      setApproving(null);
      pending.reload();
      setRefreshKey((k) => k + 1);
    } catch (e) {
      setModalError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const confirmReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejecting) return;
    setBusy(true);
    setModalError(null);
    try {
      const note = rejectReason.trim();
      await api<ReviewResponse>(`/api/admin/payments/${rejecting.id}`, {
        body: note ? { approve: false, note } : { approve: false },
      });
      setNotice(`Rejected payment from ${displayName(rejecting)}.`);
      setRejecting(null);
      setRejectReason('');
      pending.reload();
      setRefreshKey((k) => k + 1);
    } catch (e) {
      setModalError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const confirmRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refunding) return;
    const remaining = Math.max(0, refunding.amountPhp - (refunding.refundedPhp ?? 0));
    const parsed = Number(refundAmount.trim());
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > remaining) {
      setModalError(`Enter a whole peso amount between ₱1 and ${formatPhp(remaining)}.`);
      return;
    }

    setBusy(true);
    setModalError(null);
    try {
      const trimmedNote = refundNote.trim();
      const body: AdminRefundBody = {
        amountPhp: parsed,
        revokePro,
        ...(trimmedNote ? { note: trimmedNote } : {}),
      };
      const res = await api<RefundResponse>(`/api/admin/payments/${refunding.id}/refund`, {
        method: 'POST',
        body,
      });
      const who = displayName(refunding);
      const statusNote = res.status === 'refunded' ? 'Marked fully refunded.' : 'Partial refund recorded.';
      setNotice(`Refunded ${formatPhp(parsed)} for ${who}. ${statusNote}`);
      setRefunding(null);
      setRefreshKey((k) => k + 1);
    } catch (e) {
      setModalError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const refreshAll = () => {
    pending.reload();
    setRefreshKey((k) => k + 1);
  };

  const refundRemaining = refunding ? Math.max(0, refunding.amountPhp - (refunding.refundedPhp ?? 0)) : 0;

  return (
    <>
      <PageTitle
        title="Payments"
        sub="Review manual reference numbers, track HitPay checkouts and auto-renews, and issue refunds."
        actions={
          <Btn onClick={refreshAll} disabled={pending.loading}>
            <RefreshCw className={`w-4 h-4 ${pending.loading ? 'animate-spin' : ''}`} /> Refresh
          </Btn>
        }
      />

      {notice && (
        <p className="mb-4 rounded-xl bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900/50 text-green-700 dark:text-green-300 text-sm px-4 py-3">
          {notice}
        </p>
      )}

      <Tabs
        value={status}
        onChange={(v) => setStatus(v as PaymentStatus)}
        options={[
          { value: 'pending', label: pendingCount !== undefined ? `Pending (${pendingCount})` : 'Pending' },
          { value: 'approved', label: 'Approved' },
          { value: 'rejected', label: 'Rejected' },
          { value: 'expired', label: 'Expired' },
          { value: 'refunded', label: 'Refunded' },
        ]}
      />

      {status !== 'pending' && (
        <div className="flex flex-wrap items-center gap-2 mb-4" role="group" aria-label="Filter by provider">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Provider:</span>
          {(
            [
              { value: 'all', label: 'All' },
              { value: 'manual', label: 'Manual' },
              { value: 'hitpay', label: 'HitPay' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.value}
              type="button"
              aria-pressed={provider === opt.value}
              onClick={() => setProvider(opt.value)}
              className={cn(
                'h-8 px-3 rounded-lg text-xs font-semibold transition-colors',
                provider === opt.value
                  ? 'bg-blue-500 text-slate-900'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800',
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      {status === 'pending' ? (
        <>
          {pending.error && <ErrorNote error={pending.error} />}
          {pending.loading && !pending.data ? (
            <Loading />
          ) : !pending.data?.items.length ? (
            <p className="py-16 text-center text-slate-500">No manual payments waiting for verification.</p>
          ) : (
            <ul className="space-y-3">
              {pending.data.items.map((p) => (
                <PaymentCard key={p.id} p={p} canEdit={canEdit} onApprove={openApprove} onReject={openReject} />
              ))}
            </ul>
          )}
        </>
      ) : (
        <PaymentHistoryList
          key={`${status}-${provider}-${refreshKey}`}
          status={status}
          provider={provider}
          canEdit={canEdit}
          onRefund={openRefund}
        />
      )}

      {/* Approve confirmation dialog */}
      <Dialog open={Boolean(approving)} title="Approve payment?" onClose={() => setApproving(null)} busy={busy}>
        {approving && (
          <div className="space-y-4">
            <p className="text-sm text-slate-700 dark:text-slate-200">
              Adds the <strong>{approving.planName}</strong> days of Pro to <strong>{displayName(approving)}</strong>.
            </p>
            {approving.amountPhp === 0 && (
              <div className="rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 px-3.5 py-2.5 flex flex-wrap items-center gap-2 text-xs text-slate-700 dark:text-slate-200">
                <Badge tone="green">Free with promo</Badge>
                <span>No money to check — only confirm the promo code.</span>
              </div>
            )}
            <dl className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3.5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-slate-500">Amount</dt>
              <dd className="font-semibold tabular-nums text-slate-900 dark:text-slate-50">{formatPhp(approving.amountPhp)}</dd>
              {approving.promoCode && (
                <>
                  <dt className="text-slate-500">Promo</dt>
                  <dd className="text-slate-800 dark:text-slate-100">
                    <span className="font-mono font-semibold">{approving.promoCode}</span>
                    <span className="text-slate-400 mx-1.5" aria-hidden>
                      ·
                    </span>
                    <span className="tabular-nums">{promoMath(approving)}</span>
                  </dd>
                </>
              )}
              <dt className="text-slate-500">Method</dt>
              <dd className="text-slate-800 dark:text-slate-100">{methodText(approving)}</dd>
              <dt className="text-slate-500">Reference</dt>
              <dd className="font-mono font-bold text-slate-900 dark:text-slate-50 break-all">{approving.referenceNo}</dd>
              <dt className="text-slate-500">Payer</dt>
              <dd className="text-slate-800 dark:text-slate-100">{approving.payerName}</dd>
            </dl>
            {modalError && <ErrorNote error={modalError} />}
            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <Btn disabled={busy} onClick={() => setApproving(null)}>
                Cancel
              </Btn>
              <Btn tone="primary" disabled={busy} onClick={confirmApprove}>
                <Check className="w-4 h-4" /> {busy ? 'Approving…' : 'Approve & add Pro'}
              </Btn>
            </div>
          </div>
        )}
      </Dialog>

      {/* Reject dialog with optional reason */}
      <Dialog open={Boolean(rejecting)} title="Reject payment?" onClose={() => setRejecting(null)} busy={busy}>
        {rejecting && (
          <form onSubmit={confirmReject} className="space-y-4">
            <p className="text-sm text-slate-700 dark:text-slate-200">
              Reject <strong>{formatPhp(rejecting.amountPhp)}</strong> ({rejecting.planName}) from{' '}
              <strong>{displayName(rejecting)}</strong> — ref{' '}
              <span className="font-mono font-semibold">{rejecting.referenceNo}</span>.
            </p>
            <label className="block text-sm">
              <span className="text-slate-600 dark:text-slate-300">Reason (optional — the user will see this)</span>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                maxLength={300}
                rows={3}
                placeholder="e.g. Reference number not found in GCash, or amount did not match."
                className="mt-1 w-full rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-50"
              />
              <span className="block text-right text-xs text-slate-400">{rejectReason.length}/300</span>
            </label>
            {modalError && <ErrorNote error={modalError} />}
            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <Btn disabled={busy} onClick={() => setRejecting(null)}>
                Cancel
              </Btn>
              <Btn type="submit" tone="danger" disabled={busy}>
                <X className="w-4 h-4" /> {busy ? 'Rejecting…' : 'Reject payment'}
              </Btn>
            </div>
          </form>
        )}
      </Dialog>

      {/* Refund dialog (approved payments, admins only) */}
      <Dialog open={Boolean(refunding)} title="Refund payment" onClose={() => setRefunding(null)} busy={busy}>
        {refunding && (
          <form onSubmit={confirmRefund} className="space-y-4">
            <div
              className={cn(
                'rounded-xl border px-3.5 py-2.5 text-sm',
                refunding.provider === 'manual'
                  ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/50 text-amber-800 dark:text-amber-200'
                  : 'bg-blue-50/70 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900/50 text-slate-700 dark:text-slate-200',
              )}
            >
              {refunding.provider === 'manual'
                ? 'Send the money back yourself first; this only records it.'
                : "HitPay sends the refund to the buyer's original payment method."}
            </div>

            <dl className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3.5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
              <dt className="text-slate-500">User</dt>
              <dd className="font-medium text-slate-900 dark:text-slate-50">{displayName(refunding)}</dd>
              <dt className="text-slate-500">Plan</dt>
              <dd className="text-slate-800 dark:text-slate-100">{refunding.planName}</dd>
              <dt className="text-slate-500">Paid</dt>
              <dd className="font-semibold tabular-nums text-slate-900 dark:text-slate-50">
                {formatPhp(refunding.amountPhp)}
              </dd>
              {refunding.refundedPhp > 0 && (
                <>
                  <dt className="text-slate-500">Already refunded</dt>
                  <dd className="tabular-nums text-red-700 dark:text-red-400">
                    {formatPhp(refunding.refundedPhp)} (remaining {formatPhp(refundRemaining)})
                  </dd>
                </>
              )}
            </dl>

            <label className="block text-sm">
              <span className="text-slate-600 dark:text-slate-300">Refund amount (₱)</span>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={refundRemaining}
                step={1}
                required
                value={refundAmount}
                onChange={(e) => setRefundAmount(e.target.value)}
                disabled={busy}
                className="mt-1 w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-base sm:text-sm text-slate-900 dark:text-slate-50 tabular-nums"
              />
              <span className="block text-xs text-slate-400 mt-1">
                Full remaining amount: {formatPhp(refundRemaining)}
              </span>
            </label>

            <label className="inline-flex items-start gap-2.5 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={revokePro}
                onChange={(e) => setRevokePro(e.target.checked)}
                disabled={busy}
                className="w-4 h-4 mt-0.5 rounded accent-blue-500"
              />
              <span className="text-slate-700 dark:text-slate-200">
                Also remove the Pro days from this account
                {refunding.daysGranted ? ` (${refunding.daysGranted} days)` : ''}
              </span>
            </label>

            <label className="block text-sm">
              <span className="text-slate-600 dark:text-slate-300">Note (optional)</span>
              <textarea
                value={refundNote}
                onChange={(e) => setRefundNote(e.target.value)}
                maxLength={300}
                rows={2}
                placeholder="Reason for refund"
                disabled={busy}
                className="mt-1 w-full rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-50"
              />
              <span className="block text-right text-xs text-slate-400">{refundNote.length}/300</span>
            </label>

            {modalError && <ErrorNote error={modalError} />}

            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <Btn disabled={busy} onClick={() => setRefunding(null)}>
                Cancel
              </Btn>
              <Btn type="submit" tone="danger" disabled={busy}>
                <RotateCcw className="w-4 h-4" /> {busy ? 'Refunding…' : 'Confirm refund'}
              </Btn>
            </div>
          </form>
        )}
      </Dialog>
    </>
  );
};

export default Payments;
