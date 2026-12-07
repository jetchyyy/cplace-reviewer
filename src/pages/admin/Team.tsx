import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, UserPlus } from 'lucide-react';
import { api } from '../../lib/api';
import { useAdminAction, useAdminData } from './useAdmin';
import { Badge, Btn, ErrorNote, Loading, PageTitle, Panel, dateTime, useCanEdit } from './ui';
import type { UserRow } from './UsersPage';

interface AuditItem {
  id: number;
  actor_email: string | null;
  action: string;
  target: string | null;
  details: Record<string, unknown>;
  created_at: string;
}

const ACTION_LABEL: Record<string, string> = {
  'user.suspend': 'Suspended a user',
  'user.unsuspend': 'Unsuspended a user',
  'user.delete': 'Deleted a user',
  'user.role': 'Changed a role',
  'user.pro_grant': 'Granted Pro plan',
  'user.pro_revoke': 'Revoked Pro plan',
  'user.export': "Exported a user's data",
  'user.password_reset': 'Sent a password reset',
  'account.self_delete': 'Deleted their own account',
  'report.resolved': 'Marked a report fixed',
  'report.dismissed': 'Dismissed a report',
  'report.open': 'Reopened a report',
  'feedback.approved': 'Showed feedback on the website',
  'feedback.hidden': 'Hid feedback',
  'feedback.reviewed': 'Marked feedback read',
  'announcement.create': 'Published an announcement',
  'announcement.update': 'Changed an announcement',
  'push.send': 'Sent a notification',
  'announcement.delete': 'Deleted an announcement',
};

const Team: React.FC = () => {
  const canEdit = useCanEdit();
  const staff = useAdminData<{ total: number; rows: UserRow[] }>('/api/admin/users?role=staff&sort=name');
  const [page, setPage] = useState(0);
  const audit = useAdminData<{ items: AuditItem[] }>(`/api/admin/audit?page=${page}`);
  const action = useAdminAction();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('viewer');

  /** Find the person by exact email, then give them the role. */
  const addStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    await action.run(async () => {
      const found = await api<{ rows: UserRow[] }>(`/api/admin/users?q=${encodeURIComponent(email.trim())}`);
      const user = found.rows.find((r) => r.email.toLowerCase() === email.trim().toLowerCase());
      if (!user) throw new Error('No CEEPA account uses that email. They need to sign up first.');
      await api(`/api/admin/users/${user.id}/role`, { body: { role } });
    }, () => {
      setEmail('');
      staff.reload();
      audit.reload();
    });
  };

  return (
    <>
      <PageTitle title="Team & audit log" sub="Who can open this dashboard, and a record of every change made here." />
      <div className="grid lg:grid-cols-[2fr_3fr] gap-6 items-start">
        <div className="space-y-6">
          <Panel title="Staff">
            {staff.error && <ErrorNote error={staff.error} />}
            {staff.loading && !staff.data ? (
              <Loading />
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {staff.data?.rows.map((u) => (
                  <li key={u.id} className="py-2.5 flex items-center justify-between gap-3">
                    <Link to={`/admin/users/${u.id}`} className="min-w-0">
                      <span className="block font-semibold text-sm text-slate-900 dark:text-slate-50 truncate">{u.first_name || u.email}</span>
                      <span className="block text-xs text-slate-500 truncate">{u.email}</span>
                    </Link>
                    <Badge tone={u.role === 'admin' ? 'navy' : 'default'}>{u.role}</Badge>
                  </li>
                ))}
              </ul>
            )}
            <p className="text-xs text-slate-500 mt-3">
              <strong>Admin:</strong> can change everything. <strong>Viewer:</strong> can look but not change anything. To remove someone, open
              their profile and set the role to User.
            </p>
          </Panel>

          {canEdit && (
            <Panel title="Add a staff member">
              <form onSubmit={addStaff} className="space-y-3">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Their CEEPA account email"
                  required
                  className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-base sm:text-sm"
                />
                <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm">
                  <option value="viewer">Viewer (read-only)</option>
                  <option value="admin">Admin</option>
                </select>
                {action.error && <ErrorNote error={action.error} />}
                <Btn type="submit" tone="primary" disabled={action.busy} className="w-full h-10">
                  <UserPlus className="w-4 h-4" /> Add
                </Btn>
              </form>
            </Panel>
          )}
        </div>

        <Panel title="Audit log">
          {audit.error && <ErrorNote error={audit.error} />}
          {audit.loading && !audit.data ? (
            <Loading />
          ) : !audit.data?.items.length ? (
            <p className="text-sm text-slate-400">No admin actions yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {audit.data.items.map((a) => (
                <li key={a.id} className="py-2.5 text-sm">
                  <p className="text-slate-900 dark:text-slate-50">
                    <strong>{a.actor_email ?? 'Someone'}</strong> · {ACTION_LABEL[a.action] ?? a.action}
                    {a.action === 'user.role' && typeof a.details.role === 'string' ? ` to ${a.details.role}` : ''}
                    {a.action === 'user.pro_grant' && typeof a.details.days === 'number' ? ` (+${a.details.days} days)` : ''}
                  </p>
                  <p className="text-xs text-slate-500">
                    {dateTime(a.created_at)}
                    {a.target && a.action.startsWith('user.') ? (
                      <>
                        {' · '}
                        <Link to={`/admin/users/${a.target}`} className="hover:text-blue-600">view user</Link>
                      </>
                    ) : null}
                  </p>
                </li>
              ))}
            </ul>
          )}
          <div className="flex items-center justify-between mt-4">
            <Btn disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
              <ChevronLeft className="w-4 h-4" /> Newer
            </Btn>
            <Btn disabled={(audit.data?.items.length ?? 0) < 50} onClick={() => setPage((p) => p + 1)}>
              Older <ChevronRight className="w-4 h-4" />
            </Btn>
          </div>
        </Panel>
      </div>
    </>
  );
};

export default Team;
