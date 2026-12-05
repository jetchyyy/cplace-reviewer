import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookCheck,
  Briefcase,
  Calculator,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  Check,
  Eye,
  EyeOff,
  Flame,
  Gift,
  GraduationCap,
  HelpCircle,
  Leaf,
  Percent,
  Receipt,
  Rocket,
  RotateCcw,
  Scale,
  Sparkles,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { AuthShell } from '../components/auth/AuthShell';
import { EMAIL_RE, inputClass } from '../components/auth/styles';
import { Button } from '../components/common/Button';
import { Ody } from '../components/common/Ody';
import { Laurel } from '../components/common/Greek';
import { friendlyAuthError, useSession } from '../lib/auth';
import { api } from '../lib/api';
import { PENDING_PROFILE_KEY, toApiProfile } from '../lib/sync';
import { GoogleSignIn } from '../components/auth/GoogleButton';
import { TermsConsent } from '../components/auth/TermsConsent';
import { nextMonths, nextSittings, type Profile, type ReviewerStatus } from '../lib/profile';
import { TRACKS, subjectsOf, trackOf, type TrackId } from '../lib/tracks';
import { cn } from '../lib/utils';
import { REF_CODE_RE, clearRefCode, normalizeRefCode, readRefCode, saveRefCode } from '../lib/referral';
import type { SubjectCode } from '../types';

const EXPO = [0.16, 1, 0.3, 1] as const;

type Option<T> = { value: T; label: string; hint?: string; icon?: LucideIcon };

const TRACK_ICONS: Record<TrackId, LucideIcon> = { cpa: Scale, ctt: Percent, ctb: Receipt, cb: BookCheck, cat: Calculator };
const TRACK_OPTIONS: Option<TrackId>[] = TRACKS.map((t) => ({
  value: t.id,
  label: t.id === 'cpa' ? 'CPA Licensure Exam (CPALE)' : `${t.name} (${t.short})`,
  hint: t.issuer,
  icon: TRACK_ICONS[t.id],
}));

const STATUS: Option<ReviewerStatus>[] = [
  { value: 'student', label: 'BSA student', hint: 'Still in college', icon: GraduationCap },
  { value: 'first-taker', label: 'First-time taker', hint: 'Graduated, reviewing now', icon: Rocket },
  { value: 'retaker', label: 'Retaker', hint: 'Going for it again', icon: RotateCcw },
  { value: 'working', label: 'Working while reviewing', hint: 'Studying around a job', icon: Briefcase },
];

const YEARS: Option<number>[] = [1, 2, 3, 4, 5].map((y) => ({
  value: y,
  label: ['1st', '2nd', '3rd', '4th', '5th'][y - 1] + ' year',
}));

const GOALS: Option<number>[] = [
  { value: 10, label: 'Casual', hint: '10 questions a day', icon: Leaf },
  { value: 20, label: 'Regular', hint: '20 questions a day', icon: Zap },
  { value: 30, label: 'Serious', hint: '30 questions a day', icon: Flame },
  { value: 50, label: 'Intense', hint: '50 questions a day', icon: Sparkles },
];

type StepId = 'track' | 'status' | 'year' | 'exam' | 'subjects' | 'goal' | 'account' | 'agree' | 'done';

interface Answers {
  track?: TrackId;
  status?: ReviewerStatus;
  yearLevel?: number;
  targetExam?: string;
  focusSubjects: SubjectCode[];
  dailyQuestions?: number;
}

/**
 * Guided onboarding. `signup` (default): the questions, then create an account.
 * `complete`: for someone already signed in who hasn't answered them yet (a new
 * Google account), the same questions, then agree to the Terms.
 */
