import React, { useState } from 'react';
import { Check, EyeOff, Star, Sparkles } from 'lucide-react';
import { api } from '../../lib/api';
import { useAdminAction, useAdminData } from './useAdmin';
import { Badge, Btn, ErrorNote, Loading, PageTitle, Tabs, dateTime, useCanEdit } from './ui';

interface FeedbackItem {
  id: number;
  rating: number | null;
  message: string;
  allow_testimonial: boolean;
  display_name: string | null;
  display_role: string | null;
  status: string;
  created_at: string;
}

const Item: React.FC<{ f: FeedbackItem; onChange: () => void }> = ({ f, onChange }) => {
  const canEdit = useCanEdit();
  const action = useAdminAction();
  const [name, setName] = useState(f.display_name ?? '');
  const [role, setRole] = useState(f.display_role ?? '');
  const set = (status: string) =>
    action.run(() => api(`/api/admin/feedback/${f.id}`, { body: { status, displayName: name, displayRole: role } }), onChange);

  return (
    <li className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5">
      <div className="flex flex-wrap items-center gap-2 mb-3">
        {f.rating ? (
          <span className="inline-flex" aria-label={`${f.rating} of 5 stars`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Star key={n} className={`w-4 h-4 ${n <= (f.rating ?? 0) ? 'fill-blue-500 text-blue-500' : 'text-slate-300 dark:text-slate-700'}`} />
            ))}
          </span>
        ) : null}
        {f.allow_testimonial ? <Badge tone="green">OK to show publicly</Badge> : <Badge>Private</Badge>}
        <span className="text-xs text-slate-500">{dateTime(f.created_at)}</span>
      </div>
      <p className="text-slate-800 dark:text-slate-100 whitespace-pre-line">{f.message}</p>

      {f.allow_testimonial && canEdit && (
        <div className="grid sm:grid-cols-2 gap-2 mt-4">
          <label className="text-xs text-slate-500">
            Name shown
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} className="mt-1 w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-50" />
          </label>
          <label className="text-xs text-slate-500">
            Shown as
            <input value={role} onChange={(e) => setRole(e.target.value)} maxLength={60} className="mt-1 w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-50" />
          </label>
        </div>
      )}

      {action.error && <div className="mt-3"><ErrorNote error={action.error} /></div>}
      {canEdit && (
        <div className="flex flex-wrap gap-2 mt-4">
          {f.allow_testimonial && f.status !== 'approved' && (
            <Btn tone="primary" disabled={action.busy} onClick={() => set('approved')}>
              <Sparkles className="w-4 h-4" /> Show on website
            </Btn>
          )}
          {f.status === 'new' && (
            <Btn disabled={action.busy} onClick={() => set('reviewed')}>
              <Check className="w-4 h-4" /> Mark read
            </Btn>
          )}
          {f.status !== 'hidden' && (
            <Btn disabled={action.busy} onClick={() => set('hidden')}>
              <EyeOff className="w-4 h-4" /> {f.status === 'approved' ? 'Remove from website' : 'Hide'}
            </Btn>
          )}
          {f.status === 'hidden' && (
            <Btn disabled={action.busy} onClick={() => set('reviewed')}>
              Restore
            </Btn>
          )}
        </div>
      )}
    </li>
  );
};

const FeedbackAdmin: React.FC = () => {
  const [status, setStatus] = useState('new');
  const { data, error, loading, reload } = useAdminData<{ items: FeedbackItem[] }>(`/api/admin/feedback?status=${status}`);
  return (
    <>
      <PageTitle
        title="Feedback"
        sub="Messages from reviewees. Approved ones with permission appear on the landing page as testimonials (within about 5 minutes)."
      />
      <Tabs
        value={status}
        onChange={setStatus}
        options={[
          { value: 'new', label: 'New' },
          { value: 'reviewed', label: 'Read' },
          { value: 'approved', label: 'On website' },
          { value: 'hidden', label: 'Hidden' },
        ]}
      />
      {error && <ErrorNote error={error} />}
      {loading && !data ? (
        <Loading />
      ) : !data?.items.length ? (
        <p className="py-16 text-center text-slate-500">Nothing here.</p>
      ) : (
        <ul className="space-y-3">
          {data.items.map((f) => (
            <Item key={f.id} f={f} onChange={reload} />
          ))}
        </ul>
      )}
    </>
  );
};

export default FeedbackAdmin;
