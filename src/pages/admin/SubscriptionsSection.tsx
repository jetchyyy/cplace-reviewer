import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import type { AdminSubscription, SubscriptionStatus } from '../../shared/billing';
import { formatPeso } from './revenueHelpers';
import { useAdminData } from './useAdmin';
import { Badge, ErrorNote, Loading, Panel, Tabs, date, fmt } from './ui';

type SubFilter = SubscriptionStatus | 'all';

const SUB_STATUS_META: Record<SubscriptionStatus, { label: string; tone: 'green' | 'red' | 'orange' | 'default' }> = {
  active: { label: 'Active', tone: 'green' },
  past_due: { label: 'Past due', tone: 'red' },
  pending: { label: 'Pending', tone: 'orange' },
  cancelled: { label: 'Cancelled', tone: 'default' },
  expired: { label: 'Expired', tone: 'default' },
};

const SUB_TABS: { value: SubFilter; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'past_due', label: 'Past due' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'pending', label: 'Pending' },
  { value: 'expired', label: 'Expired' },
  { value: 'all', label: 'All' },
];

const UserCell: React.FC<{ s: AdminSubscription }> = ({ s }) => {
  const name = s.userName || s.userEmail || '(deleted user)';
  const sub = s.userName && s.userEmail ? s.userEmail : null;
  if (s.userId) {
    return (
      <Link to={`/admin/users/${s.userId}`} className="group block min-w-0">
        <span className="font-semibold text-slate-900 dark:text-slate-50 group-hover:text-blue-600 dark:group-hover:text-blue-400">
          {name}
        </span>
        {sub && <span className="block text-xs text-slate-500 break-all">{sub}</span>}
      </Link>
    );
  }
  return (
    <div className="min-w-0">
      <span className="font-medium text-slate-700 dark:text-slate-200">{name}</span>
      {sub && <span className="block text-xs text-slate-500 break-all">{sub}</span>}
    </div>
  );
};

export const SubscriptionsSection: React.FC = () => {
  const [status, setStatus] = useState<SubFilter>('active');
  const { data, error, loading } = useAdminData<{ items: AdminSubscription[] }>(
    `/api/admin/subscriptions?status=${status}`,
  );

  return (
    <Panel
      title="Auto-renew subscriptions"
      right={
        data ? (
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {fmt(data.items.length)} {data.items.length === 1 ? 'subscription' : 'subscriptions'}
          </span>
        ) : undefined
      }
    >
      <Tabs value={status} onChange={(v) => setStatus(v as SubFilter)} options={SUB_TABS} />

      {error && <ErrorNote error={error} />}
      {loading && !data ? (
        <Loading />
      ) : data && data.items.length === 0 ? (
        <p className="py-10 text-center text-sm text-slate-500">
          {status === 'all' ? 'No subscriptions yet.' : `No ${SUB_STATUS_META[status].label.toLowerCase()} subscriptions.`}
        </p>
      ) : data ? (
        <>
          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto -mx-5 px-5">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  <th className="font-medium py-2.5 pr-4">User</th>
                  <th className="font-medium py-2.5 pr-4">Plan</th>
                  <th className="font-medium py-2.5 pr-4 text-right">₱/month</th>
                  <th className="font-medium py-2.5 pr-4">Status</th>
                  <th className="font-medium py-2.5 pr-4 text-right">Charges</th>
                  <th className="font-medium py-2.5 pr-4">Started</th>
                  <th className="font-medium py-2.5 pr-4">Last charge</th>
                  <th className="font-medium py-2.5">Next charge</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((s) => {
                  const meta = SUB_STATUS_META[s.status];
                  return (
                    <tr
                      key={s.id}
                      className="border-b last:border-0 border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <td className="py-3 pr-4">
                        <UserCell s={s} />
                      </td>
                      <td className="py-3 pr-4 font-medium text-slate-800 dark:text-slate-100 whitespace-nowrap">
                        {s.planName}
                      </td>
                      <td className="py-3 pr-4 text-right font-semibold tabular-nums text-slate-900 dark:text-slate-50 whitespace-nowrap">
                        {formatPeso(s.amountPhp)}
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap">
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                      </td>
                      <td className="py-3 pr-4 text-right tabular-nums text-slate-700 dark:text-slate-200">
                        {fmt(s.chargesCredited)}
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap text-slate-600 dark:text-slate-300">
                        {date(s.activatedAt ?? s.createdAt)}
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap text-slate-600 dark:text-slate-300">
                        {date(s.lastChargeAt)}
                      </td>
                      <td className="py-3 whitespace-nowrap text-slate-600 dark:text-slate-300">
                        {date(s.nextChargeAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <ul className="md:hidden space-y-3">
            {data.items.map((s) => {
              const meta = SUB_STATUS_META[s.status];
              return (
                <li
                  key={s.id}
                  className="rounded-xl border border-slate-100 dark:border-slate-800 p-3.5 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <UserCell s={s} />
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                  </div>
                  <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                    <div>
                      <dt className="text-slate-500">Plan</dt>
                      <dd className="font-medium text-slate-900 dark:text-slate-50">{s.planName}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">₱/month</dt>
                      <dd className="font-semibold tabular-nums text-slate-900 dark:text-slate-50">
                        {formatPeso(s.amountPhp)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Charges</dt>
                      <dd className="tabular-nums text-slate-700 dark:text-slate-200">{fmt(s.chargesCredited)}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Started</dt>
                      <dd className="text-slate-700 dark:text-slate-200">{date(s.activatedAt ?? s.createdAt)}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Last charge</dt>
                      <dd className="text-slate-700 dark:text-slate-200">{date(s.lastChargeAt)}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Next charge</dt>
                      <dd className="text-slate-700 dark:text-slate-200">{date(s.nextChargeAt)}</dd>
                    </div>
                  </dl>
                </li>
              );
            })}
          </ul>
        </>
      ) : null}
    </Panel>
  );
};
