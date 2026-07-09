import { useState, useEffect, useCallback } from 'react';
import { Question, QuizSession, Bookmark, Mistake } from '../types';
import { useLocalStorage } from './useLocalStorage';

export function useQuiz(subjectId: string, questions: Question[], isMock = false, totalTimeLimit = 0) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isAnswered, setIsAnswered] = useState<Record<number, boolean>>({});
  const [bookmarks, setBookmarks] = useLocalStorage<Bookmark[]>('cpa-bookmarks', []);
  const [mistakes, setMistakes] = useLocalStorage<Mistake[]>('cpa-mistakes', []);
  const [history, setHistory] = useLocalStorage<QuizSession[]>('cpa-quiz-history', []);
  
  // Timer State
  const [timeSpent, setTimeSpent] = useState(0);
  const [timeLeft, setTimeLeft] = useState(isMock ? totalTimeLimit : 0);
  const [isPaused, setIsPaused] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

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
    setMistakes((prev) => {
      // Avoid duplicate mistake entries
      if (prev.some((m) => m.questionId === questionId)) return prev;
      return [
        ...prev,
        {
          questionId,
          subjectCode: subjectId.toUpperCase(),
          userAnswer,
          timestamp: Date.now(),
        },
      ];
    });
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

    // Update study time statistics
    const todayStr = new Date().toISOString().split('T')[0];
    const dailyActKey = 'cpa-daily-activity';
    try {
      const localAct = localStorage.getItem(dailyActKey);
      const activity = localAct ? JSON.parse(localAct) : [];
      const index = activity.findIndex((a: any) => a.date === todayStr);
      const minutesSpent = Math.ceil(timeSpent / 60);
      const questionsSolved = Object.keys(selectedAnswers).length;

      if (index !== -1) {
        activity[index].minutes += minutesSpent;
        activity[index].questionsSolved += questionsSolved;
      } else {
        activity.push({
          date: todayStr,
          minutes: minutesSpent,
          questionsSolved,
        });
      }
      localStorage.setItem(dailyActKey, JSON.stringify(activity));

      // Update generic stats
      const statsKey = 'cpa-user-stats';
      const localStats = localStorage.getItem(statsKey);
      const stats = localStats ? JSON.parse(localStats) : {
        streak: 1,
        lastActiveDate: todayStr,
        totalStudyTime: 0,
        totalQuestionsAttempted: 0,
        totalCorrectQuestions: 0
      };

      stats.totalStudyTime += minutesSpent;
      stats.totalQuestionsAttempted += questionsSolved;
      stats.totalCorrectQuestions += finalScore;

      // Handle streaks
      if (stats.lastActiveDate !== todayStr) {
        if (stats.lastActiveDate) {
          const lastDate = new Date(stats.lastActiveDate);
          const diff = Math.floor((new Date(todayStr).getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
          if (diff === 1) {
            stats.streak += 1;
          } else if (diff > 1) {
            stats.streak = 1;
          }
        } else {
          stats.streak = 1;
        }
        stats.lastActiveDate = todayStr;
      }
      localStorage.setItem(statsKey, JSON.stringify(stats));

    } catch (e) {
      console.error("Error writing activity logs", e);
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
