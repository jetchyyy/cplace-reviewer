import React, { useEffect, useRef, useState } from 'react';
import { MotionConfig, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Trophy, Dices, Layers, ListChecks, Moon, PenLine, Puzzle, Quote, Sun, Timer, Zap } from 'lucide-react';
import { BrandMark } from '../components/common/BrandMark';
import { Ody } from '../components/common/Ody';
import { useTheme } from '../hooks/useTheme';
import { SITE_CERTS, SITE_GAMES, SITE_RESOURCES, SITE_STATS, SITE_SUBJECTS } from '../data/siteStats';
import { api } from '../lib/api';
import { APP_NAME } from '../lib/brand';
import { cn } from '../lib/utils';
import type { Offer, Plan } from '../shared/billing';
import { OfferBanner } from '../components/layout/OfferBanner';
import { CountUp, Reveal, ScrollProgress, WordRise } from '../components/landing/motion';
import { EASE, EASE_EXPO, stagger } from '../components/landing/tokens';
import { TryQuestion } from '../components/landing/TryQuestion';
import { TopicMarquee } from '../components/landing/TopicMarquee';
import { RankClimb } from '../components/landing/RankClimb';
import { PricingSection } from '../components/landing/PricingSection';
import { CompareSection } from '../components/landing/CompareSection';
import { PartnerInquirySection } from '../components/plans/PartnerInquirySection';
import { GreekKey, Laurel, MeanderField } from '../components/common/Greek';

const GAME_ICONS = [Zap, Layers, Puzzle, Timer, PenLine, Dices];

const STATS = [
  { value: SITE_STATS.questions, label: 'Board-style questions' },
  { value: SITE_STATS.flashcards, label: 'Flashcards' },
  { value: SITE_GAMES.length, label: 'Study games' },
  { value: SITE_STATS.subjects, label: 'CPALE subjects' },
];

/** Questions in the six CPALE subjects only (the stats strip also counts certifications). */
const CPA_QS = SITE_SUBJECTS.reduce((n, s) => n + (SITE_STATS.questionsBySubject[s.code] ?? 0), 0);
const MAX_SUBJECT_QS = Math.max(...SITE_SUBJECTS.map((s) => SITE_STATS.questionsBySubject[s.code] ?? 0));
/** Subject cards are dealt in from a slight tilt, like cards off a deck. */
const DEAL_TILT = [-6, 5, -4, 6, -5, 4];

