import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, RefreshCw, TicketPercent, X } from 'lucide-react';
import { api } from '../../lib/api';
import { formatPhp } from '../../lib/plan';
import { proDaysLeft } from '../../lib/referral';
import type { AdminPayment, PaymentStatus } from '../../shared/billing';
import { useAdminData } from './useAdmin';
import { Badge, Btn, ErrorNote, Loading, PageTitle, Tabs, date, dateTime, useCanEdit } from './ui';
import { Dialog } from './Dialog';

interface ReviewResponse {
  status: PaymentStatus;
  daysGranted?: number;
  proUntil?: string;
}

const displayName = (p: AdminPayment) => p.userName || p.userEmail || 'this user';

const promoMath = (p: AdminPayment) => {
  const original = p.originalAmountPhp ?? p.amountPhp + p.discountPhp;
  return `${formatPhp(original)} − ${formatPhp(p.discountPhp)} promo = ${formatPhp(p.amountPhp)}`;
};

const methodText = (p: AdminPayment) =>
  p.methodLabel || (p.amountPhp === 0 ? 'No payment needed' : 'Removed method');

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

const PaymentCard: React.FC<{
  p: AdminPayment;
  canEdit: boolean;
  onApprove?: (p: AdminPayment) => void;
  onReject?: (p: AdminPayment) => void;
}> = ({ p, canEdit, onApprove, onReject }) => {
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
          <ProBadge proUntil={p.proUntil} />
          {p.amountPhp === 0 && <Badge tone="green">Free with promo</Badge>}
          {p.status === 'pending' && <Badge tone="orange">Waiting</Badge>}
          {p.status === 'approved' && (
            <Badge tone="green">Approved{p.daysGranted ? ` · +${p.daysGranted}d` : ''}</Badge>
          )}
          {p.status === 'rejected' && <Badge tone="red">Rejected</Badge>}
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
          <dd className="text-slate-700 dark:text-slate-200">{methodText(p)}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500 dark:text-slate-400">Payer name</dt>
          <dd className="text-slate-700 dark:text-slate-200 break-words">{p.payerName}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500 dark:text-slate-400">Submitted</dt>
          <dd className="text-slate-700 dark:text-slate-200">{dateTime(p.createdAt)}</dd>
        </div>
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

      {(p.reviewedAt || p.adminNote) && (
        <div className="mt-3 text-xs text-slate-500 dark:text-slate-400 space-y-1">
          {p.reviewedAt && <p>Reviewed {dateTime(p.reviewedAt)}</p>}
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
    </li>
  );
};

const PaymentHistoryList: React.FC<{ status: Exclude<PaymentStatus, 'pending'> }> = ({ status }) => {
  const { data, error, loading } = useAdminData<{ items: AdminPayment[] }>(`/api/admin/payments?status=${status}`);

  if (error) return <ErrorNote error={error} />;
  if (loading && !data) return <Loading />;
  if (!data?.items.length) {
    return <p className="py-16 text-center text-slate-500">No {status} payments yet.</p>;
  }
  return (
    <ul className="space-y-3">
      {data.items.map((p) => (
        <PaymentCard key={p.id} p={p} canEdit={false} />
      ))}
    </ul>
  );
};

const Payments: React.FC = () => {
  const canEdit = useCanEdit();
  const [status, setStatus] = useState<PaymentStatus>('pending');
  const [refreshKey, setRefreshKey] = useState(0);
  const pending = useAdminData<{ items: AdminPayment[] }>('/api/admin/payments?status=pending');

  const [approving, setApproving] = useState<AdminPayment | null>(null);
  const [rejecting, setRejecting] = useState<AdminPayment | null>(null);
  const [rejectReason, setRejectReason] = useState('');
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

  const refreshAll = () => {
    pending.reload();
    setRefreshKey((k) => k + 1);
  };

  return (
    <>
      <PageTitle
        title="Payments"
        sub="Check each reference number in your GCash/Maya/bank app before approving."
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
          { value: 'pending', label: pendingCount !== undefined ? `Waiting (${pendingCount})` : 'Waiting' },
          { value: 'approved', label: 'Approved' },
          { value: 'rejected', label: 'Rejected' },
        ]}
      />

      {status === 'pending' ? (
        <>
          {pending.error && <ErrorNote error={pending.error} />}
          {pending.loading && !pending.data ? (
            <Loading />
          ) : !pending.data?.items.length ? (
            <p className="py-16 text-center text-slate-500">No payments waiting for verification.</p>
          ) : (
            <ul className="space-y-3">
              {pending.data.items.map((p) => (
                <PaymentCard key={p.id} p={p} canEdit={canEdit} onApprove={openApprove} onReject={openReject} />
              ))}
            </ul>
          )}
        </>
      ) : (
        <PaymentHistoryList key={`${status}-${refreshKey}`} status={status} />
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
    </>
  );
};

export default Payments;
