import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Ban, Download, KeyRound, Trash2, Undo2 } from 'lucide-react';
import { api } from '../../lib/api';
import { useSession } from '../../lib/auth';
import { rankForXp } from '../../game/xp';
import { BADGES } from '../../game/badges';
import { useAdminAction, useAdminData } from './useAdmin';
import { Badge, Bars, Btn, ErrorNote, Loading, PageTitle, Panel, Stat, STATUS_LABEL, ago, date, dateTime, examLabel, fmt, pct, useCanEdit } from './ui';

interface Detail {
  user: { id: string; email: string; provider: string; createdAt: string; lastSignInAt: string | null; emailConfirmedAt: string | null };
  profile: {
    first_name: string;
    status: string | null;
    year_level: number | null;
    target_exam: string | null;
    focus_subjects: string[];
    daily_questions: number;
    role: 'user' | 'viewer' | 'admin';
    suspended: boolean;
    last_active_at: string | null;
    terms_accepted_at: string | null;
  } | null;
  stats: { streak?: number; totalQuestionsAttempted?: number; totalCorrectQuestions?: number; totalStudyTime?: number; lastActiveDate?: string } | null;
  game: { xp?: number; badges?: string[]; subjectStats?: Record<string, { answered: number; correct: number }> } | null;
  mistakes: number | null;
  activity: { date: string; minutes: number; questionsSolved: number }[] | null;
  reports: number;
  feedback: number;
}

