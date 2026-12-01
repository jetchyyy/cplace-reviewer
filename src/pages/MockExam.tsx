import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, AlertCircle, ArrowLeft, ChevronLeft, ChevronRight, CheckCircle2, Bookmark } from 'lucide-react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Timer } from '../components/quiz/Timer';
import { ScoreModal } from '../components/quiz/ScoreModal';
import { UpgradePrompt } from '../components/plan/UpgradePrompt';
import { useQuiz } from '../hooks/useQuiz';
import { useFreeLimits } from '../lib/plan';
import { shuffleArray } from '../lib/utils';
import { Question } from '../types';

import farData from '../data/quizzes/far.json';
import afarData from '../data/quizzes/afar.json';
import audData from '../data/quizzes/aud.json';
import taxData from '../data/quizzes/tax.json';
import rfbtData from '../data/quizzes/rfbt.json';
import masData from '../data/quizzes/mas.json';

export const MockExam: React.FC = () => {
  const { isPro, canTakeMock, mockLimit } = useFreeLimits();
  // Latch eligibility on mount so finishing the 1 free mock exam still shows the score report.
  const [allowed] = useState(() => isPro || canTakeMock);

  if (!isPro && !allowed) {
    return (
      <PageWrapper>
        <UpgradePrompt
          variant="modal"
          title="Free mock exam used"
          message={`Free accounts include ${mockLimit} full mock board exam — unlock unlimited mock exams with Pro.`}
        />
      </PageWrapper>
    );
  }

  return <MockExamSession />;
};

