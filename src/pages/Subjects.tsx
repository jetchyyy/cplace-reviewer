import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Award,
  Play,
  ArrowRight,
  TrendingUp,
  FileText,
  Clock,
  Activity,
  Star
} from 'lucide-react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { FreeQuestionsHint } from '../components/plan/FreeQuestionsHint';
import subjectsData from '../data/subjects.json';
import { subjectsOf, useTrack } from '../lib/tracks';
import farData from '../data/quizzes/far.json';
import afarData from '../data/quizzes/afar.json';
import audData from '../data/quizzes/aud.json';
import taxData from '../data/quizzes/tax.json';
import rfbtData from '../data/quizzes/rfbt.json';
import masData from '../data/quizzes/mas.json';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { QUESTION_TYPE_LABELS, QuestionTypeFilter, filterByQuestionType } from '../lib/questionCategory';
import { Subject, QuizSession, Question } from '../types';

const questionsMap: Record<string, Question[]> = {
  far: farData as Question[],
  afar: afarData as Question[],
  aud: audData as Question[],
  tax: taxData as Question[],
  rfbt: rfbtData as Question[],
  mas: masData as Question[],
};

const QUESTION_TYPES: QuestionTypeFilter[] = ['all', 'theory', 'problem'];

export const Subjects: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [questionType, setQuestionType] = useLocalStorage<QuestionTypeFilter>('cpa-question-type', 'all');
  const [subjectProgress, setSubjectProgress] = useState<Record<string, { progress: number; avgScore: number }>>({});
  const track = useTrack();
  const trackSubjects = subjectsOf(track);

  useEffect(() => {
    // Read from search params
    const code = searchParams.get('code');
    if (code) {
      const match = subjectsData.find(s => s.id === code);
      if (match) setSelectedSubject(match as Subject);
    } else {
      setSelectedSubject(null);
    }

    // Load progress from history
    try {
      const storedHistory = localStorage.getItem('cpa-quiz-history');
      if (storedHistory) {
        const history: QuizSession[] = JSON.parse(storedHistory);
        const progressMap: Record<string, { progress: number; avgScore: number }> = {};
        
        subjectsData.forEach(sub => {
          const subHistory = history.filter(h => h.subjectId === sub.code);
          const avgScore = subHistory.length > 0
            ? subHistory.reduce((acc, h) => acc + (h.score / h.questions.length) * 100, 0) / subHistory.length
            : 0;
          const progress = subHistory.length > 0 ? Math.min(subHistory.length * 10, 100) : 0;
          
          progressMap[sub.code] = { progress, avgScore };
        });

        setSubjectProgress(progressMap);
      }
    } catch (e) {
      console.error("Error reading progress", e);
    }
  }, [searchParams]);

  // Navigate back to overview grid
  const handleBack = () => {
    navigate('/subjects');
  };

  const handleStartPractice = (code: string) => {
    navigate(`/practice?subject=${code.toLowerCase()}${questionType !== 'all' ? `&type=${questionType}` : ''}`);
  };

  const handleStartQuiz = (code: string) => {
    navigate(`/quiz?subject=${code.toLowerCase()}${questionType !== 'all' ? `&type=${questionType}` : ''}`);
  };

  const handleStartFlashcards = (code: string) => {
    navigate(`/flashcards?subject=${code.toUpperCase()}`);
  };

  // If no subject is selected, render the main grid list of subjects
  if (!selectedSubject) {
    return (
      <PageWrapper>
        <Breadcrumb items={[{ label: 'Subjects' }]} />

        <div className="text-left mb-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display font-extrabold text-2xl md:text-3xl text-slate-900 dark:text-white leading-tight">
              {track.id === 'cpa' ? 'CPALE Subjects' : `${track.name} (${track.short})`}
            </h2>
            <FreeQuestionsHint />
          </div>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed max-w-xl">
            {track.id === 'cpa'
              ? 'Select an accountancy subject to review its detailed syllabus coverage, estimate study schedules, practice MCQ sets, and flip index flashcards.'
              : `Review the ${track.short} syllabus coverage, practice MCQ sets, and flip index flashcards.`}
          </p>
        </div>

        {/* Subjects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trackSubjects.map((subject) => {
            const prog = subjectProgress[subject.code] || { progress: 0, avgScore: 0 };
            return (
              <Card
                key={subject.id}
                hoverable
                onClick={() => navigate(`/subjects?code=${subject.id}`)}
                className="flex flex-col h-full border-t-4 border-t-blue-600 overflow-hidden"
              >
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                      {subject.code}
                    </span>
                    <span className="text-[10px] font-extrabold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/20 px-2 py-0.5 rounded">
                      {subject.difficulty}
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 mb-1 leading-snug">
                    {subject.name}
                  </h3>
                  <p className="text-xs text-slate-400 font-bold mb-4">Duration: {subject.studyTime}</p>
                  
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-6 flex-1">
                    {subject.description}
                  </p>

                  <div className="space-y-3 pt-4 border-t border-slate-50 dark:border-slate-800/60">
                    <div>
                      <div className="flex justify-between text-[10px] font-bold text-slate-400 mb-1 uppercase">
                        <span>Progress</span>
                        <span>{prog.progress}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-full"
                          style={{ width: `${prog.progress}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-slate-400">Average Score</span>
                      <span className="text-slate-700 dark:text-slate-300">
                        {prog.avgScore > 0 ? `${prog.avgScore.toFixed(0)}%` : 'No attempts'}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </PageWrapper>
    );
  }

  // Otherwise, render detailed page for selected subject
  const currentProg = subjectProgress[selectedSubject.code] || { progress: 0, avgScore: 0 };

  return (
    <PageWrapper>
      <Breadcrumb
        items={[
          { label: 'Subjects', to: '/subjects' },
          { label: selectedSubject.name }
        ]}
      />

      {/* Detail Layout Header */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Details (Left 2 columns) */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6 md:p-8">
            <div className="flex justify-between items-start gap-4 mb-4">
              <div>
                <span className="text-xs font-bold text-blue-600 bg-blue-50 dark:bg-blue-950/20 px-3 py-1 rounded-full uppercase">
                  {selectedSubject.code} COURSE
                </span>
                <h2 className="font-display font-black text-2xl md:text-3xl text-slate-800 dark:text-slate-100 mt-3">
                  {selectedSubject.name}
                </h2>
              </div>
              <span className="text-xs font-extrabold px-3 py-1 rounded bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 select-none">
                Difficulty: {selectedSubject.difficulty}
              </span>
            </div>

            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
              {selectedSubject.description}
            </p>

            <div className="grid grid-cols-3 gap-4 py-4 border-t border-b border-slate-100 dark:border-slate-800 mb-6">
              <div className="text-center">
                <span className="block text-[10px] text-slate-400 font-bold uppercase">Estimated Time</span>
                <span className="text-sm font-extrabold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1 mt-1">
                  <Clock className="w-4 h-4 text-blue-500" />
                  {selectedSubject.studyTime}
                </span>
              </div>
              <div className="text-center border-l border-r border-slate-100 dark:border-slate-800">
                <span className="block text-[10px] text-slate-400 font-bold uppercase">Syllabus Topics</span>
                <span className="text-sm font-extrabold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1 mt-1">
                  <FileText className="w-4 h-4 text-teal-500" />
                  {selectedSubject.coverage.length} Areas
                </span>
              </div>
              <div className="text-center">
                <span className="block text-[10px] text-slate-400 font-bold uppercase">Subject Grade</span>
                <span className="text-sm font-extrabold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1 mt-1">
                  <Star className="w-4 h-4 text-amber-500" />
                  {currentProg.avgScore > 0 ? `${currentProg.avgScore.toFixed(0)}%` : 'N/A'}
                </span>
              </div>
            </div>

            {/* Syllabus Coverage Check List */}
            <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-600" />
              Syllabus & Exam Coverage
            </h3>
            <p className="-mt-2 mb-4 text-xs text-slate-500 dark:text-slate-400">
              Study one topic at a time: Study opens its notes, Practice drills its questions, Play opens every game on that topic.
            </p>
            
            <ul className="space-y-3.5 pl-1">
              {selectedSubject.coverage.map((item, idx) => {
                const count = filterByQuestionType(questionsMap[selectedSubject.id] ?? [], questionType).filter((q) => q.topic === item).length;
                const params = new URLSearchParams({ subject: selectedSubject.id, type: questionType, topic: item }).toString();
                const playParams = new URLSearchParams({ subject: selectedSubject.code, type: questionType, topic: item }).toString();
                return (
                  <li key={idx} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <span className="flex items-center justify-center w-5 h-5 rounded-full bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 font-bold shrink-0 text-[10px]">
                        {idx + 1}
                      </span>
                      <span className="pt-0.5">
                        {item}
                        <span className="ml-1.5 text-slate-500 dark:text-slate-400">· {count} question{count === 1 ? '' : 's'}</span>
                      </span>
                    </div>
                    <div className="flex gap-2 pl-8 sm:pl-0 shrink-0">
                      <button
                        onClick={() => navigate(`/resources?${new URLSearchParams({ tab: 'topics', subject: selectedSubject.code, topic: item }).toString()}`)}
                        className="min-h-[36px] px-3 rounded-lg text-[11px] font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-500"
                        aria-label={`Study notes for ${item}`}
                      >
                        Study
                      </button>
                      <button
                        onClick={() => navigate(`/practice?${params}`)}
                        disabled={count === 0}
                        className="min-h-[36px] px-3 rounded-lg text-[11px] font-semibold bg-slate-900 text-slate-50 dark:bg-blue-500 dark:text-slate-900 disabled:opacity-40"
                        aria-label={`Practice ${item}`}
                      >
                        Practice
                      </button>
                      <button
                        onClick={() => navigate(`/play?${playParams}`)}
                        className="min-h-[36px] px-3 rounded-lg text-[11px] font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-500"
                        aria-label={`Play games on ${item}`}
                      >
                        Play
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>
        </div>

        {/* Sidebar Actions Column */}
        <div className="space-y-6">
          
          {/* Quick study widgets */}
          <Card className="p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <h4 className="font-display font-bold text-sm text-slate-800 dark:text-slate-100 uppercase tracking-wider">
                Study Actions
              </h4>
              <FreeQuestionsHint />
            </div>

            {/* Question type: theory vs problem solving */}
            <div className="space-y-2">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                Question Type
              </span>
              <div role="radiogroup" aria-label="Question type" className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                {QUESTION_TYPES.map((t) => {
                  const pool = questionsMap[selectedSubject.id] ?? [];
                  const count = filterByQuestionType(pool, t).length;
                  const active = questionType === t;
                  return (
                    <button
                      key={t}
                      role="radio"
                      aria-checked={active}
                      disabled={count === 0}
                      onClick={() => setQuestionType(t)}
                      className={`px-1.5 py-2 rounded-lg text-[11px] font-semibold leading-tight transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                        active
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-sm ring-1 ring-blue-500/40'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      {QUESTION_TYPE_LABELS[t]}
                      <span className="block text-[10px] font-medium text-slate-500 dark:text-slate-400">{count} Qs</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Launch Practice */}
            <div className="space-y-2">
              <Button
                variant="primary"
                onClick={() => handleStartPractice(selectedSubject.id)}
                fullWidth
              >
                <Play className="w-4 h-4 mr-2" />
                Practice MCQ Mode
              </Button>
              <p className="text-[10px] text-slate-400 font-medium text-center">
                Instant answer feedback & detailed calculations.
              </p>
            </div>

            {/* Launch Quiz */}
            <div className="space-y-2">
              <Button
                variant="secondary"
                onClick={() => handleStartQuiz(selectedSubject.id)}
                fullWidth
                className="bg-teal-50 hover:bg-teal-100 dark:bg-teal-950/15 dark:hover:bg-teal-950/30 text-teal-600 border border-teal-200/50"
              >
                <Activity className="w-4 h-4 mr-2" />
                Start Graded Quiz
              </Button>
              <p className="text-[10px] text-slate-400 font-medium text-center">
                Timed {Math.min(10, filterByQuestionType(questionsMap[selectedSubject.id] ?? [], questionType).length || 10)}-item quiz, score reports, logged stats.
              </p>
            </div>

            {/* Launch Flashcards */}
            <div className="space-y-2">
              <Button
                variant="ghost"
                onClick={() => handleStartFlashcards(selectedSubject.code)}
                fullWidth
                className="border border-slate-200 dark:border-slate-800 text-slate-600 hover:bg-slate-50 dark:text-slate-300"
              >
                <Award className="w-4 h-4 mr-2" />
                Study Flashcards
              </Button>
              <p className="text-[10px] text-slate-400 font-medium text-center">
                Flip card memory drills & accounting definitions.
              </p>
            </div>
          </Card>

          {/* Current progress detail */}
          <Card className="p-5">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
              Study Progress
            </h4>
            <div className="flex justify-between text-xs font-bold mb-1">
              <span className="text-slate-400">Completion</span>
              <span className="text-slate-700 dark:text-slate-200">{currentProg.progress}%</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-4">
              <div
                className="h-full bg-blue-600 rounded-full"
                style={{ width: `${currentProg.progress}%` }}
              />
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBack}
              fullWidth
              className="text-slate-400 hover:text-slate-600 text-xs mt-2"
            >
              Back to subjects list
            </Button>
          </Card>

        </div>

      </div>
    </PageWrapper>
  );
};
export default Subjects;
