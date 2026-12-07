import React, { useState } from 'react';
import { BellRing } from 'lucide-react';
import { api } from '../../lib/api';
import { PUSH_BODY_MAX, PUSH_TITLE_MAX, type AdminPushInfo } from '../../shared/push';
import { useAdminAction, useAdminData } from './useAdmin';
import { Dialog } from './Dialog';
import { Btn, ErrorNote, Loading, PageTitle, Panel, useCanEdit } from './ui';

const field = 'w-full h-10 px-3 mt-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-base sm:text-sm';
const EMPTY = { title: '', body: '', url: '/' };
const count = (n: number) => `${n.toLocaleString('en-PH')} ${n === 1 ? 'person' : 'people'}`;

/** Send a push notification to everyone who opted in to news and offers. */
const Notifications: React.FC = () => {
  const canEdit = useCanEdit();
  const { data, error, loading, reload } = useAdminData<AdminPushInfo>('/api/admin/push');
  const action = useAdminAction();
  const [form, setForm] = useState(EMPTY);
  const [confirming, setConfirming] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const send = async () => {
    let people = 0;
    const ok = await action.run(async () => {
      people = (await api<{ people: number }>('/api/admin/push', { body: form })).people;
    }, reload);
    setConfirming(false);
    if (!ok) return;
    setForm(EMPTY);
    setNotice(`Queued for ${count(people)}. Sending takes a few minutes; after 9 PM it waits until 8 AM.`);
  };

  return (
    <>
      <PageTitle title="Notifications" sub="Sent to phones and browsers of people who opted in to news and Pro offers. Streak reminders and payment updates go out on their own." />
      {error && <ErrorNote error={error} />}
      {loading && !data && <Loading />}
      {data && (
        <div className="grid lg:grid-cols-2 gap-6 items-start">
          <Panel title="Who you can reach">
            <p className="text-sm text-slate-700 dark:text-slate-200"><strong>{count(data.offers)}</strong> opted in to news and offers.</p>
            <p className="text-sm text-slate-500 mt-1">{count(data.people)} in total have notifications on.</p>
            {!data.configured && <p className="text-sm text-red-600 dark:text-red-400 mt-3">Notifications aren&rsquo;t set up yet. Run <code>npm run push:keys</code> once.</p>}
          </Panel>
          {canEdit && (
            <Panel title="New notification">
              <form onSubmit={(e) => { e.preventDefault(); setNotice(null); setConfirming(true); }} className="space-y-3">
                <label className="block text-sm">
                  <span className="text-slate-600 dark:text-slate-300">Title</span>
                  <input value={form.title} onChange={set('title')} maxLength={PUSH_TITLE_MAX} required placeholder="New: 50 TAX questions" className={field} />
                </label>
                <label className="block text-sm">
                  <span className="text-slate-600 dark:text-slate-300">Message</span>
                  <textarea value={form.body} onChange={set('body')} maxLength={PUSH_BODY_MAX} rows={3} required placeholder="Covers the latest VAT rules. Try a set tonight." className={`${field} h-auto py-2`} />
                  <span className="block text-right text-xs text-slate-400">{form.body.length}/{PUSH_BODY_MAX}</span>
                </label>
                <label className="block text-sm">
                  <span className="text-slate-600 dark:text-slate-300">Page to open</span>
                  <input value={form.url} onChange={set('url')} required placeholder="/plans" className={field} />
                </label>
                {action.error && <ErrorNote error={action.error} />}
                {notice && <p role="status" className="text-sm text-green-700 dark:text-green-400">{notice}</p>}
                <Btn type="submit" tone="primary" disabled={action.busy || !data.configured || !data.offers} className="w-full h-11">
                  <BellRing className="w-4 h-4" /> Review and send
                </Btn>
              </form>
            </Panel>
          )}
          <Dialog open={confirming} title={`Send to ${count(data.offers)}?`} onClose={() => setConfirming(false)} busy={action.busy}>
            <div className="space-y-4">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3.5 text-sm">
                <p className="font-semibold text-slate-900 dark:text-slate-50">{form.title}</p>
                <p className="text-slate-600 dark:text-slate-300">{form.body}</p>
              </div>
              <p className="text-sm text-slate-500">This can&rsquo;t be undone.</p>
              <div className="flex justify-end gap-2">
                <Btn disabled={action.busy} onClick={() => setConfirming(false)}>Cancel</Btn>
                <Btn tone="primary" disabled={action.busy} onClick={send}>{action.busy ? 'Sending…' : 'Send'}</Btn>
              </div>
            </div>
          </Dialog>
        </div>
      )}
    </>
  );
};

export default Notifications;