const UserDetail: React.FC = () => {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { session } = useSession();
  const canEdit = useCanEdit();
  const { data, error, loading, reload } = useAdminData<Detail>(`/api/admin/users/${id}`);
  const action = useAdminAction();
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState('');

  if (loading && !data) return <Loading />;
  if (error) return <ErrorNote error={error} />;
  if (!data) return null;

  const p = data.profile;
  const self = id === session?.userId;
  const answered = data.stats?.totalQuestionsAttempted ?? 0;
  const correct = data.stats?.totalCorrectQuestions ?? 0;
  const xp = data.game?.xp ?? 0;
  const badges = (data.game?.badges ?? []).map((b) => BADGES.find((x) => x.id === b)?.name ?? b);
  const subjects = Object.entries(data.game?.subjectStats ?? {})
    .filter(([, s]) => s.answered > 0)
    .map(([code, s]) => ({ label: `${code} · ${pct(s.correct, s.answered)} correct`, value: s.answered }));
  const last30 = (data.activity ?? []).filter((a) => Date.parse(a.date) >= Date.now() - 30 * 86_400_000);

  const done = (msg: string) => () => {
    setNotice(msg);
    reload();
  };

  return (
    <>
      <Link to="/admin/users" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white mb-4">
        <ArrowLeft className="w-4 h-4" /> All users
      </Link>
      <PageTitle
        title={p?.first_name || '(no name)'}
        sub={data.user.email}
        actions={
          <div className="flex flex-wrap gap-1.5">
            <Badge>{data.user.provider === 'google' ? 'Google sign-in' : 'Email sign-in'}</Badge>
            {p && p.role !== 'user' && <Badge tone="navy">{p.role}</Badge>}
            {p?.suspended && <Badge tone="red">Suspended</Badge>}
            {!data.user.emailConfirmedAt && <Badge tone="orange">Email not confirmed</Badge>}
          </div>
        }
      />

      {notice && <p className="mb-4 rounded-xl bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-300 text-sm px-4 py-3">{notice}</p>}
      {action.error && <div className="mb-4"><ErrorNote error={action.error} /></div>}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <Stat label="Questions answered" value={fmt(answered)} hint={`${pct(correct, answered)} correct`} />
        <Stat label="Streak" value={`${fmt(data.stats?.streak)} days`} hint={`${fmt(data.stats?.totalStudyTime)} min studied`} />
        <Stat label="XP" value={fmt(xp)} hint={rankForXp(xp).rank.name} />
        <Stat label="Mistakes pool" value={fmt(data.mistakes)} hint={`${data.reports} reports · ${data.feedback} feedback`} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <Panel title="Account">
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-sm">
            <dt className="text-slate-500">Joined</dt>
            <dd>{dateTime(data.user.createdAt)}</dd>
            <dt className="text-slate-500">Last sign-in</dt>
            <dd>{dateTime(data.user.lastSignInAt)}</dd>
            <dt className="text-slate-500">Last active</dt>
            <dd>{ago(p?.last_active_at)}</dd>
            <dt className="text-slate-500">Agreed to Terms</dt>
            <dd>{p?.terms_accepted_at ? date(p.terms_accepted_at) : 'Not recorded'}</dd>
          </dl>
        </Panel>
        <Panel title="Onboarding answers">
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-sm">
            <dt className="text-slate-500">Reviewer</dt>
            <dd>{STATUS_LABEL[p?.status ?? 'unanswered']}</dd>
            <dt className="text-slate-500">{p?.status === 'student' ? 'Year level' : 'Target exam'}</dt>
            <dd>{p?.status === 'student' ? (p.year_level ? `Year ${p.year_level}` : '–') : examLabel(p?.target_exam)}</dd>
            <dt className="text-slate-500">Focus subjects</dt>
            <dd>{p?.focus_subjects?.length ? p.focus_subjects.join(', ') : '–'}</dd>
            <dt className="text-slate-500">Daily goal</dt>
            <dd>{p ? `${p.daily_questions} questions` : '–'}</dd>
          </dl>
        </Panel>
        <Panel title="Questions by subject (games)">
          <Bars data={subjects} empty="No game answers yet." />
        </Panel>
        <Panel title="Last 30 days">
          {last30.length ? (
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Studied on <strong>{last30.length}</strong> days · <strong>{fmt(last30.reduce((n, a) => n + (a.questionsSolved || 0), 0))}</strong> questions ·{' '}
              <strong>{fmt(last30.reduce((n, a) => n + (a.minutes || 0), 0))}</strong> minutes
            </p>
          ) : (
            <p className="text-sm text-slate-400">No study activity in the last 30 days.</p>
          )}
          <p className="text-sm text-slate-500 mt-4">Badges: {badges.length ? badges.join(', ') : 'none yet'}</p>
        </Panel>
      </div>

      <Panel title="Actions">
        <div className="flex flex-wrap gap-2">
          {canEdit && <a
            href={`/api/admin/users/${id}/export`}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl text-sm font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200"
          >
            <Download className="w-4 h-4" /> Export data
          </a>}
          {canEdit && (
            <>
              <Btn
                disabled={action.busy || data.user.provider === 'google'}
                title={data.user.provider === 'google' ? 'Google accounts sign in with Google, not a password' : undefined}
                onClick={() => action.run(() => api(`/api/admin/users/${id}/reset`, { body: {} }), done(`Password reset email sent to ${data.user.email}.`))}
              >
                <KeyRound className="w-4 h-4" /> Send password reset
              </Btn>
              {!self && (
                <Btn
                  disabled={action.busy}
                  onClick={() =>
                    action.run(
                      () => api(`/api/admin/users/${id}/suspend`, { body: { suspended: !p?.suspended } }),
                      done(p?.suspended ? 'Account unsuspended.' : 'Account suspended. They are signed out and cannot log in.'),
                    )
                  }
                >
                  {p?.suspended ? <Undo2 className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
                  {p?.suspended ? 'Unsuspend' : 'Suspend'}
                </Btn>
              )}
              <label className="inline-flex items-center gap-2 text-sm">
                <span className="text-slate-500">Role</span>
                <select
                  value={p?.role ?? 'user'}
                  disabled={action.busy}
                  onChange={(e) => action.run(() => api(`/api/admin/users/${id}/role`, { body: { role: e.target.value } }), done('Role updated.'))}
                  className="h-9 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                >
                  <option value="user">User</option>
                  <option value="viewer">Viewer (read-only admin)</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
            </>
          )}
        </div>

        {canEdit && !self && (
          <div className="mt-6 rounded-xl border-2 border-red-200 dark:border-red-900/50 p-4">
            <p className="text-sm text-slate-700 dark:text-slate-200">
              <strong>Delete account.</strong> Permanently removes this account and all its progress (for example, a deletion request under the
              Data Privacy Act). Type their email to confirm.
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              <input
                value={confirmDelete}
                onChange={(e) => setConfirmDelete(e.target.value)}
                placeholder={data.user.email}
                aria-label="Type the user's email to confirm"
                className="flex-1 min-w-[220px] h-9 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-base sm:text-sm"
              />
              <Btn
                tone="danger"
                disabled={action.busy || confirmDelete.trim().toLowerCase() !== data.user.email.toLowerCase()}
                onClick={() => action.run(() => api(`/api/admin/users/${id}`, { method: 'DELETE' }), () => navigate('/admin/users', { replace: true }))}
              >
                <Trash2 className="w-4 h-4" /> Delete permanently
              </Btn>
            </div>
          </div>
        )}
      </Panel>
    </>
  );
};

export default UserDetail;
