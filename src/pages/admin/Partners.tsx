import React, { useState } from 'react';
import { Mail, Phone, Users } from 'lucide-react';
import { api } from '../../lib/api';
import { ORG_TYPE_LABELS, type InquiryStatus, type PartnerInquiry } from '../../shared/billing';
import { useAdminAction, useAdminData } from './useAdmin';
import { Badge, ErrorNote, Loading, PageTitle, Tabs, dateTime, fmt, useCanEdit } from './ui';

type FilterTab = InquiryStatus | 'all';

const STATUS_OPTIONS: { value: InquiryStatus; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'won', label: 'Won' },
  { value: 'lost', label: 'Lost' },
];

const STATUS_BADGE_TONE: Record<InquiryStatus, 'orange' | 'default' | 'green' | 'red'> = {
  new: 'orange',
  contacted: 'default',
  won: 'green',
  lost: 'red',
};

const STATUS_LABELS: Record<InquiryStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  won: 'Won',
  lost: 'Lost',
};

const PartnerCard: React.FC<{ inq: PartnerInquiry; canEdit: boolean; onChange: () => void }> = ({
  inq,
  canEdit,
  onChange,
}) => {
  const action = useAdminAction();

  const updateStatus = (next: InquiryStatus) => {
    if (next === inq.status) return;
    action.run(() => api(`/api/admin/partners/${inq.id}`, { body: { status: next } }), onChange);
  };

  return (
    <li className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-slate-50">
              {inq.orgName}
            </h2>
            <Badge tone="navy">{ORG_TYPE_LABELS[inq.orgType] ?? inq.orgType}</Badge>
            <Badge tone={STATUS_BADGE_TONE[inq.status]}>{STATUS_LABELS[inq.status]}</Badge>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{dateTime(inq.createdAt)}</p>
        </div>

        {canEdit && (
          <label className="inline-flex items-center gap-2 text-sm shrink-0">
            <span className="text-xs text-slate-500 dark:text-slate-400">Status</span>
            <select
              value={inq.status}
              disabled={action.busy}
              aria-label={`Status for ${inq.orgName}`}
              onChange={(e) => updateStatus(e.target.value as InquiryStatus)}
              className="h-9 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-50 disabled:opacity-50"
            >
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-sm">
        <p className="text-slate-800 dark:text-slate-100">
          <span className="font-semibold">{inq.contactName}</span>
          {inq.contactRole ? <span className="text-slate-500 dark:text-slate-400"> · {inq.contactRole}</span> : null}
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
          <a
            href={`mailto:${inq.email}`}
            className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400 hover:underline break-all"
          >
            <Mail className="w-4 h-4 shrink-0" aria-hidden />
            {inq.email}
          </a>
          {inq.phone && (
            <a
              href={`tel:${inq.phone}`}
              className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200 hover:underline"
            >
              <Phone className="w-4 h-4 shrink-0 text-slate-400" aria-hidden />
              {inq.phone}
            </a>
          )}
          {inq.seats !== null && (
            <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200 tabular-nums">
              <Users className="w-4 h-4 shrink-0 text-slate-400" aria-hidden />
              {fmt(inq.seats)} {inq.seats === 1 ? 'seat' : 'seats'}
            </span>
          )}
        </div>

        {inq.message && (
          <p className="mt-2 rounded-xl bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line">
            {inq.message}
          </p>
        )}
      </div>

      {action.error && (
        <div className="mt-3">
          <ErrorNote error={action.error} />
        </div>
      )}
    </li>
  );
};

const PartnerList: React.FC<{ filter: FilterTab; canEdit: boolean }> = ({ filter, canEdit }) => {
  const path = filter === 'all' ? '/api/admin/partners' : `/api/admin/partners?status=${filter}`;
  const { data, error, loading, reload } = useAdminData<{ items: PartnerInquiry[] }>(path);

  if (error) return <ErrorNote error={error} />;
  if (loading && !data) return <Loading />;
  if (!data?.items.length) {
    return (
      <p className="py-16 text-center text-slate-500">
        {filter === 'all' ? 'No partnership inquiries yet.' : `No ${STATUS_LABELS[filter].toLowerCase()} inquiries.`}
      </p>
    );
  }
  return (
    <ul className="space-y-3">
      {data.items.map((inq) => (
        <PartnerCard key={inq.id} inq={inq} canEdit={canEdit} onChange={reload} />
      ))}
    </ul>
  );
};

const Partners: React.FC = () => {
  const canEdit = useCanEdit();
  const [filter, setFilter] = useState<FilterTab>('new');

  return (
    <>
      <PageTitle
        title="Partners"
        sub="Partnership inquiries from schools, student councils, review centers, and JPIA chapters."
      />
      <Tabs
        value={filter}
        onChange={(v) => setFilter(v as FilterTab)}
        options={[
          { value: 'new', label: 'New' },
          { value: 'contacted', label: 'Contacted' },
          { value: 'won', label: 'Won' },
          { value: 'lost', label: 'Lost' },
          { value: 'all', label: 'All' },
        ]}
      />
      <PartnerList key={filter} filter={filter} canEdit={canEdit} />
    </>
  );
};

export default Partners;
