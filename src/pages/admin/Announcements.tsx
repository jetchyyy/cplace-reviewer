import React, { useState } from 'react';
import { Megaphone, Trash2 } from 'lucide-react';
import { api } from '../../lib/api';
import { useAdminAction, useAdminData } from './useAdmin';
import { Badge, Btn, ErrorNote, Loading, PageTitle, Panel, dateTime, useCanEdit } from './ui';

interface Announcement {
  id: number;
  message: string;
  link_url: string | null;
  link_label: string | null;
  tone: 'info' | 'success' | 'warning';
  active: boolean;
  starts_at: string;
  ends_at: string | null;
  created_at: string;
}

const field = 'w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-base sm:text-sm';
const TONES = { info: 'Navy (news)', success: 'Green (good news)', warning: 'Orange (deadline)' };

const live = (a: Announcement) => a.active && Date.parse(a.starts_at) <= Date.now() && (!a.ends_at || Date.parse(a.ends_at) > Date.now());

const Announcements: React.FC = () => {
  const canEdit = useCanEdit();
  const { data, error, loading, reload } = useAdminData<{ items: Announcement[] }>('/api/admin/announcements');
  const action = useAdminAction();
  const [form, setForm] = useState({ message: '', linkUrl: '', linkLabel: '', tone: 'info', startsAt: '', endsAt: '' });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    // datetime-local is Philippine local time; send it as an exact instant.
    const iso = (v: string) => (v ? new Date(v).toISOString() : '');
    const ok = await action.run(() => api('/api/admin/announcements', { body: { ...form, startsAt: iso(form.startsAt), endsAt: iso(form.endsAt) } }), reload);
    if (ok) setForm({ message: '', linkUrl: '', linkLabel: '', tone: 'info', startsAt: '', endsAt: '' });
  };

  return (
    <>
      <PageTitle title="Announcements" sub="A banner at the top of the app for every signed-in user. The newest live one is shown." />
      <div className="grid lg:grid-cols-[2fr_3fr] gap-6 items-start">
        {canEdit && (
          <Panel title="New announcement">
            <form onSubmit={create} className="space-y-3">
              <label className="block text-sm">
                <span className="text-slate-600 dark:text-slate-300">Message</span>
                <textarea value={form.message} onChange={set('message')} maxLength={280} rows={3} required placeholder="May 2027 CPALE: PRC online filing closes March 15." className={`${field} h-auto py-2 mt-1`} />
                <span className="block text-right text-xs text-slate-400">{form.message.length}/280</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block text-sm">
                  <span className="text-slate-600 dark:text-slate-300">Link (optional)</span>
                  <input value={form.linkUrl} onChange={set('linkUrl')} placeholder="https://… or /play" className={`${field} mt-1`} />
                </label>
                <label className="block text-sm">
                  <span className="text-slate-600 dark:text-slate-300">Link text</span>
                  <input value={form.linkLabel} onChange={set('linkLabel')} maxLength={40} placeholder="Learn more" className={`${field} mt-1`} />
                </label>
              </div>
              <label className="block text-sm">
                <span className="text-slate-600 dark:text-slate-300">Colour</span>
                <select value={form.tone} onChange={set('tone')} className={`${field} mt-1`}>
                  {Object.entries(TONES).map(([v, l]) => (
                    <option key={v} value={v}>{l}</option>
                  ))}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block text-sm">
                  <span className="text-slate-600 dark:text-slate-300">Starts (optional)</span>
                  <input type="datetime-local" value={form.startsAt} onChange={set('startsAt')} className={`${field} mt-1`} />
                </label>
                <label className="block text-sm">
                  <span className="text-slate-600 dark:text-slate-300">Ends (optional)</span>
                  <input type="datetime-local" value={form.endsAt} onChange={set('endsAt')} className={`${field} mt-1`} />
                </label>
              </div>
              {action.error && <ErrorNote error={action.error} />}
              <Btn type="submit" tone="primary" disabled={action.busy || !form.message.trim()} className="w-full h-11">
                <Megaphone className="w-4 h-4" /> Publish
              </Btn>
            </form>
          </Panel>
        )}

        <Panel title="All announcements">
          {error && <ErrorNote error={error} />}
          {loading && !data ? (
            <Loading />
          ) : !data?.items.length ? (
            <p className="text-sm text-slate-400">No announcements yet.</p>
          ) : (
            <ul className="space-y-3">
              {data.items.map((a) => (
                <li key={a.id} className="rounded-xl border border-slate-100 dark:border-slate-800 p-4">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    {live(a) ? <Badge tone="green">Live</Badge> : a.active ? <Badge tone="orange">Scheduled / ended</Badge> : <Badge>Off</Badge>}
                    <span className="text-xs text-slate-500">
                      {dateTime(a.starts_at)}
                      {a.ends_at ? ` → ${dateTime(a.ends_at)}` : ''}
                    </span>
                  </div>
                  <p className="text-sm text-slate-800 dark:text-slate-100">{a.message}</p>
                  {a.link_url && <p className="text-xs text-blue-600 mt-1 break-all">{a.link_label || 'Link'}: {a.link_url}</p>}
                  {canEdit && (
                    <div className="flex gap-2 mt-3">
                      <Btn disabled={action.busy} onClick={() => action.run(() => api(`/api/admin/announcements/${a.id}`, { method: 'PATCH', body: { active: !a.active } }), reload)}>
                        {a.active ? 'Turn off' : 'Turn on'}
                      </Btn>
                      <Btn disabled={action.busy} onClick={() => action.run(() => api(`/api/admin/announcements/${a.id}`, { method: 'DELETE' }), reload)} aria-label="Delete announcement">
                        <Trash2 className="w-4 h-4" />
                      </Btn>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
};

export default Announcements;
