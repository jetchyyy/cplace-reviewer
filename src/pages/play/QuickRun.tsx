import React, { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, Flame, Target } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { GameHeader } from '../../components/play/GameHeader';
import { GameQuestion } from '../../components/play/GameQuestion';
import { GameReview } from '../../components/play/GameReview';
import type { ReviewItem } from '../../game/review';
import { useGameProgress } from '../../hooks/useGameProgress';
import { usePlayFilters } from '../../hooks/usePlayFilters';
import { getPool, subjectOf } from '../../data/questionBank';
import { logMistake, recordStudyActivity } from '../../lib/activity';
import { shuffleArray } from '../../lib/utils';
import { BADGES } from '../../game/badges';
import type { Mission } from '../../game/missions';
import type { Question } from '../../types';

type Phase = 'setup' | 'play' | 'done';

export const QuickRun: React.FC = () => {
  const navigate = useNavigate();
  const { subject, type, query } = usePlayFilters();
  const { record } = useGameProgress();
  const pool = useMemo(() => getPool(subject, type), [subject, type]);

  const [phase, setPhase] = useState<Phase>('setup');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [idx, setIdx] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [xp, setXp] = useState(0);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [badges, setBadges] = useState<string[]>([]);
  const [review, setReview] = useState<ReviewItem[]>([]);
  const startedAt = useRef(0);

  const exit = () => navigate(`/play${query}`);
  const absorb = (r: { xpGained: number; completedMissions: Mission[]; newBadges: string[] }) => {
    setXp((v) => v + r.xpGained);
    if (r.completedMissions.length) setMissions((m) => [...m, ...r.completedMissions]);
    if (r.newBadges.length) setBadges((b) => [...b, ...r.newBadges]);
  };

  const start = (length: number) => {
    setQuestions(shuffleArray(pool).slice(0, Math.min(length, pool.length)));
    setIdx(0);
    setAnswered(false);
    setCombo(0);
    setBestCombo(0);
    setCorrectCount(0);
    setXp(0);
    setMissions([]);
    setBadges([]);
    startedAt.current = Date.now();
    setReview([]);
    setPhase('play');
  };

  const onAnswered = (correct: boolean, chosenIdx: number) => {
    const q = questions[idx];
    setReview((r) => [...r, { id: q.id, prompt: q.question, correct, yourAnswer: q.options[chosenIdx], correctAnswer: q.options[q.answer], explanation: q.explanation, tag: q.topic }]);
    const nextCombo = correct ? combo + 1 : 0;
    setCombo(nextCombo);
    setBestCombo((b) => Math.max(b, nextCombo));
    if (correct) setCorrectCount((c) => c + 1);
    else logMistake({ questionId: q.id, subjectCode: subjectOf(q.id), userAnswer: chosenIdx });
    absorb(record({ type: 'answer', subject: subjectOf(q.id), category: q.category ?? 'theory', correct, combo: nextCombo, source: 'run' }));
    setAnswered(true);
  };

  const next = () => {
    if (idx < questions.length - 1) {
      setIdx(idx + 1);
      setAnswered(false);
      return;
    }
    absorb(record({ type: 'run_complete', correct: correctCount, total: questions.length }));
    recordStudyActivity({ questionsAnswered: questions.length, correct: correctCount, seconds: (Date.now() - startedAt.current) / 1000 });
    setPhase('done');
  };

  if (pool.length === 0) {
    return (
      <PageWrapper>
        <GameHeader title="Quick Run" onExit={exit} />
        <Card className="p-8 text-center max-w-md mx-auto">
          <p className="font-semibold text-slate-800 dark:text-slate-100">No questions match these filters.</p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Pick another subject or question type on the Play page.</p>
          <Button className="mt-5" onClick={exit}>Back to Play</Button>
        </Card>
      </PageWrapper>
    );
  }

  if (phase === 'setup') {
    const lengths = [5, 10].map((n) => Math.min(n, pool.length)).filter((n, i, a) => a.indexOf(n) === i);
    return (
      <PageWrapper>
        <GameHeader title="Quick Run" onExit={exit} />
        <Card className="p-6 max-w-md mx-auto text-center">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Answer quick questions and build a combo for bonus XP. {pool.length} questions match your filters.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            {lengths.map((n) => (
              <Button key={n} variant={n === lengths[0] ? 'accent' : 'primary'} onClick={() => start(n)}>
                {n} questions
              </Button>
            ))}
          </div>
        </Card>
      </PageWrapper>
    );
  }

  if (phase === 'done') {
    const badgeNames = badges.map((id) => BADGES.find((b) => b.id === id)?.name ?? id);
    return (
      <PageWrapper>
        <GameHeader title="Run complete" onExit={exit} />
        <Card className="p-6 max-w-md mx-auto text-center space-y-4">
          <p className="font-display font-bold text-4xl text-slate-900 dark:text-slate-50">{correctCount}/{questions.length}</p>
          <p className="text-sm text-slate-600 dark:text-slate-300">correct · best combo {bestCombo}</p>
          <p className="font-display font-bold text-xl text-blue-600 dark:text-blue-400">+{xp} XP</p>
          {missions.length > 0 && (
            <ul className="text-sm text-left space-y-1">
              {missions.map((m) => (
                <li key={m.id} className="flex items-center gap-2 text-slate-700 dark:text-slate-200"><Target className="w-4 h-4 text-blue-600" aria-hidden />Mission complete: {m.label}</li>
              ))}
            </ul>
          )}
          {badgeNames.length > 0 && (
            <ul className="text-sm text-left space-y-1">
              {badgeNames.map((n) => (
                <li key={n} className="flex items-center gap-2 text-slate-700 dark:text-slate-200"><Award className="w-4 h-4 text-blue-600" aria-hidden />New badge: {n}</li>
              ))}
            </ul>
          )}
          <GameReview items={review} />
          <div className="flex justify-center gap-3 pt-2">
            <Button variant="accent" onClick={() => setPhase('setup')}>Play again</Button>
            <Button variant="secondary" onClick={exit}>Back to Play</Button>
          </div>
        </Card>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <div className="max-w-3xl w-full mx-auto">
        <GameHeader
          title="Quick Run"
          onExit={exit}
          right={
            <>
              <span className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 dark:text-blue-400" aria-label={`Combo ${combo}`}>
                <Flame className="w-4 h-4" aria-hidden />x{combo}
              </span>
              <span className="text-sm font-semibold text-slate-600 dark:text-slate-300 tabular-nums">{idx + 1}/{questions.length}</span>
            </>
          }
        />
        <GameQuestion question={questions[idx]} onAnswered={onAnswered} />
        {answered && (
          <div className="flex justify-end mt-4">
            <Button variant="accent" onClick={next} autoFocus>
              {idx < questions.length - 1 ? 'Next question' : 'See results'}
            </Button>
          </div>
        )}
      </div>
    </PageWrapper>
  );
};
export default QuickRun;
