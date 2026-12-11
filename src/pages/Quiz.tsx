import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { HelpCircle, AlertCircle, ArrowLeft, ChevronRight, Bookmark } from 'lucide-react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Timer } from '../components/quiz/Timer';
import { ProgressBar } from '../components/quiz/ProgressBar';
import { QuestionCard } from '../components/quiz/QuestionCard';
import { HintBar } from '../components/play/HintBar';
import { useChoiceHints } from '../hooks/useChoiceHints';
import { ScoreModal } from '../components/quiz/ScoreModal';
import { UpgradePrompt } from '../components/plan/UpgradePrompt';
import { useQuiz } from '../hooks/useQuiz';
import { useFreeLimits } from '../lib/plan';
import { shuffleArray } from '../lib/utils';
import { QUESTION_TYPE_LABELS, filterByQuestionType, parseQuestionType } from '../lib/questionCategory';
import { parseTopic } from '../lib/topics';
import { useTrack } from '../lib/tracks';
import { getDailyChallengeQuestions, saveDailyChallengeResult } from '../lib/dailyChallenge';
import type { SubjectCode } from '../types';
import { Question } from '../types';
import { QUESTIONS_BY_SUBJECT } from '../data/questionBank';

/** Question pools keyed by the lowercase subject in the URL (?subject=far). */
const questionsMap: Record<string, Question[]> = Object.fromEntries(
  Object.entries(QUESTIONS_BY_SUBJECT).map(([code, qs]) => [code.toLowerCase(), qs]),
);

export const Quiz: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isPro, remainingQuestions, dailyLimit } = useFreeLimits();
  const [allowed] = useState(() => isPro || remainingQuestions > 0);
  const initialRemainingRef = useRef(remainingQuestions);
  const [hitLimit, setHitLimit] = useState(false);
  const blocked = !isPro && (!allowed || hitLimit);
  const [subjectId, setSubjectId] = useState('');
  const [quizQuestions, setQuizQuestions] = useState<Question[]>([]);
  const [isReady, setIsReady] = useState(false);
  const isDaily = searchParams.get('daily') === '1';
  const track = useTrack();
  const questionType = parseQuestionType(searchParams.get('type'));
  const defaultSubject = track.subjects[0].toLowerCase();
  const topic = parseTopic((searchParams.get('subject') || defaultSubject).toUpperCase() as SubjectCode, searchParams.get('topic'));

  useEffect(() => {
    if (isDaily) {
      setSubjectId('daily');
      setQuizQuestions(getDailyChallengeQuestions(track.id, track.subjects));
      setIsReady(true);
      return;
    }

    const sub = searchParams.get('subject') || defaultSubject;
    setSubjectId(sub);

    const subjectPool = questionsMap[sub] || questionsMap[defaultSubject];
    const typed = filterByQuestionType(subjectPool, questionType);
    const filtered = topic ? typed.filter((q) => q.topic === topic) : typed;
    const fullPool = filtered.length > 0 ? filtered : subjectPool;
    // For normal quiz, select 10 randomized questions
    const shuffled = shuffleArray(fullPool);
    const selected = shuffled.slice(0, 10).map(q => {
      // Shuffling choices is optional but requested.
      // If we shuffle choices, the original answer index changes!
      // Let's implement choice shuffling safely:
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

    setQuizQuestions(selected);
    setIsReady(true);
  }, [searchParams, questionType, topic, isDaily, track.id, track.subjects, defaultSubject]);

  // Hook to handle states
  const {
    currentIdx,
    setCurrentIdx,
    selectedAnswers,
    selectAnswer,
    toggleBookmark,
    isBookmarked,
    finishQuiz,
    recordPartialProgress,
    isFinished,
    setIsPaused,
    timeSpent,
    score
  } = useQuiz(subjectId, quizQuestions, false);

  useEffect(() => {
    setIsPaused(blocked);
  }, [blocked, setIsPaused]);

  useEffect(() => {
    if (isDaily && isFinished && quizQuestions.length > 0) {
      saveDailyChallengeResult(track.id, score, quizQuestions.length);
    }
  }, [isDaily, isFinished, score, quizQuestions.length, track.id]);

  // Hints for the current question: off in the Daily Challenge, locked once an answer is picked.
  const hintQ = quizQuestions[currentIdx];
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

  if (!isReady || quizQuestions.length === 0) {
    return (
      <PageWrapper>
        <div className="flex items-center justify-center min-h-[400px]">
          <p className="text-sm text-slate-400 font-bold animate-pulse">Loading question pools...</p>
        </div>
      </PageWrapper>
    );
  }

  const currentQuestion = quizQuestions[currentIdx];
  const totalQuestions = quizQuestions.length;
  const hasSelected = selectedAnswers[currentIdx] !== undefined;

  const handleNext = () => {
    const answeredSoFar = Object.keys(selectedAnswers).length;
    if (currentIdx === totalQuestions - 1) {
      finishQuiz();
    } else if (!isPro && answeredSoFar >= initialRemainingRef.current) {
      recordPartialProgress();
      setHitLimit(true);
    } else {
      setCurrentIdx(currentIdx + 1);
    }
  };

  const handleBackToSubject = () => {
    if (!isFinished) recordPartialProgress();
    navigate(isDaily ? '/' : `/subjects?code=${subjectId}`);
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
          <span>Exit Quiz</span>
        </button>

        <div className="flex items-center gap-3">
          {isDaily && (
            <span className="text-[10px] font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/30 px-2.5 py-1 rounded-lg">
              Daily Challenge &middot; {track.short}
            </span>
          )}
          {topic && (
            <span className="max-w-[45vw] truncate text-[10px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg" title={topic}>
              {topic}
            </span>
          )}
          {questionType !== 'all' && (
            <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30 px-2.5 py-1 rounded-lg">
              {QUESTION_TYPE_LABELS[questionType]}
            </span>
          )}
          {!isFinished && (
            <Timer time={timeSpent} isCountdown={false} />
          )}
        </div>
      </div>

      {isFinished ? (
        <ScoreModal
          score={score}
          total={totalQuestions}
          timeSpent={timeSpent}
          onRetry={() => window.location.reload()}
          onHome={() => navigate('/')}
          onReviewMistakes={() => navigate('/mistakes')}
        />
      ) : (
        <div className="max-w-3xl w-full mx-auto space-y-6">
          {/* Progress bar */}
          <ProgressBar current={currentIdx + 1} total={totalQuestions} />

          {/* Question Card */}
          <QuestionCard
            question={currentQuestion}
            selectedIdx={selectedAnswers[currentIdx]}
            showFeedback={false} // Silent mode for graded quizzes until completed
            isBookmarked={isBookmarked(currentQuestion.id)}
            onBookmarkToggle={() => toggleBookmark(currentQuestion.id)}
            onSelectOption={(idx) => selectAnswer(currentIdx, idx)}
            removedOptions={hints.removed}
            hintSlot={isDaily ? undefined : <HintBar hints={hints} disabled={hasSelected} />}
          />

          {/* Next / Submit buttons */}
          <div className="flex justify-end pt-4">
            <Button
              variant={currentIdx === totalQuestions - 1 ? 'success' : 'primary'}
              disabled={!hasSelected}
              onClick={handleNext}
            >
              <span>{currentIdx === totalQuestions - 1 ? 'Finish & Grade' : 'Next Question'}</span>
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      )}
    </PageWrapper>
  );
};
export default Quiz;