export const Signup: React.FC<{ mode?: 'signup' | 'complete' }> = ({ mode = 'signup' }) => {
  const navigate = useNavigate();
  const { status, refresh, session } = useSession();
  const completing = mode === 'complete';
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  /** True once sign-up succeeds, so the "signed in" redirect doesn't skip the done screen. */
  const [created, setCreated] = useState(false);
  /** Email confirmation is on in Supabase: the account exists but needs the email link. */
  const [needsConfirm, setNeedsConfirm] = useState(false);

  const [answers, setAnswers] = useState<Answers>({ focusSubjects: [] });
  const [stepIndex, setStepIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Invite code from the link (?ref= or /r/CODE, which saves it), editable on the account step.
  const [params] = useSearchParams();
  const [refCode, setRefCode] = useState(() => {
    const fromUrl = params.get('ref');
    if (fromUrl && REF_CODE_RE.test(fromUrl)) saveRefCode(fromUrl);
    return readRefCode() ?? '';
  });
  const [showRefField, setShowRefField] = useState(false);
  const [inviter, setInviter] = useState<string | null>(null);
  const [lookup, setLookup] = useState<'checking' | 'missing' | null>(null);
  useEffect(() => {
    setInviter(null);
    if (!REF_CODE_RE.test(refCode)) return setLookup(null);
    setLookup('checking');
    const t = window.setTimeout(() => {
      api<{ name: string | null }>(`/api/referrals/inviter?code=${encodeURIComponent(refCode)}`)
        .then((r) => { setInviter(r.name); setLookup(r.name ? null : 'missing'); })
        .catch(() => setLookup(null));
    }, 400);
    return () => window.clearTimeout(t);
  }, [refCode]);

  const track = trackOf(answers.track);
  // The track question only appears once a certification is live. Students get the year
  // question; everyone else gets the exam date question. One-subject tracks skip subjects.
  const steps: StepId[] = useMemo(
    () => [
      ...(TRACKS.length > 1 ? (['track'] as StepId[]) : []),
      'status',
      answers.status === 'student' ? 'year' : 'exam',
      ...(track.subjects.length > 1 ? (['subjects'] as StepId[]) : []),
      'goal',
      completing ? 'agree' : 'account',
      'done',
    ],
    [answers.status, completing, track],
  );
  const step = steps[stepIndex];
  const questionCount = steps.length - 1; // "done" is not a question

  // CPALE: the next May/October sittings; certifications run batches through the year.
  const sittings = useMemo(() => (track.id === 'cpa' ? nextSittings() : nextMonths()), [track]);
  const EXAMS: Option<string>[] = [
    ...sittings.map((s, i) => ({ value: s.value, label: s.label, icon: i === 0 ? CalendarCheck : CalendarDays })),
    { value: 'later', label: 'Later than that', icon: CalendarClock },
    { value: 'unsure', label: 'Not sure yet', icon: HelpCircle },
  ];

  if (completing) {
    if (status === 'signed-out') return <Navigate to="/login" replace />;
    if (status === 'ready' && session && !session.needsOnboarding && !created) return <Navigate to="/" replace />;
  } else if ((status === 'ready' || status === 'syncing') && !created && !busy) {
    return <Navigate to="/" replace />;
  }
  const firstName = completing ? (session?.name ?? '') : name.trim();

  const go = (delta: number) => {
    setDir(delta);
    setError(null);
    setStepIndex((i) => Math.max(0, Math.min(steps.length - 1, i + delta)));
  };

  /** Single-choice: record, show the tick briefly, then move on. */
  const choose = <K extends keyof Answers>(key: K, value: Answers[K]) => {
    setAnswers((a) => ({ ...a, [key]: value }));
    window.setTimeout(() => go(1), 260);
  };

  /** Changing the track clears subjects and the exam date picked for the old one. */
  const chooseTrack = (value: TrackId) => {
    setAnswers((a) => (a.track === value ? a : { ...a, track: value, focusSubjects: [], targetExam: undefined }));
    window.setTimeout(() => go(1), 260);
  };

  const toggleSubject = (code: SubjectCode) =>
    setAnswers((a) => ({
      ...a,
      focusSubjects: a.focusSubjects.includes(code) ? a.focusSubjects.filter((c) => c !== code) : [...a.focusSubjects, code],
    }));

  const buildProfile = (): Profile => ({
    track: track.id,
    status: answers.status ?? 'first-taker',
    yearLevel: answers.status === 'student' ? answers.yearLevel : undefined,
    targetExam: answers.status === 'student' ? undefined : answers.targetExam,
    focusSubjects: answers.focusSubjects,
    dailyQuestions: answers.dailyQuestions ?? 30,
  });

  const createAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    const addr = email.trim();
    if (!name.trim()) return setError('What should we call you?');
    if (!EMAIL_RE.test(addr)) return setError('Enter a valid email address.');
    if (password.length < 8) return setError('Use at least 8 characters for your password.');
    if (!agreed) return setError('Please tick the box to agree to the Terms and Privacy Policy.');
    const code = refCode.trim();
    if (code && !REF_CODE_RE.test(code)) return setError('That referral code doesn’t look right. Check it or leave it blank.');

    setBusy(true);
    try {
      const { session } = await api<{ session: boolean }>('/api/auth/signup', {
        body: { email: addr, password, profile: toApiProfile(buildProfile(), name.trim()), acceptTerms: true, referralCode: code ? normalizeRefCode(code) : undefined },
      });
      clearRefCode(); // the server linked it at sign-up
      setCreated(true);
      setNeedsConfirm(!session);
      if (session) await refresh();
      go(1);
    } catch (err) {
      setError(friendlyAuthError((err as Error).message));
    } finally {
      setBusy(false);
    }
  };

  /** Google sign-in leaves the page, so keep the answers until it comes back. */
  const keepAnswersForGoogle = () => {
    if (REF_CODE_RE.test(refCode.trim())) saveRefCode(refCode); // claimed after Google brings them back
    try {
      localStorage.setItem(PENDING_PROFILE_KEY, JSON.stringify({ ...buildProfile(), savedAt: Date.now() }));
    } catch {
      /* storage blocked: the account is still created, just without the answers */
    }
  };

  /** Onboarding for an account that already exists: save the answers and the Terms acceptance. */
  const completeProfile = async () => {
    if (!agreed) return setError('Please tick the box to continue.');
    setBusy(true);
    try {
      await api('/api/profile', { method: 'PUT', body: { ...toApiProfile(buildProfile()), acceptTerms: true } });
      setCreated(true);
      await refresh();
      go(1);
    } catch (err) {
      setError(friendlyAuthError((err as Error).message));
    } finally {
      setBusy(false);
    }
  };

  const sittingLabel = (v?: string) => sittings.find((x) => x.value === v)?.label;

  const finish = () => navigate(needsConfirm ? '/login' : '/', { replace: true });

  return (
    <AuthShell panelTitle={completing ? `Welcome, ${firstName || 'future CPA'}. A few taps to set you up.` : 'Your odyssey to CPA starts with a few taps.'} backTo={null}>
      <div className="w-full max-w-md mx-auto flex-1 flex flex-col pt-5 lg:pt-10">
        {/* Progress + back */}
        {step !== 'done' && (
          <div className="flex items-center gap-3 mb-8">
            <button
              type="button"
              onClick={() => (stepIndex === 0 ? navigate('/login') : go(-1))}
              aria-label="Back"
              disabled={completing && stepIndex === 0}
              className="disabled:invisible p-2 -ml-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-90 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex-1 flex gap-1.5" aria-label={`Step ${stepIndex + 1} of ${questionCount}`}>
              {Array.from({ length: questionCount }, (_, i) => (
                <div key={i} className="h-1.5 flex-1 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <motion.div
                    className="h-full bg-blue-500 origin-left"
                    initial={false}
                    animate={{ scaleX: i <= stepIndex ? 1 : 0 }}
                    transition={{ duration: 0.4, ease: EXPO }}
                  />
                </div>
              ))}
            </div>
            <span className="text-xs font-semibold text-slate-400 tabular-nums w-8 text-right">
              {stepIndex + 1}/{questionCount}
            </span>
          </div>
        )}

        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={step}
            custom={dir}
            initial={{ opacity: 0, x: dir * 48 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -48 }}
            transition={{ duration: 0.32, ease: EXPO }}
            className="flex-1 flex flex-col"
          >
            {step === 'track' && (
              <Question title="What are you reviewing for?" sub="You can switch anytime in Settings.">
                <Choices options={TRACK_OPTIONS} selected={answers.track} onPick={chooseTrack} />
              </Question>
            )}

            {step === 'status' && (
              <Question title={track.id === 'cpa' ? 'Where are you in your CPA journey?' : `Where are you in your ${track.short} review?`}>
                <Choices options={STATUS} selected={answers.status} onPick={(v) => choose('status', v)} />
              </Question>
            )}

            {step === 'year' && (
              <Question title="What year are you?">
                <Choices options={YEARS} selected={answers.yearLevel} onPick={(v) => choose('yearLevel', v)} columns />
              </Question>
            )}

            {step === 'exam' && (
              <Question title={`When will you take the ${track.id === 'cpa' ? 'CPALE' : `${track.short} exam`}?`}>
                <Choices options={EXAMS} selected={answers.targetExam} onPick={(v) => choose('targetExam', v)} />
              </Question>
            )}

            {step === 'subjects' && (
              <Question title="Which subjects need the most work?" sub="Tap all that apply.">
                <div className="grid grid-cols-2 gap-3">
                  {subjectsOf(track).map((s, i) => {
                    const on = answers.focusSubjects.includes(s.code as SubjectCode);
                    return (
                      <motion.button
                        key={s.code}
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggleSubject(s.code as SubjectCode)}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: i * 0.04, ease: EXPO }}
                        whileTap={{ scale: 0.96 }}
                        className={cn(
                          'relative text-left rounded-2xl border-2 p-4 min-h-24 transition-colors',
                          on
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900',
                        )}
                      >
                        <span className="block font-display font-extrabold text-xl text-slate-900 dark:text-slate-50">{s.code}</span>
                        <span className="block text-xs text-slate-500 dark:text-slate-400 mt-1 leading-snug">{s.name}</span>
                        <Tick on={on} />
                      </motion.button>
                    );
                  })}
                </div>
                <Button variant="accent" size="lg" fullWidth className="mt-6" onClick={() => go(1)}>
                  {answers.focusSubjects.length ? 'Continue' : 'Skip for now'}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Question>
            )}

            {step === 'goal' && (
              <Question title="Pick a daily goal" sub="You can change it later.">
                <Choices options={GOALS} selected={answers.dailyQuestions} onPick={(v) => choose('dailyQuestions', v)} />
              </Question>
            )}

            {step === 'account' && (
              <Question title="Last step: save your progress">
                {inviter ? (
                  <div className="flex items-center gap-3 rounded-2xl border border-blue-200 dark:border-blue-900/50 bg-blue-50 dark:bg-blue-950/30 px-4 py-3 mb-5">
                    <Gift className="w-5 h-5 shrink-0 text-blue-600 dark:text-blue-400" />
                    <p className="text-sm text-slate-700 dark:text-slate-200">
                      <span className="font-semibold">{inviter}</span> invited you. Answer your first 20 questions and you both get{' '}
                      <span className="font-semibold">7 days of CEEPA Pro</span>, free.
                    </p>
                  </div>
                ) : showRefField || refCode ? (
                  <label className="block mb-5">
                    <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Referral code (optional)</span>
                    <input
                      className={cn(inputClass, 'uppercase tracking-wider')}
                      value={refCode}
                      onChange={(e) => { setRefCode(e.target.value.replace(/[^A-Za-z0-9]/g, '').slice(0, 12)); setError(null); }}
                      autoCapitalize="characters"
                      autoComplete="off"
                      placeholder="e.g. JETCH7K2"
                    />
                    {lookup === 'checking' && <span className="block text-xs text-slate-400 mt-1">Checking code…</span>}
                    {lookup === 'missing' && <span className="block text-xs text-red-600 dark:text-red-400 mt-1">We couldn&rsquo;t find that code. Check it or leave it blank.</span>}
                  </label>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowRefField(true)}
                    className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    <Gift className="w-4 h-4" /> Have a referral code?
                  </button>
                )}
                <TermsConsent checked={agreed} onChange={(v) => { setAgreed(v); setError(null); }} />
                <GoogleSignIn beforeRedirect={keepAnswersForGoogle} disabled={!agreed} />
                <form onSubmit={createAccount} noValidate className="space-y-4">
                  <label className="block">
                    <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">First name</span>
                    <input
                      className={inputClass}
                      value={name}
                      onChange={(e) => { setName(e.target.value); setError(null); }}
                      autoComplete="given-name"
                      autoCapitalize="words"
                      placeholder="Juan"
                    />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Email</span>
                    <input
                      className={inputClass}
                      type="email"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); setError(null); }}
                      autoComplete="email"
                      inputMode="email"
                      placeholder="you@example.com"
                    />
                  </label>
                  <label className="block">
                    <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Password</span>
                    <div className="relative">
                      <input
                        className={`${inputClass} pr-12`}
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => { setPassword(e.target.value); setError(null); }}
                        autoComplete="new-password"
                        placeholder="At least 8 characters"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </label>
                  {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
                  <Button type="submit" variant="accent" size="lg" fullWidth disabled={busy}>
                    {busy ? 'Creating account…' : 'Create account'}
                  </Button>
                </form>
              </Question>
            )}

            {step === 'agree' && (
              <Question title="One last thing" sub="Please read and agree to how CEEPA works and how we handle your data.">
                <TermsConsent checked={agreed} onChange={(v) => { setAgreed(v); setError(null); }} />
                {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400 mb-4">{error}</p>}
                <Button variant="accent" size="lg" fullWidth onClick={completeProfile} disabled={busy || !agreed}>
                  {busy ? 'Saving…' : 'Finish'}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Question>
            )}

            {step === 'done' && (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
                <Laurel size={200} className="text-blue-500">
                  <Ody expression="celebrate" size={110} />
                </Laurel>
                <motion.h1
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.5, ease: EXPO }}
                  className="font-display font-bold text-3xl text-slate-900 dark:text-slate-50 tracking-tight mt-6"
                >
                  {needsConfirm ? <>Check your email, {firstName}</> : completing ? <>You&rsquo;re all set, {firstName}!</> : <>You&rsquo;re in, {firstName}!</>}
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.65, ease: EXPO }}
                  className="text-slate-500 dark:text-slate-400 mt-2"
                >
                  {needsConfirm ? (
                    <>Tap the link we sent to <span className="font-semibold text-slate-700 dark:text-slate-200">{email.trim()}</span> to start reviewing.</>
                  ) : (
                    <>
                      Daily goal: {answers.dailyQuestions ?? 30} questions
                      {answers.focusSubjects.length > 0 && <> · Focus: {answers.focusSubjects.join(', ')}</>}
                    </>
                  )}
                </motion.p>
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.8, ease: EXPO }}
                  className="w-full mt-8"
                >
                  <Button variant="accent" size="lg" fullWidth onClick={finish}>
                    {needsConfirm ? 'Go to log in' : 'Start reviewing'}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </motion.div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Ody's tip, docked in the thumb zone so short steps don't leave a blank screen.
            Phones and tablets only: the desktop panel already shows Ody (one Ody per view). */}
        {step !== 'done' && (
          <div className="mt-auto pt-6 lg:hidden">
            <AnimatePresence mode="wait" initial={false}>
              <OdyTip key={step + tipFor(step, answers, sittingLabel)} text={tipFor(step, answers, sittingLabel)} greet={step === steps[0]} />
            </AnimatePresence>
          </div>
        )}
        <div className="hidden lg:block lg:mt-auto" />

        {step === steps[0] && !completing && (
          <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Have an account?{' '}
            <Link to="/login" className="font-semibold text-blue-600 dark:text-blue-400 hover:underline">
              Log in
            </Link>
          </p>
        )}
      </div>
    </AuthShell>
  );
};

