import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Ban, Crown, Download, KeyRound, Trash2, Undo2 } from 'lucide-react';
import { api } from '../../lib/api';
import { useSession } from '../../lib/auth';
import { proDaysLeft } from '../../lib/referral';
import { extendProUntil, PRO_MAX_DAYS } from '../../shared/billing';
import { rankForXp } from '../../game/xp';
import { BADGES } from '../../game/badges';
import { useAdminAction, useAdminData } from './useAdmin';
import { Dialog } from './Dialog';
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
    pro_until: string | null;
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
  const [proDays, setProDays] = useState('30');
  const [proNote, setProNote] = useState('');
  const [revokeOpen, setRevokeOpen] = useState(false);

  if (loading && !data) return <Loading />;
  if (error) return <ErrorNote error={error} />;
  if (!data) return null;

  const p = data.profile;
  const self = id === session?.userId;
  const daysLeft = proDaysLeft(p?.pro_until);
  const parsedDays = Number(proDays.trim());
  const validDays = Number.isInteger(parsedDays) && parsedDays >= 1 && parsedDays <= PRO_MAX_DAYS;
  const previewUntil = validDays ? extendProUntil(p?.pro_until, parsedDays) : null;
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

  const grantPro = (days: number) => {
    const note = proNote.trim();
    action.run(
      () => api<{ proUntil: string }>(`/api/admin/users/${id}/pro`, { body: { days, ...(note ? { note } : {}) } }),
      () => {
        setProNote('');
        setNotice(`Granted +${days} ${days === 1 ? 'day' : 'days'} of Pro to ${p?.first_name || data.user.email}.`);
        reload();
      },
    );
  };

  const revokePro = () => {
    action.run(
      () => api(`/api/admin/users/${id}/pro`, { body: { revoke: true } }),
      () => {
        setRevokeOpen(false);
        setNotice(`Removed Pro plan from ${p?.first_name || data.user.email}.`);
        reload();
      },
    );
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
            {daysLeft > 0 ? (
              <Badge tone="orange">
                Pro · {daysLeft} {daysLeft === 1 ? 'day' : 'days'} left
              </Badge>
            ) : (
              <Badge>Free</Badge>
            )}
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

      <Panel
        title="Pro plan"
        className="mb-6"
        right={
          daysLeft > 0 ? (
            <Badge tone="orange">
              Pro · {daysLeft} {daysLeft === 1 ? 'day' : 'days'} left
            </Badge>
          ) : (
            <Badge>Free</Badge>
          )
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {daysLeft > 0 ? (
            <>
              Pro is active until <strong>{date(p?.pro_until)}</strong> ({daysLeft} {daysLeft === 1 ? 'day' : 'days'} remaining).
            </>
          ) : p?.pro_until ? (
            <>
              Currently on Free plan (previous Pro expired on <strong>{date(p.pro_until)}</strong>).
            </>
          ) : (
            'Currently on Free plan.'
          )}
        </p>

        {canEdit && (
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">Quick grant:</span>
              {[
                { label: '+30 days (Monthly)', days: 30 },
                { label: '+180 days (Season Pass)', days: 180 },
                { label: '+365 days (1 Year)', days: 365 },
              ].map((preset) => (
                <Btn key={preset.days} disabled={action.busy} onClick={() => grantPro(preset.days)}>
                  <Crown className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /> {preset.label}
                </Btn>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (validDays) grantPro(parsedDays);
              }}
              className="flex flex-wrap items-center gap-2"
            >
              <input
                type="number"
                min={1}
                max={PRO_MAX_DAYS}
                step={1}
                value={proDays}
                onChange={(e) => setProDays(e.target.value)}
                aria-label="Days of Pro to grant"
                placeholder="Days"
                className="w-28 h-9 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-base sm:text-sm tabular-nums"
              />
              <input
                type="text"
                maxLength={300}
                value={proNote}
                onChange={(e) => setProNote(e.target.value)}
                aria-label="Optional note for audit log"
                placeholder="Optional note (e.g. Comp, Beta tester, Support)"
                className="flex-1 min-w-[200px] h-9 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-base sm:text-sm"
              />
              <Btn type="submit" tone="primary" disabled={action.busy || !validDays}>
                <Crown className="w-4 h-4" /> {daysLeft > 0 ? 'Extend Pro' : 'Give Pro'}
              </Btn>
              {daysLeft > 0 && (
                <Btn tone="danger" disabled={action.busy} onClick={() => setRevokeOpen(true)}>
                  Revoke Pro
                </Btn>
              )}
            </form>

            {previewUntil && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {daysLeft > 0
                  ? `Adds ${parsedDays} ${parsedDays === 1 ? 'day' : 'days'} to their current expiry → new expiry ${date(previewUntil)}.`
                  : `Starts today → Pro active until ${date(previewUntil)}.`}
              </p>
            )}
          </div>
        )}
      </Panel>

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

      <Dialog open={revokeOpen} title="Revoke Pro plan?" onClose={() => setRevokeOpen(false)} busy={action.busy}>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          This will immediately return <strong>{p?.first_name || data.user.email}</strong> to the Free plan (currently active until{' '}
          <strong>{date(p?.pro_until)}</strong>).
        </p>
        <div className="flex justify-end gap-2 mt-5">
          <Btn disabled={action.busy} onClick={() => setRevokeOpen(false)}>
            Cancel
          </Btn>
          <Btn tone="danger" disabled={action.busy} onClick={revokePro}>
            Revoke Pro
          </Btn>
        </div>
      </Dialog>
    </>
  );
};

export default UserDetail;
