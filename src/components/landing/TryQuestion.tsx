import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, RefreshCw, X } from 'lucide-react';
import { SUBJECT_CODES, type Question } from '../../types';
import { QUESTIONS_BY_SUBJECT, subjectOf } from '../../data/questionBank';
import { cn } from '../../lib/utils';
import { xpForAnswer } from '../../game/xp';
import { EASE, EASE_EXPO } from './tokens';

/** Short theory questions that fit a phone screen without scrolling. */
const SAMPLES: Question[] = SUBJECT_CODES.flatMap((s) => QUESTIONS_BY_SUBJECT[s]).filter(
  (q) => q.question.length <= 120 && q.options.length === 4 && q.options.every((o) => o.length <= 48),
);
const pick = (not?: string) => {
  const pool = SAMPLES.filter((q) => q.id !== not);
  return pool[Math.floor(Math.random() * pool.length)];
};
const LETTERS = ['A', 'B', 'C', 'D'];

/** A real board question from the bank, different on every visit, answerable with a thumb. */
export const TryQuestion: React.FC = () => {
  const [q, setQ] = useState<Question>(() => pick());
  const [chosen, setChosen] = useState<number | null>(null);
  const answered = chosen !== null;
  const right = chosen === q.answer;

  const next = () => {
    setChosen(null);
    setQ(pick(q.id));
  };

  return (
    <div className="relative rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 sm:p-8 overflow-hidden">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={q.id}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.35, ease: EASE }}
        >
          <div className="flex items-center gap-2 mb-4 text-xs font-semibold">
            <span className="px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">{subjectOf(q.id)}</span>
            <span className="text-slate-400 truncate">{q.reference}</span>
          </div>
          <p className="font-display font-semibold text-lg sm:text-xl text-slate-900 dark:text-slate-50 leading-snug mb-5">{q.question}</p>

          <div className="grid gap-2.5" role="group" aria-label="Answer choices">
            {q.options.map((o, i) => {
              const isAnswer = i === q.answer;
              const isChosen = i === chosen;
              return (
                <motion.button
                  key={i}
                  type="button"
                  disabled={answered}
                  onClick={() => setChosen(i)}
                  initial={{ opacity: 0, y: 12 }}
                  animate={
                    answered && isChosen && !isAnswer
                      ? { opacity: 1, y: 0, x: [0, -8, 8, -6, 6, 0] }
                      : answered && isAnswer
                        ? { opacity: 1, y: 0, scale: [1, 1.03, 1] }
                        : { opacity: answered ? 0.45 : 1, y: 0 }
                  }
                  transition={{ duration: answered ? 0.45 : 0.4, delay: answered ? 0 : 0.08 + i * 0.06, ease: EASE }}
                  whileTap={answered ? undefined : { scale: 0.98 }}
                  className={cn(
                    'flex items-center gap-3 w-full min-h-12 px-3.5 py-2.5 rounded-xl text-left text-sm sm:text-base font-medium border-2 transition-colors duration-200',
                    !answered && 'border-slate-100 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 text-slate-700 dark:text-slate-200',
                    answered && isAnswer && 'border-green-500 bg-green-50 dark:bg-green-950/30 text-green-800 dark:text-green-300',
                    answered && isChosen && !isAnswer && 'border-red-400 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300',
                    answered && !isAnswer && !isChosen && 'border-slate-100 dark:border-slate-800 text-slate-500',
                  )}
                >
                  <span
                    className={cn(
                      'w-7 h-7 shrink-0 rounded-lg flex items-center justify-center text-xs font-bold',
                      answered && isAnswer ? 'bg-green-500 text-white' : answered && isChosen ? 'bg-red-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500',
                    )}
                  >
                    {answered && isAnswer ? <Check className="w-4 h-4" /> : answered && isChosen ? <X className="w-4 h-4" /> : LETTERS[i]}
                  </span>
                  {o}
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Result */}
      <AnimatePresence>
        {answered && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE_EXPO }}
            className="mt-5 flex flex-wrap items-center justify-between gap-3"
            aria-live="polite"
          >
            <p className={cn('font-display font-bold text-lg', right ? 'text-green-600 dark:text-green-400' : 'text-slate-700 dark:text-slate-200')}>
              {right ? 'Correct!' : 'Not quite.'}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={next}
                className="inline-flex items-center h-11 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-semibold active:scale-[0.97] transition-transform"
              >
                <RefreshCw className="w-4 h-4 mr-2" /> Another
              </button>
              <Link
                to="/login"
                className="group inline-flex items-center h-11 px-4 rounded-xl bg-blue-500 hover:bg-blue-400 text-slate-900 text-sm font-semibold active:scale-[0.97] transition-transform"
              >
                Play more <ArrowRight className="w-4 h-4 ml-1.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* +XP pop on a correct answer */}
      <AnimatePresence>
        {answered && right && (
          <motion.span
            key={`xp-${q.id}`}
            aria-hidden
            initial={{ opacity: 0, y: 0, scale: 0.6 }}
            animate={{ opacity: [0, 1, 1, 0], y: -60, scale: 1 }}
            transition={{ duration: 1.3, ease: EASE }}
            className="pointer-events-none absolute right-6 top-6 font-display font-extrabold text-2xl text-blue-500"
          >
            +{xpForAnswer(q.category, 1)} XP
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TryQuestion;