/** One short, useful line per step. The goal step does the maths for the chosen exam. */
function tipFor(step: StepId, a: Answers, sittingLabel: (v?: string) => string | undefined): string {
  switch (step) {
    case 'track':
      return "Hi, I'm Ody! CPA board or a technician certification, I've got reviewers for both.";
    case 'status':
      return a.track && a.track !== 'cpa' ? 'Nice pick. Certifications reward steady practice.' : "Hi, I'm Ody! A few taps and your review is set up.";
    case 'year':
      return 'Starting early pays off. Even 10 questions a day adds up.';
    case 'exam':
      return a.track && a.track !== 'cpa' ? 'Exam batches vary by provider. Your best guess is fine.' : 'The CPALE runs every May and October.';
    case 'subjects':
      return 'Not sure? Skip it. Your mistakes pool will show your weak spots.';
    case 'goal': {
      const perDay = a.dailyQuestions ?? 20;
      const label = sittingLabel(a.targetExam);
      if (label && a.targetExam) {
        const [y, m] = a.targetExam.split('-').map(Number);
        const days = Math.max(0, Math.round((new Date(y, m - 1, 1).getTime() - Date.now()) / 86_400_000));
        return `At ${perDay} a day, that's about ${(days * perDay).toLocaleString('en-PH')} questions before ${label}.`;
      }
      return `At ${perDay} a day, that's ${(perDay * 30).toLocaleString('en-PH')} questions a month.`;
    }
    case 'account':
    case 'agree':
      return 'Almost there! Your streak starts today.';
    default:
      return '';
  }
}