const MockExamSession: React.FC = () => {
  const navigate = useNavigate();
  const [examQuestions, setExamQuestions] = useState<Question[]>([]);
  const [isReady, setIsReady] = useState(false);
  const [isConfirmingSubmit, setIsConfirmingSubmit] = useState(false);

  // Time limit: 2 hours (7200 seconds) for the simulated exam
  const TIME_LIMIT = 7200;

  useEffect(() => {
    // Combine all available questions from all subjects to form the mock exam
    const combinedPool = [
      ...farData,
      ...afarData,
      ...audData,
      ...taxData,
      ...rfbtData,
      ...masData
    ] as Question[];

    // Shuffle and pick all questions (60 items)
    const shuffled = shuffleArray(combinedPool).map((q, idx) => {
      // Safe option shuffling keeping correct answer index aligned
      const originalOptions = [...q.options];
      const correctText = originalOptions[q.answer];
      const shuffledOptions = shuffleArray(originalOptions);
      const newAnswerIdx = shuffledOptions.indexOf(correctText);
      return {
        ...q,
        id: `mock-${idx}-${q.id}`,
        options: shuffledOptions,
        answer: newAnswerIdx
      };
    });

    setExamQuestions(shuffled);
    setIsReady(true);
  }, []);

  const {
    currentIdx,
    setCurrentIdx,
    selectedAnswers,
    selectAnswer,
    toggleBookmark,
    isBookmarked,
    finishQuiz,
    isFinished,
    timeSpent,
    timeLeft,
    score
  } = useQuiz('MOCK_EXAM', examQuestions, true, TIME_LIMIT);

  if (!isReady || examQuestions.length === 0) {
    return (
      <PageWrapper>
        <div className="flex items-center justify-center min-h-[400px]">
          <p className="text-sm text-slate-400 font-bold animate-pulse">Generating mock exam items...</p>
        </div>
      </PageWrapper>
    );
  }

  const currentQuestion = examQuestions[currentIdx];
  const totalQuestions = examQuestions.length;

  const handleNext = () => {
    if (currentIdx < totalQuestions - 1) {
      setCurrentIdx(currentIdx + 1);
    }
  };

  const handlePrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx(currentIdx - 1);
    }
  };

  const handleSubmitClick = () => {
    setIsConfirmingSubmit(true);
  };

  const handleConfirmSubmit = () => {
    setIsConfirmingSubmit(false);
    finishQuiz();
  };

  const letters: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];
  const unansweredCount = totalQuestions - Object.keys(selectedAnswers).length;

  return (
    <PageWrapper>
      {/* Header controls */}
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={() => {
            if (window.confirm("Are you sure you want to exit the mock exam? Your progress will be lost.")) {
              navigate('/');
            }
          }}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit Exam</span>
        </button>

        {!isFinished && (
          <Timer time={timeLeft} isCountdown={true} totalTime={TIME_LIMIT} />
        )}
      </div>

      {isFinished ? (
        <ScoreModal
          score={score}
          total={totalQuestions}
          timeSpent={timeSpent}
          isMock={true}
          onRetry={() => window.location.reload()}
          onHome={() => navigate('/')}
        />
      ) : isConfirmingSubmit ? (
        <Card className="max-w-md w-full mx-auto p-6 md:p-8 text-center border-t-8 border-t-blue-600">
          <AlertCircle className="w-12 h-12 text-blue-600 mx-auto mb-4" />
          <h3 className="font-display font-bold text-lg text-slate-800 dark:text-slate-100 mb-2">
            Submit Examination?
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
            You are about to submit your simulated CPALE mock exam. You have completed {totalQuestions - unansweredCount} of {totalQuestions} questions.
            {unansweredCount > 0 && ` You still have ${unansweredCount} unanswered questions.`}
          </p>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setIsConfirmingSubmit(false)} fullWidth>
              Go Back
            </Button>
            <Button variant="success" onClick={handleConfirmSubmit} fullWidth>
              Submit & Grade
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Question panel (Left 3 columns) */}
          <div className="lg:col-span-3 space-y-6">
            <Card className="p-6 relative">
              {/* Question metadata */}
              <div className="flex justify-between items-center mb-4">
                <span className="text-[10px] font-extrabold px-2.5 py-1 rounded bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400">
                  ITEM {currentIdx + 1} OF {totalQuestions} &bull; {currentQuestion.topic}
                </span>
                <button
                  onClick={() => toggleBookmark(currentQuestion.id)}
                  className="p-1.5 rounded-full hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 hover:text-amber-500 transition-colors"
                >
                  <Bookmark className={`w-4 h-4 ${isBookmarked(currentQuestion.id) ? 'fill-amber-500 text-amber-500' : ''}`} />
                </button>
              </div>

              {/* Question stem */}
              <p className="font-sans font-bold text-base md:text-lg text-slate-800 dark:text-slate-100 leading-relaxed whitespace-pre-line mb-6">
                {currentQuestion.question}
              </p>

              {/* Option list */}
              <div className="grid grid-cols-1 gap-3">
                {currentQuestion.options.map((option, idx) => (
                  <button
                    key={idx}
                    onClick={() => selectAnswer(currentIdx, idx)}
                    className={`w-full text-left flex items-start gap-4 p-4 rounded-xl border font-sans text-sm font-medium transition-all ${
                      selectedAnswers[currentIdx] === idx
                        ? 'border-blue-600 bg-blue-50/20 text-blue-800 dark:border-blue-500 dark:bg-blue-950/10 dark:text-blue-300'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <span className={`flex items-center justify-center w-7 h-7 rounded-lg text-xs font-bold shrink-0 border ${
                      selectedAnswers[currentIdx] === idx
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                    }`}>
                      {letters[idx]}
                    </span>
                    <span className="pt-0.5 leading-relaxed">{option}</span>
                  </button>
                ))}
              </div>
            </Card>

            {/* Bottom navigation */}
            <div className="flex justify-between items-center">
              <Button
                variant="secondary"
                disabled={currentIdx === 0}
                onClick={handlePrev}
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Previous
              </Button>
              
              {currentIdx === totalQuestions - 1 ? (
                <Button variant="success" onClick={handleSubmitClick}>
                  Submit Exam
                  <CheckCircle2 className="w-4 h-4 ml-1.5" />
                </Button>
              ) : (
                <Button variant="primary" onClick={handleNext}>
                  Next
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              )}
            </div>
          </div>

          {/* Navigation Matrix Panel (Right 1 column) */}
          <div className="space-y-6">
            <Card className="p-5">
              <h4 className="font-display font-bold text-xs text-slate-800 dark:text-slate-100 uppercase tracking-wider pb-3 border-b border-slate-100 dark:border-slate-800/80 mb-4">
                Questions Grid
              </h4>

              <div className="grid grid-cols-5 gap-2 max-h-[250px] overflow-y-auto pr-1">
                {examQuestions.map((_, idx) => {
                  const isAnswered = selectedAnswers[idx] !== undefined;
                  const isCurrent = idx === currentIdx;

                  return (
                    <button
                      key={idx}
                      onClick={() => setCurrentIdx(idx)}
                      className={`h-8 rounded-lg flex items-center justify-center text-xs font-bold border transition-all ${
                        isCurrent
                          ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                          : isAnswered
                            ? 'border-blue-200 bg-blue-50 text-blue-600 dark:border-blue-900/50 dark:bg-blue-950/20 dark:text-blue-400'
                            : 'border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 bg-transparent hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              {/* Legend details */}
              <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800 mt-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded border border-blue-600 bg-blue-600"></span>
                  <span>Active Item</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded border border-blue-200 bg-blue-50 dark:border-blue-900/50 dark:bg-blue-950/20"></span>
                  <span>Answered</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded border border-slate-200 bg-transparent"></span>
                  <span>Unanswered</span>
                </div>
              </div>

              {/* Submit CTA */}
              <Button
                variant="ghost"
                onClick={handleSubmitClick}
                fullWidth
                className="mt-6 border border-slate-200 dark:border-slate-850 hover:bg-slate-50 text-slate-600 dark:text-slate-300"
              >
                Finish Exam
              </Button>
            </Card>
          </div>

        </div>
      )}
    </PageWrapper>
  );
};
export default MockExam;
