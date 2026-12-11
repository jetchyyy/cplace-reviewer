import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronRight, HelpCircle, RefreshCw } from 'lucide-react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { ProgressBar } from '../components/quiz/ProgressBar';
import { QuestionCard } from '../components/quiz/QuestionCard';
import { HintBar } from '../components/play/HintBar';
import { UpgradePrompt } from '../components/plan/UpgradePrompt';
import { useChoiceHints } from '../hooks/useChoiceHints';
import { useQuiz } from '../hooks/useQuiz';
import { shuffleArray } from '../lib/utils';
import { QUESTION_TYPE_LABELS, filterByQuestionType, parseQuestionType } from '../lib/questionCategory';
import { parseTopic } from '../lib/topics';
import { useTrack } from '../lib/tracks';
import type { SubjectCode } from '../types';
import { Question } from '../types';
import { recordEvents } from '../game/store';
import { QUESTIONS_BY_SUBJECT, subjectOf } from '../data/questionBank';
import { recordStudyActivity } from '../lib/activity';
import { readDailyActivity, remainingFreeQuestions, useFreeLimits } from '../lib/plan';

/** Question pools keyed by the lowercase subject in the URL (?subject=far). */
const questionsMap: Record<string, Question[]> = Object.fromEntries(
  Object.entries(QUESTIONS_BY_SUBJECT).map(([code, qs]) => [code.toLowerCase(), qs]),
);

