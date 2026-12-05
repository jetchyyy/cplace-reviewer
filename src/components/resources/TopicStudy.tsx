import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BookMarked, CheckCircle2, ChevronDown, Gamepad2, GraduationCap, Layers, Lightbulb, PenLine } from 'lucide-react';
import { Card } from '../common/Card';
import { GLOSSARY } from '../../data/glossary';
import { LIGHTNING } from '../../data/lightning';
import { FLASHCARDS } from '../../data/flashcards';
import { QUESTIONS_BY_SUBJECT } from '../../data/questionBank';
import type { SubjectCode } from '../../types';
import { parseTopic, topicsFor } from '../../lib/topics';
import { useTrack } from '../../lib/tracks';

/** A subject of the user's track from the URL, else the track's first subject. */
function parseSubject(raw: string | null, scope: SubjectCode[]): SubjectCode {
  const code = (raw ?? '').toUpperCase();
  return (scope as string[]).includes(code) ? (code as SubjectCode) : scope[0];
}

const SECTIONS = [
  { id: 'facts', label: 'Key facts', icon: Lightbulb },
  { id: 'terms', label: 'Key terms', icon: BookMarked },
  { id: 'cards', label: 'Flashcards', icon: Layers },
  { id: 'worked', label: 'Explained questions', icon: GraduationCap },
] as const;
const WORKED_PAGE = 10;
type SectionId = (typeof SECTIONS)[number]['id'];

/**
 * Read-through study notes for one syllabus topic, built from the same
 * fact-checked content the games use: true/false facts (stated correctly),
 * glossary terms and flashcards. Subject and topic live in the URL so other
 * pages can link straight to a topic.
 */