const OdyTip: React.FC<{ text: string; greet?: boolean }> = ({ text, greet }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 8 }}
    transition={{ duration: 0.35, ease: EXPO }}
    className="flex items-end gap-3"
  >
    <Ody expression={greet ? 'happy' : 'thinking'} size={72} className="shrink-0" />
    <p className="relative mb-3 flex-1 rounded-2xl rounded-bl-md bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 px-4 py-3 text-sm font-medium text-slate-700 dark:text-slate-200 leading-snug">
      {text}
    </p>
  </motion.div>
);

const Question: React.FC<{ title: string; sub?: string; children: React.ReactNode }> = ({ title, sub, children }) => (
  <div>
    <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-slate-50 tracking-tight">{title}</h1>
    {sub && <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">{sub}</p>}
    <div className="mt-6">{children}</div>
  </div>
);

const Tick: React.FC<{ on: boolean }> = ({ on }) => (
  <AnimatePresence>
    {on && (
      <motion.span
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0 }}
        transition={{ type: 'spring', stiffness: 500, damping: 25 }}
        className="absolute top-3 right-3 w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center"
      >
        <Check className="w-4 h-4 text-slate-900" strokeWidth={3} />
      </motion.span>
    )}
  </AnimatePresence>
);

/** Big tappable answer cards; the chosen one gets a tick before the flow moves on. */
function Choices<T extends string | number>({
  options,
  selected,
  onPick,
  columns,
}: {
  options: Option<T>[];
  selected?: T;
  onPick: (v: T) => void;
  columns?: boolean;
}) {
  return (
    <div className={cn('grid gap-3', columns && 'grid-cols-2')} role="radiogroup">
      {options.map((o, i) => {
        const on = o.value === selected;
        const Icon = o.icon;
        return (
          <motion.button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onPick(o.value)}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: i * 0.05, ease: EXPO }}
            whileTap={{ scale: 0.97 }}
            className={cn(
              'relative flex items-center gap-4 w-full text-left rounded-2xl border-2 px-4 min-h-16 py-3 transition-colors',
              columns && 'justify-center text-center min-h-20',
              on ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-300 dark:hover:border-blue-800',
            )}
          >
            {Icon && (
              <span className={cn('w-11 h-11 shrink-0 rounded-xl flex items-center justify-center transition-colors', on ? 'bg-blue-500 text-slate-900' : 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400')}>
                <Icon className="w-5 h-5" />
              </span>
            )}
            <span className="min-w-0">
              <span className="block font-semibold text-slate-900 dark:text-slate-50">{o.label}</span>
              {o.hint && <span className="block text-sm text-slate-500 dark:text-slate-400">{o.hint}</span>}
            </span>
            <Tick on={on} />
          </motion.button>
        );
      })}
    </div>
  );
}

export default Signup;