export const Practice: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isPro, remainingQuestions, dailyLimit } = useFreeLimits();
  const [allowed] = useState(() => isPro || remainingQuestions > 0);
  const [hitLimit, setHitLimit] = useState(false);
  const blocked = !isPro && (!allowed || hitLimit);
  const lastTickRef = useRef(Date.now());
  const unloggedSecRef = useRef(0);
  const answeredAnyRef = useRef(false);
  const [subjectId, setSubjectId] = useState('');
  const [practiceQuestions, setPracticeQuestions] = useState<Question[]>([]);
  const [isReady, setIsReady] = useState(false);
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [combo, setCombo] = useState(0);
  const questionType = parseQuestionType(searchParams.get('type'));
  const defaultSubject = useTrack().subjects[0].toLowerCase();
  const topic = parseTopic((searchParams.get('subject') || defaultSubject).toUpperCase() as SubjectCode, searchParams.get('topic'));

  useEffect(() => {
    const sub = searchParams.get('subject') || defaultSubject;
    setSubjectId(sub);

    const subjectPool = questionsMap[sub] || questionsMap[defaultSubject];
    const typed = filterByQuestionType(subjectPool, questionType);
    const filtered = topic ? typed.filter((q) => q.topic === topic) : typed;
    const fullPool = filtered.length > 0 ? filtered : subjectPool;
    // Practice mode shuffles the entire pool for endless studying
    const shuffled = shuffleArray(fullPool).map(q => {
      // Safe option shuffling keeping correct answer in sync
      const originalOptions = [...q.options];
      const correctText = originalOptions[q.answer];
      const shuffledOptions = shuffleArray(originalOptions);
      const newAnswerIdx = shuffledOptions.indexOf(correctText);
      return {
        ...q,
        options: shuffledOptions,
        answer: newAnswerIdx
      };
    });

    setPracticeQuestions(shuffled);
    setIsReady(true);
  }, [searchParams, questionType, topic]);

  const {
    currentIdx,
    setCurrentIdx,
    selectedAnswers,
    selectAnswer,
    verifyAnswer,
    toggleBookmark,
    isBookmarked,
    isFinished,
    setIsPaused,
    timeSpent,
    score
  } = useQuiz(subjectId, practiceQuestions, false);

  const flushPracticeTime = () => {
    if (!answeredAnyRef.current || unloggedSecRef.current <= 0) return;
    const secs = unloggedSecRef.current;
    unloggedSecRef.current = 0;
    recordStudyActivity({ questionsAnswered: 0, correct: 0, seconds: secs });
  };

  useEffect(() => {
    setIsPaused(blocked);
  }, [blocked, setIsPaused]);

  useEffect(() => () => flushPracticeTime(), []);

  // Hints for the current question: locked once an answer is picked. Topic and reference are already shown.
  const hintQ = practiceQuestions[currentIdx];
  const hints = useChoiceHints(hintQ ? `${currentIdx}:${hintQ.id}` : 'none', hintQ?.options.length ?? 0, hintQ?.answer ?? -1, false);

  if (blocked) {
    return (
      <PageWrapper>
        <UpgradePrompt
          variant="modal"
          title="Daily question limit reached"
          message={`You've answered all ${dailyLimit} free questions for today — resets at midnight, or unlock unlimited practice with Pro.`}
        />
      </PageWrapper>
    );
  }

  if (!isReady || practiceQuestions.length === 0) {
    return (
      <PageWrapper>
        <div className="flex items-center justify-center min-h-[400px]">
          <p className="text-sm text-slate-400 font-bold animate-pulse">Initializing practice pool...</p>
        </div>
      </PageWrapper>
    );
  }

  const currentQuestion = practiceQuestions[currentIdx];
  const totalQuestions = practiceQuestions.length;
  const hasSelected = selectedAnswers[currentIdx] !== undefined;
  const isQuestionChecked = checked[currentIdx] === true;

  const handleVerify = () => {
    if (checked[currentIdx]) return;
    verifyAnswer(currentIdx);
    setChecked(prev => ({ ...prev, [currentIdx]: true }));
    // Practice has no end, so XP and daily activity are recorded on every checked answer
    const correct = selectedAnswers[currentIdx] === currentQuestion.answer;
    const nextCombo = correct ? combo + 1 : 0;
    setCombo(nextCombo);
    recordEvents([{ type: 'answer', subject: subjectOf(currentQuestion.id), category: currentQuestion.category ?? 'theory', correct, combo: nextCombo, source: 'practice' }]);

    const now = Date.now();
    unloggedSecRef.current += (now - lastTickRef.current) / 1000;
    lastTickRef.current = now;
    const wholeMinSec = Math.floor(unloggedSecRef.current / 60) * 60;
    unloggedSecRef.current -= wholeMinSec;
    answeredAnyRef.current = true;
    recordStudyActivity({ questionsAnswered: 1, correct: correct ? 1 : 0, seconds: wholeMinSec });
  };

  const handleNext = () => {
    if (!isPro && remainingFreeQuestions(readDailyActivity()) <= 0) {
      flushPracticeTime();
      setHitLimit(true);
      return;
    }
    if (currentIdx < totalQuestions - 1) {
      setCurrentIdx(currentIdx + 1);
    } else {
      flushPracticeTime();
      // Loop or navigate back
      navigate(`/subjects?code=${subjectId}`);
    }
  };

  const handleBackToSubject = () => {
    flushPracticeTime();
    navigate(`/subjects?code=${subjectId}`);
  };

  return (
    <PageWrapper>
      {/* Header controls */}
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={handleBackToSubject}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit Practice Mode</span>
        </button>

        <span className="text-[10px] font-bold text-teal-600 bg-teal-50 dark:bg-teal-950/20 px-3 py-1.5 rounded-xl border border-teal-200/50 select-none uppercase tracking-wider">
          Practice Mode{questionType !== 'all' && <> &bull; {QUESTION_TYPE_LABELS[questionType]}</>}{topic && <> &bull; {topic}</>} &bull; Graded: {score} Correct
        </span>
      </div>

      <div className="max-w-3xl w-full mx-auto space-y-6">
        {/* Progress bar */}
        <ProgressBar current={currentIdx + 1} total={totalQuestions} />

        {/* Question Card */}
        <QuestionCard
          question={currentQuestion}
          selectedIdx={selectedAnswers[currentIdx]}
          showFeedback={isQuestionChecked}
          isBookmarked={isBookmarked(currentQuestion.id)}
          onBookmarkToggle={() => toggleBookmark(currentQuestion.id)}
          onSelectOption={(idx) => selectAnswer(currentIdx, idx)}
          removedOptions={hints.removed}
          hintSlot={<HintBar hints={hints} disabled={hasSelected || isQuestionChecked} />}
        />

        {/* Verify / Next buttons */}
        <div className="flex justify-between pt-4 border-t border-slate-50 dark:border-slate-800/80">
          <div>
            {isQuestionChecked && (
              <span className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold ${
                selectedAnswers[currentIdx] === currentQuestion.answer
                  ? 'bg-green-50 text-green-600 dark:bg-green-950/20'
                  : 'bg-red-50 text-red-600 dark:bg-red-950/20'
              }`}>
                {selectedAnswers[currentIdx] === currentQuestion.answer ? 'Correct Answer' : 'Incorrect Answer'}
              </span>
            )}
          </div>
          <div className="flex gap-2">
            {!isQuestionChecked ? (
              <Button
                variant="primary"
                disabled={!hasSelected}
                onClick={handleVerify}
              >
                Check Answer
              </Button>
            ) : (
              <Button
                variant="secondary"
                onClick={handleNext}
              >
                <span>Continue</span>
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};
export default Practice;