export const TopicStudy: React.FC = () => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const scope = useTrack().subjects;
  const subject = parseSubject(params.get('subject'), scope);
  const topics = topicsFor(subject);
  const topic = parseTopic(subject, params.get('topic')) ?? topics[0];
  const [showAll, setShowAll] = useState(false);
  const [workedShown, setWorkedShown] = useState(WORKED_PAGE);

  const set = (next: { subject?: SubjectCode; topic?: string }) => {
    const p = new URLSearchParams(params);
    p.set('tab', 'topics');
    if (next.subject) {
      p.set('subject', next.subject);
      p.delete('topic');
    }
    if (next.topic) p.set('topic', next.topic);
    setParams(p, { replace: true });
    setShowAll(false);
    setWorkedShown(WORKED_PAGE);
  };

  const data = useMemo(() => {
    const inTopic = <T extends { subjectCode: string; topic?: string }>(items: T[]) =>
      items.filter((i) => i.subjectCode === subject && i.topic === topic);
    return {
      // a false statement is studied through its correction, so every fact reads as true
      facts: inTopic(LIGHTNING).map((l) => ({ id: l.id, text: l.isTrue ? l.statement : l.correction, note: l.isTrue ? l.correction : '' })),
      terms: inTopic(GLOSSARY).sort((a, b) => a.answer.localeCompare(b.answer)),
      cards: inTopic(FLASHCARDS),
      // theory first, then problems, so reading builds from concepts to computations
      questions: QUESTIONS_BY_SUBJECT[subject]
        .filter((q) => q.topic === topic)
        .sort((a, b) => (a.category === b.category ? 0 : a.category === 'theory' ? -1 : 1)),
    };
  }, [subject, topic]);

  const counts: Record<SectionId, number> = { facts: data.facts.length, terms: data.terms.length, cards: data.cards.length, worked: data.questions.length };
  const practiceQuery = new URLSearchParams({ subject: subject.toLowerCase(), type: 'all', topic }).toString();
  const playQuery = new URLSearchParams({ subject, type: 'all', topic }).toString();

  return (
    <div className="space-y-6 text-left">
      <div className="space-y-3">
        <div role="radiogroup" aria-label="Subject" className={scope.length > 1 ? 'flex flex-wrap gap-2' : 'hidden'}>
          {scope.map((s) => (
            <button
              key={s}
              role="radio"
              aria-checked={subject === s}
              onClick={() => set({ subject: s })}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold transition-colors ${
                subject === s
                  ? 'bg-slate-900 text-slate-50 dark:bg-blue-500 dark:text-slate-900'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-blue-500'
              }`}
            >
              {s === 'MAS' ? 'MS' : s}
            </button>
          ))}
        </div>
        <label className="block">
          <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-1">Topic</span>
          <select
            value={topic}
            onChange={(e) => set({ topic: e.target.value })}
            className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {topics.map((t, i) => (
              <option key={t} value={t}>
                {i + 1}. {t}
              </option>
            ))}
          </select>
        </label>
      </div>

      <Card className="p-5 md:p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-600 dark:text-blue-400">{subject === 'MAS' ? 'Management Services' : subject}</p>
        <h3 className="mt-1 font-display font-bold text-lg text-slate-900 dark:text-slate-50 leading-snug">{topic}</h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {counts.facts} key facts · {counts.terms} terms · {counts.cards} flashcards · {counts.worked} explained questions
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={() => navigate(`/practice?${practiceQuery}`)}
            className="min-h-[40px] inline-flex items-center gap-2 px-4 rounded-xl text-xs font-bold bg-slate-900 text-slate-50 dark:bg-blue-500 dark:text-slate-900"
          >
            <PenLine className="w-4 h-4" aria-hidden /> Practice this topic
          </button>
          <button
            onClick={() => navigate(`/play?${playQuery}`)}
            className="min-h-[40px] inline-flex items-center gap-2 px-4 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-500"
          >
            <Gamepad2 className="w-4 h-4" aria-hidden /> Play this topic
          </button>
        </div>
      </Card>

      <nav aria-label="Sections" className="flex gap-2 overflow-x-auto pb-1">
        {SECTIONS.map(({ id, label, icon: Icon }) => (
          <a
            key={id}
            href={`#study-${id}`}
            onClick={(e) => {
              e.preventDefault();
              document.getElementById(`study-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            className="shrink-0 inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
          >
            <Icon className="w-3.5 h-3.5" aria-hidden /> {label} ({counts[id]})
          </a>
        ))}
      </nav>

      <section id="study-facts" className="scroll-mt-24">
        <h4 className="mb-3 flex items-center gap-2 font-display font-bold text-base text-slate-800 dark:text-slate-100">
          <Lightbulb className="w-5 h-5 text-amber-500" aria-hidden /> Key facts
        </h4>
        <Card className="divide-y divide-slate-100 dark:divide-slate-800">
          {data.facts.map((f) => (
            <div key={f.id} className="flex gap-3 p-4">
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-green-600 dark:text-green-400" aria-hidden />
              <div>
                <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-100">{f.text}</p>
                {f.note && f.note !== f.text && <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{f.note}</p>}
              </div>
            </div>
          ))}
        </Card>
      </section>

      <section id="study-terms" className="scroll-mt-24">
        <h4 className="mb-3 flex items-center gap-2 font-display font-bold text-base text-slate-800 dark:text-slate-100">
          <BookMarked className="w-5 h-5 text-blue-600 dark:text-blue-400" aria-hidden /> Key terms
        </h4>
        <Card className="divide-y divide-slate-100 dark:divide-slate-800">
          {data.terms.map((t) => (
            <dl key={t.id} className="p-4 sm:grid sm:grid-cols-[10rem_1fr] sm:gap-4">
              <dt className="text-sm font-bold tracking-wide text-slate-900 dark:text-slate-50">{t.answer}</dt>
              <dd className="mt-0.5 sm:mt-0 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {t.meaning}
                <span className="block text-xs text-slate-400 dark:text-slate-500 mt-0.5">{t.clue}</span>
              </dd>
            </dl>
          ))}
        </Card>
      </section>

      <section id="study-cards" className="scroll-mt-24">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h4 className="flex items-center gap-2 font-display font-bold text-base text-slate-800 dark:text-slate-100">
            <Layers className="w-5 h-5 text-teal-600 dark:text-teal-400" aria-hidden /> Flashcards
          </h4>
          <button
            onClick={() => setShowAll((v) => !v)}
            className="min-h-[36px] px-3 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
          >
            {showAll ? 'Hide answers' : 'Show all answers'}
          </button>
        </div>
        <p className="-mt-1 mb-3 text-xs text-slate-500 dark:text-slate-400">Try to answer first, then tap a card to check.</p>
        <div className="space-y-2">
          {data.cards.map((c) => (
            <details key={`${c.id}-${showAll}`} open={showAll} className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-3 p-4 text-sm font-medium text-slate-900 dark:text-slate-50 [&::-webkit-details-marker]:hidden">
                {c.question}
                <ChevronDown className="w-4 h-4 mt-0.5 shrink-0 text-slate-400 transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <p className="px-4 pb-4 -mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300 whitespace-pre-line">{c.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section id="study-worked" className="scroll-mt-24">
        <h4 className="mb-1 flex items-center gap-2 font-display font-bold text-base text-slate-800 dark:text-slate-100">
          <GraduationCap className="w-5 h-5 text-blue-600 dark:text-blue-400" aria-hidden /> Explained questions
        </h4>
        <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">Board-style questions with the answer and the full explanation. Tap one to reveal it.</p>
        <div className="space-y-2">
          {data.questions.slice(0, workedShown).map((q, i) => (
            <details key={q.id} className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <summary className="flex cursor-pointer list-none items-start gap-3 p-4 [&::-webkit-details-marker]:hidden">
                <span className="mt-0.5 shrink-0 text-xs font-bold text-slate-400">{i + 1}.</span>
                <span className="flex-1 min-w-0">
                  <span className="mb-1 inline-block rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                    {q.category === 'problem' ? 'Problem' : 'Theory'}
                  </span>
                  <span className="block text-sm font-medium leading-relaxed text-slate-900 dark:text-slate-50 whitespace-pre-line">{q.question}</span>
                </span>
                <ChevronDown className="w-4 h-4 mt-0.5 shrink-0 text-slate-400 transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <div className="px-4 pb-4 space-y-2">
                <ol className="space-y-1 text-sm">
                  {q.options.map((o, j) => (
                    <li
                      key={j}
                      className={`rounded-lg px-3 py-2 ${j === q.answer ? 'bg-green-50 dark:bg-green-950/30 text-green-800 dark:text-green-300 font-semibold' : 'text-slate-600 dark:text-slate-300'}`}
                    >
                      {String.fromCharCode(65 + j)}. {o}
                    </li>
                  ))}
                </ol>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line">{q.explanation}</p>
                {q.reference && <p className="text-xs text-slate-400 dark:text-slate-500">Reference: {q.reference}</p>}
              </div>
            </details>
          ))}
        </div>
        {workedShown < data.questions.length && (
          <button
            onClick={() => setWorkedShown((n) => n + WORKED_PAGE)}
            className="mt-3 w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500"
          >
            Show {Math.min(WORKED_PAGE, data.questions.length - workedShown)} more ({data.questions.length - workedShown} left)
          </button>
        )}
      </section>
    </div>
  );
};
export default TopicStudy;