export const Landing: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const reduce = useReducedMotion();

  // Real, approved testimonials only (admin dashboard > Feedback). Hidden until there are some.
  const [testimonials, setTestimonials] = useState<{ quote: string; name: string; role: string }[]>([]);
  useEffect(() => {
    api<{ items: { quote: string; name: string; role: string }[] }>('/api/testimonials')
      .then((r) => setTestimonials(r.items))
      .catch(() => undefined);
  }, []);

  // Plan prices and the live offer banner.
  const [plans, setPlans] = useState<Plan[] | null>(null);
  const [offer, setOffer] = useState<Offer | null>(null);
  useEffect(() => {
    api<{ plans?: Plan[]; offer?: Offer | null }>('/api/plans/public')
      .then((r) => {
        setPlans(Array.isArray(r.plans) ? r.plans.filter((p) => p.active) : []);
        setOffer(r.offer ?? null);
      })
      .catch(() => setPlans([]));
  }, []);

  // Header slides away while scrolling down and returns on the way up.
  const { scrollY } = useScroll();
  const [hideHeader, setHideHeader] = useState(false);
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHideHeader(y > 160 && y > prev);
  });

  // Hero drifts up and dims as it leaves; Ody sinks a little slower (depth).
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroOut } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(heroOut, [0, 1], [0, -80]);
  const heroFade = useTransform(heroOut, [0, 0.9], [1, 0.25]);
  const odyY = useTransform(heroOut, [0, 1], [0, 60]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh w-full overflow-x-clip bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans">
        <ScrollProgress />

        <OfferBanner offer={offer} />

        {/* Top bar */}
        <motion.header
          animate={{ y: hideHeader ? '-100%' : '0%' }}
          transition={{ duration: 0.3, ease: EASE }}
          className="sticky top-0 z-40 pt-[env(safe-area-inset-top)] bg-slate-50/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-100 dark:border-slate-800"
        >
          <div className="max-w-6xl mx-auto h-16 px-4 md:px-6 flex items-center justify-between gap-3">
            <Link to="/welcome" className="flex items-center gap-3 min-w-0">
              <BrandMark height={32} />
              <span className="font-display font-bold text-slate-900 dark:text-slate-50 truncate">{APP_NAME}</span>
            </Link>
            <nav className="flex items-center gap-1 sm:gap-2">
              {[
                ['#try', 'Try it'],
                ['#subjects', 'Subjects'],
                ['#games', 'Games'],
                ['#compare', 'Compare'],
                ['#pricing', 'Pricing'],
                ['#partner', 'For schools'],
                ...(testimonials.length ? [['#feedback', 'Feedback']] : []),
              ].map(([href, label]) => (
                <a
                  key={href}
                  href={href}
                  className="relative hidden md:inline whitespace-nowrap px-2.5 lg:px-3 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 after:absolute after:left-2.5 after:right-2.5 lg:after:left-3 lg:after:right-3 after:bottom-1 after:h-0.5 after:bg-blue-500 after:origin-left after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-200"
                >
                  {label}
                </a>
              ))}
              <button
                onClick={toggleTheme}
                className="p-2.5 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-90 transition-transform"
                aria-label="Toggle theme mode"
              >
                <motion.span key={theme} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} className="block">
                  {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
                </motion.span>
              </button>
              <Link
                to="/login"
                className="inline-flex items-center h-10 px-4 rounded-xl bg-slate-900 text-slate-50 dark:bg-blue-500 dark:text-slate-900 text-sm font-semibold hover:bg-slate-800 dark:hover:bg-blue-400 active:scale-[0.97] transition"
              >
                Log in
              </Link>
            </nav>
          </div>
        </motion.header>

        <main>
          {/* Hero */}
          <section ref={heroRef} className="max-w-6xl mx-auto px-4 md:px-6 pt-8 md:pt-14 pb-10">
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.8, ease: EASE_EXPO }}
              className="relative overflow-hidden bg-navy rounded-3xl px-6 py-10 md:p-14 text-warm-white ring-1 ring-slate-800"
            >
              <MeanderField className="text-white/[0.045]" />
              <motion.div style={reduce ? undefined : { y: heroY, opacity: heroFade }} className="relative grid md:grid-cols-[1fr_auto] gap-10 items-center">
                <div className="max-w-2xl">
                  <h1 className="font-display font-bold text-4xl md:text-6xl tracking-tight leading-[1.05] mb-5">
                    <WordRise text="Review for the CPALE like a game." delay={0.2} />
                  </h1>
                  <motion.p
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.55, ease: EASE_EXPO }}
                    className="text-base md:text-lg text-mist leading-relaxed mb-8 max-w-xl"
                  >
                    Questions, flashcards and games for all six subjects.
                  </motion.p>
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.68, ease: EASE_EXPO }}
                    className="flex flex-wrap gap-3"
                  >
                    <Link
                      to="/signup"
                      className="group inline-flex items-center h-12 px-6 rounded-xl bg-blue-500 hover:bg-blue-400 text-slate-900 font-semibold active:scale-[0.97] transition"
                    >
                      Start free
                      <ArrowRight className="w-4 h-4 ml-2 transition-transform duration-200 group-hover:translate-x-1" />
                    </Link>
                    <a
                      href="#try"
                      className="inline-flex items-center h-12 px-5 rounded-xl text-warm-white font-semibold hover:bg-white/10 active:scale-[0.97] transition"
                    >
                      Try a question
                    </a>
                  </motion.div>
                </div>
                <motion.div
                  style={reduce ? undefined : { y: odyY }}
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.8, delay: 0.4, ease: EASE_EXPO }}
                  className="hidden md:block shrink-0"
                >
                  {/* Gentle idle float; Ody is never tilted (mascot guidelines). */}
                  <motion.div animate={reduce ? undefined : { y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}>
                    <Ody expression="happy" size={190} panel className="inline-flex" />
                  </motion.div>
                </motion.div>
              </motion.div>

              {/* Greek key divider, drawn on load */}
              <GreekKey trigger="mount" delay={0.6} height={16} className="relative mt-10 text-blue-500/70" />

              {/* Counts */}
              <dl className="relative mt-6 grid grid-cols-2 lg:grid-cols-4 gap-px rounded-2xl overflow-hidden bg-white/10">
                {STATS.map((s, i) => (
                  <motion.div
                    key={s.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.8 + i * 0.08, ease: EASE_EXPO }}
                    className="bg-navy px-5 py-5"
                  >
                    <dt className="text-[11px] uppercase tracking-[0.12em] text-slate-300 font-semibold">{s.label}</dt>
                    <dd className="font-display font-bold text-3xl md:text-4xl text-warm-white mt-1 tabular-nums">
                      <CountUp to={s.value} />
                    </dd>
                  </motion.div>
                ))}
              </dl>
            </motion.div>
          </section>

          {/* Topics marquee */}
          <section className="py-10">
            <div className="max-w-6xl mx-auto px-4 md:px-6 mb-6">
              <SectionHead eyebrow="Syllabus" title={<><CountUp to={SITE_STATS.topics} /> topics covered</>} />
            </div>
            <TopicMarquee />
          </section>

          {/* Live question */}
          <section id="try" className="scroll-mt-20 max-w-6xl mx-auto px-4 md:px-6 py-12">
            <div className="grid lg:grid-cols-[2fr_3fr] gap-8 items-center">
              <div>
                <SectionHead eyebrow="Try it now" title="Answer a real board question" tight />
                <Reveal delay={0.1}>
                  <p className="text-slate-500 dark:text-slate-400">A new one every visit. No sign-up.</p>
                </Reveal>
              </div>
              <Reveal from={{ y: 40, scale: 0.96 }} delay={0.1}>
                <TryQuestion />
              </Reveal>
            </div>
          </section>

          {/* Subjects */}
          <section id="subjects" className="scroll-mt-20 max-w-6xl mx-auto px-4 md:px-6 py-12">
            <SectionHead eyebrow="Subjects" title="All 6 board subjects" />
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {SITE_SUBJECTS.map((s, i) => {
                const count = SITE_STATS.questionsBySubject[s.code] ?? 0;
                return (
                  <Reveal key={s.code} as="article" delay={stagger(i, 0.08)} from={{ y: 70, rotate: DEAL_TILT[i], scale: 0.92 }} duration={0.9}>
                    <motion.div
                      whileHover={{ y: -6 }}
                      transition={{ duration: 0.25, ease: EASE }}
                      className="h-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 hover:border-blue-200 dark:hover:border-blue-900 transition-colors"
                    >
                      <div className="flex items-baseline justify-between mb-2">
                        <span className="font-display font-extrabold text-2xl text-blue-600 dark:text-blue-400 tracking-tight">{s.code}</span>
                        <span className="text-sm font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                          <CountUp to={count} /> Qs
                        </span>
                      </div>
                      <h3 className="font-display font-semibold text-slate-900 dark:text-slate-50 leading-snug">{s.name}</h3>
                      {/* Bank size relative to the largest subject */}
                      <div className="mt-5 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          whileInView={{ scaleX: count / MAX_SUBJECT_QS }}
                          viewport={{ once: true }}
                          transition={{ duration: 1.2, delay: 0.3 + stagger(i, 0.08), ease: EASE_EXPO }}
                          className="h-full bg-blue-500 origin-left rounded-full"
                        />
                      </div>
                    </motion.div>
                  </Reveal>
                );
              })}
            </div>
          </section>

          {/* Technician certifications (only once one is live) */}
          {SITE_CERTS.length > 0 && (
            <section id="certifications" className="scroll-mt-20 max-w-6xl mx-auto px-4 md:px-6 py-12">
              <SectionHead eyebrow="Certifications" title="Reviewing for a technician certification?" />
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {SITE_CERTS.map((c, i) => (
                  <Reveal key={c.code} as="article" delay={stagger(i, 0.08)} from={{ y: 40, scale: 0.95 }}>
                    <div className="h-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6">
                      <div className="flex items-baseline justify-between mb-2">
                        <span className="font-display font-extrabold text-2xl text-blue-600 dark:text-blue-400 tracking-tight">{c.code}</span>
                        <span className="text-sm font-semibold text-slate-500 dark:text-slate-400 tabular-nums">{c.questions} Qs</span>
                      </div>
                      <h3 className="font-display font-semibold text-slate-900 dark:text-slate-50 leading-snug">{c.name}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{c.issuer}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </section>
          )}

          {/* Rank climb (signature scroll moment) */}
          <section className="max-w-6xl mx-auto px-4 md:px-6 py-12">
            <div className="relative overflow-hidden rounded-3xl bg-navy text-warm-white px-6 py-10 md:p-14">
              <MeanderField className="text-white/[0.04]" />
              <Reveal className="relative mb-10">
                <p className="text-[11px] uppercase tracking-[0.14em] font-semibold text-blue-400 mb-2">Ranks</p>
                <h2 className="font-display font-bold text-2xl md:text-4xl tracking-tight">Your odyssey to CPA</h2>
              </Reveal>
              <RankClimb />
            </div>
          </section>

          {/* Games */}
          <section id="games" className="scroll-mt-20 max-w-6xl mx-auto px-4 md:px-6 py-12">
            <SectionHead eyebrow="Games" title="Learn by playing" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {SITE_GAMES.map((g, i) => {
                const Icon = GAME_ICONS[i];
                return (
                  <Reveal key={g.name} delay={stagger(i)} from={{ y: 40, scale: 0.95 }}>
                    <Link to="/login" className="block h-full group">
                      <motion.div
                        whileHover={{ y: -5 }}
                        whileTap={{ scale: 0.97 }}
                        transition={{ duration: 0.2, ease: EASE }}
                        className="h-full flex items-center gap-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 group-hover:border-blue-200 dark:group-hover:border-blue-900 transition-colors"
                      >
                        <motion.div
                          initial={{ rotate: 0, scale: 0.6 }}
                          whileInView={{ rotate: [0, -14, 10, 0], scale: 1 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.8, delay: 0.25 + stagger(i), ease: EASE }}
                          className="w-12 h-12 shrink-0 rounded-xl bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center group-hover:bg-blue-500 transition-colors duration-200"
                        >
                          <Icon className="w-6 h-6 text-blue-600 dark:text-blue-400 group-hover:text-slate-900 transition-colors duration-200" />
                        </motion.div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-display font-semibold text-slate-900 dark:text-slate-50">{g.name}</h3>
                          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{g.blurb}</p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0 transition-all duration-200 group-hover:text-blue-500 group-hover:translate-x-1" />
                      </motion.div>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </section>

          {/* How CEEPA compares with other CPALE apps */}
          <section id="compare" className="scroll-mt-20 max-w-6xl mx-auto px-4 md:px-6 py-12">
            <SectionHead eyebrow="Compare" title="CEEPA and other CPALE apps" />
            <CompareSection plans={plans} questions={CPA_QS} flashcards={SITE_STATS.flashcards} games={SITE_GAMES.length} />
          </section>

          {/* Pricing & referral strip */}
          <section id="pricing" className="scroll-mt-20 max-w-6xl mx-auto px-4 md:px-6 py-12">
            <SectionHead eyebrow="Pricing" title="Start free. Go Pro when you're ready." />
            <PricingSection plans={plans} />
          </section>

          {/* Schools & councils */}
          <div className="max-w-6xl mx-auto px-4 md:px-6 py-12">
            <Reveal from={{ y: 28 }}>
              <PartnerInquirySection />
            </Reveal>
          </div>

          {/* Study resources */}
          <section className="max-w-6xl mx-auto px-4 md:px-6 py-12">
            <div className="grid lg:grid-cols-2 gap-8 items-start rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 md:p-10">
              <div>
                <SectionHead eyebrow="Study resources" title="All your notes, one place" tight />
                <ul className="space-y-2.5">
                  {SITE_RESOURCES.map((r, i) => (
                    <Reveal as="li" key={r} delay={0.1 + i * 0.07} from={{ x: -24 }} className="flex items-center gap-3 text-slate-700 dark:text-slate-200">
                      <ListChecks className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
                      {r}
                    </Reveal>
                  ))}
                </ul>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  [SITE_STATS.glossary, 'Glossary terms'],
                  [SITE_STATS.lightning, 'True-or-false drills'],
                  [SITE_STATS.flashcards, 'Flashcards'],
                  [SITE_STATS.topics, 'Syllabus topics'],
                ].map(([value, label], i) => (
                  <Reveal key={label} delay={0.15 + i * 0.08} from={{ y: 24, scale: 0.94 }} className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 p-5">
                    <p className="font-display font-bold text-2xl md:text-3xl text-slate-900 dark:text-slate-50 tabular-nums">
                      <CountUp to={value as number} />
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{label}</p>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          {/* Testimonials */}
          {testimonials.length > 0 && (
          <section id="feedback" className="scroll-mt-20 max-w-6xl mx-auto px-4 md:px-6 py-12">
            <SectionHead eyebrow="Feedback" title="From reviewees" />
            <div className="grid md:grid-cols-3 gap-4">
              {testimonials.map((t, i) => (
                <Reveal as="figure" key={i} delay={stagger(i, 0.1)} from={{ y: 50, rotate: i % 2 ? 3 : -3 }} duration={0.9}>
                  <motion.div
                    whileHover={{ y: -4, rotate: i % 2 ? 0.6 : -0.6 }}
                    className="h-full flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6"
                  >
                    <Quote className="w-7 h-7 text-blue-500 mb-3" aria-hidden />
                    <blockquote className="text-lg font-medium text-slate-800 dark:text-slate-100 leading-snug flex-1">{t.quote}</blockquote>
                    <figcaption className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
                      <p className="font-semibold text-sm text-slate-900 dark:text-slate-50">{t.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{t.role}</p>
                    </figcaption>
                  </motion.div>
                </Reveal>
              ))}
            </div>
          </section>
          )}

          {/* Final CTA */}
          <section className="max-w-6xl mx-auto px-4 md:px-6 pt-6 pb-16">
            <Reveal from={{ y: 40, scale: 0.92 }} duration={0.9} className="rounded-3xl bg-blue-500 px-6 py-10 md:p-14 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-4 md:gap-6">
                <Laurel size={88} className="text-navy shrink-0">
                  <Trophy className="w-8 h-8 text-navy" />
                </Laurel>
                <h2 className="font-display font-bold text-3xl md:text-5xl tracking-tight text-slate-900">Ready to pass?</h2>
              </div>
              <Link
                to="/signup"
                className="group inline-flex items-center justify-center h-14 px-7 rounded-xl bg-navy text-warm-white text-lg font-semibold hover:bg-slate-800 active:scale-[0.97] transition shrink-0"
              >
                <BookOpen className="w-5 h-5 mr-2" />
                Start free
                <ArrowRight className="w-5 h-5 ml-2 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </Reveal>
          </section>
        </main>

        <GreekKey height={18} className="text-blue-500" />
        <footer className="bg-navy text-slate-300 pb-[env(safe-area-inset-bottom)]">
          <div className="max-w-6xl mx-auto px-4 md:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-300">
            <p>&copy; {new Date().getFullYear()} {APP_NAME} by ODC. All rights reserved.</p>
            <div className="flex flex-wrap justify-center gap-x-4 gap-y-2">
              <Link to="/sources" className="hover:text-white">Our sources</Link>
              <Link to="/terms" className="hover:text-white">Terms &amp; Conditions</Link>
              <Link to="/privacy" className="hover:text-white">Data Privacy Policy</Link>
            </div>
            <div className="flex items-center gap-2">
              <span>Built by</span>
              <BrandMark height={32} reverse />
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
};

/** Section title: the small label slides in, then the heading rises. */
const SectionHead: React.FC<{ eyebrow: string; title: React.ReactNode; tight?: boolean }> = ({ eyebrow, title, tight }) => (
  <div className={cn(tight ? 'mb-6' : 'mb-8 max-w-2xl')}>
    <Reveal from={{ x: -16 }} duration={0.6}>
      <p className="text-[11px] uppercase tracking-[0.14em] font-semibold text-blue-600 dark:text-blue-400 mb-2">{eyebrow}</p>
    </Reveal>
    <Reveal delay={0.08}>
      <h2 className="font-display font-bold text-3xl md:text-4xl text-slate-900 dark:text-slate-50 tracking-tight">{title}</h2>
    </Reveal>
    <GreekKey units={10} height={12} delay={0.2} className="mt-4 !w-[120px] text-blue-500" />
  </div>
);

export default Landing;
