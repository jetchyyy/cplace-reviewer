import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, type LucideIcon } from 'lucide-react';
import { BrandMark } from '../common/BrandMark';
import { GreekKey, MeanderField } from '../common/Greek';
import { useTheme } from '../../hooks/useTheme';
import { APP_NAME } from '../../lib/brand';
import { useSession } from '../../lib/auth';

export interface LegalSection {
  id: string;
  title: string;
  body: React.ReactNode;
}

interface LegalPageProps {
  eyebrow: string;
  title: string;
  intro: React.ReactNode;
  updated: string;
  cards: { icon: LucideIcon; title: string; text: string }[];
  sections: LegalSection[];
}

/** Odyssey Trust Center layout: navy header, "On this page", summary cards, numbered sections. */
export const LegalPage: React.FC<LegalPageProps> = ({ eyebrow, title, intro, updated, cards, sections }) => {
  useTheme();
  const { status } = useSession();
  const back = status === 'ready' ? { to: '/', label: `Back to ${APP_NAME}` } : { to: '/welcome', label: `Back to ${APP_NAME}` };

  useEffect(() => {
    document.title = `${title} | ${APP_NAME} by ODC`;
    return () => {
      document.title = 'CEEPA by ODC | Philippine CPALE Reviewer';
    };
  }, [title]);

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans">
      {/* Header */}
      <header className="relative overflow-hidden bg-navy text-warm-white pt-[env(safe-area-inset-top)]">
        <MeanderField className="text-white/[0.045]" />
        <div className="relative max-w-6xl mx-auto px-4 md:px-6">
          <div className="flex items-center justify-between h-20">
            <Link to={back.to} className="flex items-center gap-3">
              <BrandMark height={36} reverse />
              <span className="font-display font-bold">{APP_NAME}</span>
            </Link>
            <Link to={back.to} className="inline-flex items-center gap-2 text-sm font-semibold text-mist hover:text-white">
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">{back.label}</span>
              <span className="sm:hidden">Back</span>
            </Link>
          </div>
          <div className="pt-10 pb-14 md:pt-16 md:pb-20 max-w-3xl">
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-mist mb-5">
              <span className="w-8 h-0.5 bg-blue-500" aria-hidden />
              {eyebrow}
            </p>
            <h1 className="font-display font-bold text-4xl md:text-6xl tracking-tight leading-[1.05]">{title}</h1>
            <p className="text-base md:text-xl text-mist leading-relaxed mt-6">{intro}</p>
            <p className="text-sm text-slate-400 mt-6">Last updated {updated}</p>
          </div>
        </div>
        <GreekKey trigger="mount" delay={0.2} height={16} className="relative text-blue-500" />
      </header>

      <div className="max-w-6xl mx-auto px-4 md:px-6 py-12 md:py-16 grid lg:grid-cols-[240px_1fr] gap-10 lg:gap-14">
        {/* On this page */}
        <nav aria-label="On this page" className="lg:sticky lg:top-8 lg:self-start">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400 mb-4">On this page</p>
          <ol className="border-l-2 border-slate-200 dark:border-slate-800 space-y-1">
            {sections.map((s, i) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="block pl-4 py-1.5 text-sm text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400"
                >
                  {i + 1}. {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <main>
          {/* Summary cards */}
          <div className="grid sm:grid-cols-3 gap-4 mb-14">
            {cards.map(({ icon: Icon, title: t, text }) => (
              <div key={t} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5">
                <span className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-slate-700 dark:text-slate-200" />
                </span>
                <h2 className="font-display font-semibold text-lg text-slate-900 dark:text-slate-50 leading-snug">{t}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>

          {/* Sections */}
          <div className="space-y-14">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} className="scroll-mt-8">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                  Section {String(i + 1).padStart(2, '0')}
                </p>
                <h2 className="font-display font-bold text-2xl md:text-3xl text-slate-900 dark:text-slate-50 tracking-tight mt-2 mb-5">{s.title}</h2>
                <div className="legal-prose">{s.body}</div>
              </section>
            ))}
          </div>
        </main>
      </div>

      <footer className="border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-8 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400 pb-[calc(env(safe-area-inset-bottom)+2rem)]">
          <p>&copy; {new Date().getFullYear()} OdysseyPH IT Solutions. All rights reserved.</p>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            <Link to="/sources" className="hover:text-blue-600">Our sources</Link>
            <Link to="/terms" className="hover:text-blue-600">Terms &amp; Conditions</Link>
            <Link to="/privacy" className="hover:text-blue-600">Data Privacy Policy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

/** Highlighted summary box inside a section. */
export const Short: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="rounded-2xl bg-navy text-warm-white p-5 not-prose">
    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-400 mb-1">In short</p>
    <p className="font-display font-semibold text-lg leading-snug">{children}</p>
  </div>
);

export default LegalPage;
