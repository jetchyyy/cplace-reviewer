import { useState, useEffect, useCallback, useRef } from 'react';
import { Question, QuizSession, Bookmark } from '../types';
import { useLocalStorage } from './useLocalStorage';
import { logMistake, recordStudyActivity } from '../lib/activity';
import { subjectOf } from '../data/questionBank';
import { recordEvents } from '../game/store';
import type { GameEvent } from '../game/missions';

export function useQuiz(subjectId: string, questions: Question[], isMock = false, totalTimeLimit = 0) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isAnswered, setIsAnswered] = useState<Record<number, boolean>>({});
  const [bookmarks, setBookmarks] = useLocalStorage<Bookmark[]>('cpa-bookmarks', []);
  const [history, setHistory] = useLocalStorage<QuizSession[]>('cpa-quiz-history', []);
  
  // Timer State
  const [timeSpent, setTimeSpent] = useState(0);
  const [timeLeft, setTimeLeft] = useState(isMock ? totalTimeLimit : 0);
  const [isPaused, setIsPaused] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const recordedRef = useRef(false);

  // Sync Timer countdown
  useEffect(() => {
    if (isFinished || isPaused) return;

    const timer = setInterval(() => {
      setTimeSpent((prev) => prev + 1);
      if (isMock && totalTimeLimit > 0) {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsFinished(true);
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [isFinished, isPaused, isMock, totalTimeLimit]);

  const selectAnswer = (questionIdx: number, optionIdx: number) => {
    if (isFinished) return;
    // For normal quiz mode, once verified, cannot change
    if (!isMock && isAnswered[questionIdx]) return;

    setSelectedAnswers((prev) => ({
      ...prev,
      [questionIdx]: optionIdx,
    }));
  };

  const verifyAnswer = (questionIdx: number) => {
    if (isFinished || isMock) return;
    setIsAnswered((prev) => ({
      ...prev,
      [questionIdx]: true,
    }));

    const question = questions[questionIdx];
    const chosen = selectedAnswers[questionIdx];
    
    // Add to mistakes if incorrect
    if (chosen !== undefined && chosen !== question.answer) {
      addMistake(question.id, chosen);
    }
  };

  const addMistake = (questionId: string, userAnswer: number) => {
    logMistake({ questionId, subjectCode: subjectOf(questionId), userAnswer });
  };

  const toggleBookmark = (questionId: string) => {
    setBookmarks((prev) => {
      const exists = prev.some((b) => b.questionId === questionId);
      if (exists) {
        return prev.filter((b) => b.questionId !== questionId);
      } else {
        return [
          ...prev,
          {
            questionId,
            subjectCode: subjectId.toUpperCase(),
            timestamp: Date.now(),
          },
        ];
      }
    });
  };

  const isBookmarked = (questionId: string) => {
    return bookmarks.some((b) => b.questionId === questionId);
  };

  // Calculations for final scoring
  const calculateScore = useCallback(() => {
    let score = 0;
    questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.answer) {
        score++;
      }
    });
    return score;
  }, [questions, selectedAnswers]);

  const recordPartialProgress = () => {
    if (recordedRef.current) return;
    const answeredCount = Object.keys(selectedAnswers).length;
    if (answeredCount === 0) return;
    recordedRef.current = true;
    setIsPaused(true);

    const finalScore = calculateScore();
    recordStudyActivity({
      questionsAnswered: answeredCount,
      correct: finalScore,
      seconds: timeSpent,
    });

    let combo = 0;
    const events: GameEvent[] = [];
    questions.forEach((q, idx) => {
      const chosen = selectedAnswers[idx];
      if (chosen === undefined) return;
      const correct = chosen === q.answer;
      combo = correct ? combo + 1 : 0;
      events.push({ type: 'answer', subject: subjectOf(q.id), category: q.category ?? 'theory', correct, combo, source: isMock ? 'mock' : 'quiz' });
    });
    recordEvents(events);
  };

  const finishQuiz = () => {
    setIsFinished(true);
    const finalScore = calculateScore();

    // In mock exams, check all answers and add incorrect ones to mistakes
    if (isMock) {
      questions.forEach((q, idx) => {
        const chosen = selectedAnswers[idx];
        if (chosen !== undefined && chosen !== q.answer) {
          addMistake(q.id, chosen);
        }
      });
    }

    // Save session to history
    const session: QuizSession = {
      id: `session-${Date.now()}`,
      subjectId: subjectId.toUpperCase(),
      isMock,
      questions,
      userAnswers: selectedAnswers,
      score: finalScore,
      timeSpent,
      totalTime: isMock ? totalTimeLimit : 0,
      timestamp: Date.now(),
      isCompleted: true,
    };

    setHistory((prev) => [session, ...prev]);

    if (!recordedRef.current) {
      recordedRef.current = true;
      // Update streak, daily activity and totals (shared with the games)
      recordStudyActivity({
        questionsAnswered: Object.keys(selectedAnswers).length,
        correct: finalScore,
        seconds: timeSpent,
      });

      // XP for each answered question, with combos for consecutive correct answers
      let combo = 0;
      const events: GameEvent[] = [];
      questions.forEach((q, idx) => {
        const chosen = selectedAnswers[idx];
        if (chosen === undefined) return;
        const correct = chosen === q.answer;
        combo = correct ? combo + 1 : 0;
        events.push({ type: 'answer', subject: subjectOf(q.id), category: q.category ?? 'theory', correct, combo, source: isMock ? 'mock' : 'quiz' });
      });
      recordEvents(events);
    }
  };

  return {
    currentIdx,
    setCurrentIdx,
    selectedAnswers,
    selectAnswer,
    isAnswered,
    verifyAnswer,
    toggleBookmark,
    isBookmarked,
    finishQuiz,
    recordPartialProgress,
    isFinished,
    isPaused,
    setIsPaused,
    timeSpent,
    timeLeft,
    score: calculateScore(),
    totalQuestions: questions.length,
    bookmarks,
  };
}
export default useQuiz;
