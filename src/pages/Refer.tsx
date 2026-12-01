import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Crown, Gift, Link2, Share2, Sparkles, Trophy, UserPlus, Users } from 'lucide-react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Button } from '../components/common/Button';
import { inputClass } from '../components/auth/styles';
import { api } from '../lib/api';
import { InlineLoader } from '../components/common/Loader';
import { REF_CODE_RE, inviteLink, normalizeRefCode, proDaysLeft } from '../lib/referral';
import { cn } from '../lib/utils';
import type { ReferralStatus, ReferralsResponse } from '../shared/sync-keys';

const STATUS_LABEL: Record<ReferralStatus, { text: string; cls: string }> = {
  pending: { text: 'Joined, still warming up', cls: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300' },
  qualified: { text: 'Reward earned', cls: 'bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-400' },
  capped: { text: 'Monthly limit reached', cls: 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400' },
  rejected: { text: 'Not counted', cls: 'bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400' },
};

const dateFmt = new Intl.DateTimeFormat('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });

/** Refer & earn: share your code, track friends, see the Pro days you've earned. */
const Refer: React.FC = () => {
  const [data, setData] = useState<ReferralsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<'link' | 'code' | null>(null);

  const load = useCallback(() => {
    api<ReferralsResponse>('/api/referrals')
      .then(setData)
      .catch((e: Error) => setError(e.message));
  }, []);
  useEffect(load, [load]);

  if (error) {
    return (
      <PageWrapper>
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      </PageWrapper>
    );
  }
  if (!data) return <InlineLoader label="Loading your invites" />;

  const link = inviteLink(data.code);
  const s = data.settings;
  const daysLeft = proDaysLeft(data.proUntil);
  const shareText = `I'm reviewing for the CPALE on CEEPA. Sign up with my link and we both get ${s.refereeDays} days of CEEPA Pro free: ${link}`;

  const copy = async (what: 'link' | 'code') => {
    try {
      await navigator.clipboard.writeText(what === 'link' ? link : data.code);
      setCopied(what);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      /* clipboard blocked: the text is visible to copy by hand */
    }
  };
  const share = async () => {
    if (navigator.share) {
      await navigator.share({ title: 'Review for the CPALE with me on CEEPA', text: shareText, url: link }).catch(() => undefined);
    } else {
      void copy('link');
    }
  };

  const milestones = [...s.milestones].sort((a, b) => a.at - b.at);
  const next = milestones.find((m) => m.at > data.qualified);
  const lastAt = milestones.length ? milestones[milestones.length - 1].at : 1;

  return (
    <PageWrapper>
      <div className="max-w-4xl w-full mx-auto space-y-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Gift className="w-7 h-7 text-blue-600 dark:text-blue-400" />
            <h1 className="font-display font-extrabold text-2xl text-slate-800 dark:text-slate-100">Refer &amp; earn Pro</h1>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Review with your barkada. Every friend who joins and answers {s.minQuestions} questions gets you{' '}
            <span className="font-semibold text-slate-700 dark:text-slate-200">{s.referrerDays} days of Pro</span>, and them{' '}
            <span className="font-semibold text-slate-700 dark:text-slate-200">{s.refereeDays} days</span> too.
          </p>
        </div>

        {/* Share card */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-slate-900 dark:bg-slate-900 text-white p-6 md:p-8 border border-slate-800"
        >
          <p className="text-xs uppercase tracking-[0.14em] font-semibold text-blue-400 mb-3">Your invite code</p>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-display font-extrabold text-4xl md:text-5xl tracking-wider tabular-nums">{data.code}</span>
            <button
              type="button"
              onClick={() => copy('code')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-semibold transition"
            >
              {copied === 'code' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied === 'code' ? 'Copied' : 'Copy'}
            </button>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <div className="flex-1 min-w-0 flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-3 h-11">
              <Link2 className="w-4 h-4 shrink-0 text-slate-400" />
              <span className="truncate text-sm text-slate-200">{link}</span>
            </div>
            <Button variant="secondary" onClick={() => copy('link')} className="shrink-0">
              {copied === 'link' ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
              {copied === 'link' ? 'Link copied' : 'Copy link'}
            </Button>
            <Button variant="accent" onClick={share} className="shrink-0">
              <Share2 className="w-4 h-4 mr-2" /> Share
            </Button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 font-semibold transition"
            >
              Facebook
            </a>
            <a
              href={`fb-messenger://share?link=${encodeURIComponent(link)}`}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 font-semibold transition sm:hidden"
            >
              Messenger
            </a>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 font-semibold transition"
            >
              WhatsApp
            </a>
          </div>
        </motion.section>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Stat icon={Users} label="Friends who qualified" value={String(data.qualified)} />
          <Stat icon={Sparkles} label="Pro days earned" value={`${data.daysEarned}`} />
          <Stat
            icon={Crown}
            label="Your Pro"
            value={daysLeft > 0 ? `${daysLeft} day${daysLeft === 1 ? '' : 's'} left` : 'Not active'}
            sub={daysLeft > 0 && data.proUntil ? `Until ${dateFmt.format(new Date(data.proUntil))}` : undefined}
          />
        </div>

        {/* Milestones */}
        {milestones.length > 0 && (
          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-blue-500" /> Bonus milestones
              </h2>
              {next && (
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {next.at - data.qualified} more for +{next.days} days
                </span>
              )}
            </div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mb-5">
              <motion.div
                className="h-full bg-blue-500 origin-left"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: Math.min(1, data.qualified / lastAt) }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
            <ol className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {milestones.map((m) => {
                const done = data.qualified >= m.at;
                return (
                  <li
                    key={m.at}
                    className={cn(
                      'rounded-xl border p-4',
                      done ? 'border-blue-300 bg-blue-50 dark:border-blue-900 dark:bg-blue-950/30' : 'border-slate-200 dark:border-slate-800',
                    )}
                  >
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{m.at} friends</p>
                    <p className="font-display font-bold text-slate-900 dark:text-slate-50 mt-1">+{m.days} days Pro</p>
                    {m.days >= 90 && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">A whole review season</p>}
                    {done && <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mt-2 flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Unlocked</p>}
                  </li>
                );
              })}
            </ol>
          </section>
        )}

        {/* My own invite */}
        {data.myReferral ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            You joined through {data.invitedBy ?? 'a friend'}&rsquo;s invite.{' '}
            {data.myReferral.status === 'pending'
              ? `Answer ${s.minQuestions} questions (and confirm your email) to unlock your ${s.refereeDays} free Pro days.`
              : data.myReferral.status === 'rejected'
                ? ''
                : `Your ${data.myReferral.days} free Pro days were added.`}
          </p>
        ) : (
          data.canClaim && <ClaimCode onClaimed={load} />
        )}

        {/* Friends */}
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6">
          <h2 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50 flex items-center gap-2 mb-4">
            <UserPlus className="w-5 h-5 text-blue-500" /> Your invites
          </h2>
          {data.friends.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No one yet. Send your link to your review group chat. The first friend usually joins within a day.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.friends.map((f, i) => (
                <li key={i} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800 dark:text-slate-100 truncate">{f.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Joined {dateFmt.format(new Date(f.joinedAt))}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {f.days > 0 && <span className="text-xs font-bold text-blue-600 dark:text-blue-400">+{f.days}d</span>}
                    <span className={cn('text-xs font-semibold px-2.5 py-1 rounded-full', STATUS_LABEL[f.status].cls)}>{STATUS_LABEL[f.status].text}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Rules */}
        <section className="text-xs text-slate-500 dark:text-slate-400 space-y-1.5 pb-4">
          <h2 className="font-semibold text-slate-700 dark:text-slate-300 text-sm mb-2">How it works</h2>
          <p>1. Your friend signs up with your link or types your code when creating their account (in their first week).</p>
          <p>2. Once they confirm their email and answer {s.minQuestions} questions, you get {s.referrerDays} days of Pro and they get {s.refereeDays}.</p>
          <p>3. Pro days stack. Up to {s.monthlyCap} rewarded invites per month. Bonus days unlock at {milestones.map((m) => m.at).join(', ')} friends.</p>
          <p>Fake or duplicate accounts don&rsquo;t count, and rewards from them may be removed.</p>
        </section>
      </div>
    </PageWrapper>
  );
};

const Stat: React.FC<{ icon: React.ElementType; label: string; value: string; sub?: string }> = ({ icon: Icon, label, value, sub }) => (
  <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 flex items-center gap-4">
    <span className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center shrink-0">
      <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
    </span>
    <div className="min-w-0">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
      <p className="font-display font-extrabold text-xl text-slate-900 dark:text-slate-50 truncate">{value}</p>
      {sub && <p className="text-xs text-slate-500 dark:text-slate-400">{sub}</p>}
    </div>
  </div>
);

/** For new accounts that skipped the code at sign-up. */
const ClaimCode: React.FC<{ onClaimed: () => void }> = ({ onClaimed }) => {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!REF_CODE_RE.test(code)) return setError('Enter the 4 to 12 letter code your friend sent.');
    setBusy(true);
    try {
      await api('/api/referrals/claim', { body: { code: normalizeRefCode(code) } });
      onClaimed();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-5">
      <p className="font-semibold text-slate-800 dark:text-slate-100 mb-1">Got a code from a friend?</p>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">New accounts can add one in their first week to unlock free Pro days.</p>
      <div className="flex gap-2">
        <input
          className={cn(inputClass, 'uppercase tracking-wider')}
          value={code}
          onChange={(e) => { setCode(e.target.value.replace(/[^A-Za-z0-9]/g, '').slice(0, 12)); setError(null); }}
          placeholder="FRIEND7K2"
          autoCapitalize="characters"
          autoComplete="off"
          aria-label="Referral code"
        />
        <Button type="submit" variant="accent" disabled={busy} className="shrink-0">
          {busy ? 'Adding…' : 'Add code'}
        </Button>
      </div>
      {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400 mt-2">{error}</p>}
    </form>
  );
};

export default Refer;
