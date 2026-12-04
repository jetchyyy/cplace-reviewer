import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { proDaysLeft } from '../../lib/referral';
import { useAdminData } from './useAdmin';
import { Badge, Btn, ErrorNote, Loading, PageTitle, STATUS_LABEL, ago, date, examLabel, fmt, pct } from './ui';

export interface UserRow {
  id: string;
  email: string;
  provider: string;
  first_name: string | null;
  status: string | null;
  year_level: number | null;
  target_exam: string | null;
  daily_questions: number | null;
  role: 'user' | 'viewer' | 'admin';
  suspended: boolean;
  pro_until?: string | null;
  created_at: string;
  last_active_at: string | null;
  streak: number;
  answered: number;
  correct: number;
  xp: number;
}

const select = 'h-10 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm';

const UsersPage: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get('q') ?? '');
  const page = Number(params.get('page') ?? 0);

  // Debounce the search box into the URL.
  useEffect(() => {
    const t = setTimeout(() => {
      if ((params.get('q') ?? '') === search) return;
      const p = new URLSearchParams(params);
      if (search) p.set('q', search);
      else p.delete('q');
      p.delete('page');
      setParams(p, { replace: true });
    }, 350);
    return () => clearTimeout(t);
  }, [search, params, setParams]);

  const set = (key: string, value: string) => {
    const p = new URLSearchParams(params);
    if (value) p.set(key, value);
    else p.delete(key);
    if (key !== 'page') p.delete('page');
    setParams(p, { replace: true });
  };

  const query = new URLSearchParams(params);
  const { data, error, loading } = useAdminData<{ total: number; rows: UserRow[] }>(`/api/admin/users?${query.toString()}`);
  const pages = data ? Math.max(1, Math.ceil(data.total / 25)) : 1;

  return (
    <>
      <PageTitle title="Users" sub={data ? `${fmt(data.total)} ${data.total === 1 ? 'person' : 'people'}` : undefined} />

      <div className="flex flex-wrap gap-2 mb-4">
        <label className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email"
            aria-label="Search users"
            className="w-full h-10 pl-9 pr-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-base sm:text-sm"
          />
        </label>
        <select className={select} value={params.get('status') ?? ''} onChange={(e) => set('status', e.target.value)} aria-label="Reviewer type">
          <option value="">Everyone</option>
          {Object.entries(STATUS_LABEL).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
        <select className={select} value={params.get('role') ?? ''} onChange={(e) => set('role', e.target.value)} aria-label="Role">
          <option value="">All roles</option>
          <option value="user">Users</option>
          <option value="staff">Staff (admin & viewer)</option>
        </select>
        <select className={select} value={params.get('sort') ?? 'joined'} onChange={(e) => set('sort', e.target.value)} aria-label="Sort by">
          <option value="joined">Newest</option>
          <option value="active">Recently active</option>
          <option value="answered">Most questions</option>
          <option value="xp">Most XP</option>
          <option value="name">Name</option>
        </select>
      </div>

      {error && <ErrorNote error={error} />}
      {loading && !data ? (
        <Loading />
      ) : data && data.rows.length === 0 ? (
        <p className="py-16 text-center text-slate-500">No users match.</p>
      ) : data ? (
        <>
          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  <th className="font-medium px-4 py-3">User</th>
                  <th className="font-medium px-4 py-3">Reviewer</th>
                  <th className="font-medium px-4 py-3 text-right">Answered</th>
                  <th className="font-medium px-4 py-3 text-right">Accuracy</th>
                  <th className="font-medium px-4 py-3 text-right">Streak</th>
                  <th className="font-medium px-4 py-3 text-right">XP</th>
                  <th className="font-medium px-4 py-3">Joined</th>
                  <th className="font-medium px-4 py-3">Last active</th>
                </tr>
              </thead>
              <tbody>
                {data.rows.map((u) => (
                  <tr key={u.id} className="border-b last:border-0 border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="px-4 py-3">
                      <Link to={`/admin/users/${u.id}`} className="block">
                        <span className="font-semibold text-slate-900 dark:text-slate-50 hover:text-blue-600">{u.first_name || '(no name)'}</span>
                        <span className="block text-xs text-slate-500">{u.email}</span>
                      </Link>
                      <span className="flex gap-1 mt-1">
                        {proDaysLeft(u.pro_until) > 0 && <Badge tone="orange">Pro</Badge>}
                        {u.provider === 'google' && <Badge>Google</Badge>}
                        {u.role !== 'user' && <Badge tone="navy">{u.role}</Badge>}
                        {u.suspended && <Badge tone="red">Suspended</Badge>}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {STATUS_LABEL[u.status ?? 'unanswered']}
                      <span className="block text-xs text-slate-500">
                        {u.status === 'student' ? (u.year_level ? `Year ${u.year_level}` : '') : examLabel(u.target_exam)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">{fmt(u.answered)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{pct(u.correct, u.answered)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{fmt(u.streak)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{fmt(u.xp)}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">{date(u.created_at)}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">{ago(u.last_active_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Phone cards */}
          <ul className="md:hidden space-y-2">
            {data.rows.map((u) => (
              <li key={u.id}>
                <Link to={`/admin/users/${u.id}`} className="block rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 dark:text-slate-50 truncate">{u.first_name || '(no name)'}</p>
                      <p className="text-xs text-slate-500 truncate">{u.email}</p>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      {proDaysLeft(u.pro_until) > 0 && <Badge tone="orange">Pro</Badge>}
                      {u.role !== 'user' && <Badge tone="navy">{u.role}</Badge>}
                      {u.suspended && <Badge tone="red">Suspended</Badge>}
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    {STATUS_LABEL[u.status ?? 'unanswered']} · {fmt(u.answered)} answered · {pct(u.correct, u.answered)} · active {ago(u.last_active_at).toLowerCase()}
                  </p>
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between mt-4">
            <Btn disabled={page <= 0} onClick={() => set('page', String(page - 1))}>
              <ChevronLeft className="w-4 h-4" /> Previous
            </Btn>
            <span className="text-sm text-slate-500">
              Page {page + 1} of {pages}
            </span>
            <Btn disabled={page + 1 >= pages} onClick={() => set('page', String(page + 1))}>
              Next <ChevronRight className="w-4 h-4" />
            </Btn>
          </div>
        </>
      ) : null}
    </>
  );
};

export default UsersPage;
