/** CPA board subjects, then one subject per technician certification (see lib/tracks.ts). */
export type SubjectCode = 'FAR' | 'AFAR' | 'AUD' | 'TAX' | 'RFBT' | 'MAS' | 'CTT' | 'CTB' | 'CB' | 'CAT';
export const SUBJECT_CODES: SubjectCode[] = ['FAR', 'AFAR', 'AUD', 'TAX', 'RFBT', 'MAS', 'CTT', 'CTB', 'CB', 'CAT'];

/** Theory = concepts and rules; problem = computations, entries and adjustments. */
export type QuestionCategory = 'theory' | 'problem';

export interface Question {
  id: string;
  question: string;
  options: string[];
  answer: number; // Index 0-3 (A, B, C, D)
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  topic: string;
  reference: string; // E.g., "PFRS 15", "NIRC Sec. 24"
  category: QuestionCategory;
}

export interface Subject {
  id: string;
  name: string;
  code: string; // E.g., "FAR", "AFAR", "AUD", "TAX", "RFBT", "MAS"
  difficulty: 'Medium' | 'Hard';
  studyTime: string; // E.g., "120 Hours"
  coverage: string[];
  description: string;
  iconName: string;
}

export interface QuizSession {
  id: string;
  subjectId: string;
  isMock: boolean;
  questions: Question[];
  userAnswers: Record<number, number>; // questionIndex -> selectedOptionIndex
  score: number;
  timeSpent: number; // in seconds
  totalTime: number; // in seconds (for mock/timed)
  timestamp: number;
  isCompleted: boolean;
}

export interface Bookmark {
  questionId: string;
  subjectCode: string;
  timestamp: number;
}

export interface Mistake {
  questionId: string;
  subjectCode: string;
  userAnswer: number;
  timestamp: number;
}

export interface Flashcard {
  id: string;
  subjectCode: string;
  question: string;
  answer: string;
  topic: string;
}

export interface Formula {
  id: string;
  subjectCode: string;
  name: string;
  equation: string;
  variables: string[];
  explanation: string;
  example: string;
}

export interface StudySettings {
  theme: 'light' | 'dark';
  dailyGoalMinutes: number;
  defaultTimer: number; // in minutes (0 means untimed)
  questionDifficulty: 'all' | 'easy' | 'medium' | 'hard';
}

export interface DailyActivity {
  date: string; // YYYY-MM-DD
  minutes: number;
  questionsSolved: number;
}
export interface UserStats {
  streak: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  totalStudyTime: number; // in minutes
  totalQuestionsAttempted: number;
  totalCorrectQuestions: number;
}
export interface MockExamResult {
  id: string;
  subjectCode: string; // or "ALL" for full board
  score: number;
  totalQuestions: number;
  passingPercentage: number;
  timeSpent: number;
  timestamp: number;
}

export interface GlossaryEntry {
  id: string; // gl-far-001
  subjectCode: SubjectCode;
  answer: string; // one word, A-Z, 3-10 letters
  clue: string;
  meaning: string;
  reference: string;
  /** Official syllabus topic (one of the subject's coverage strings). */
  topic?: string;
}

export interface LightningItem {
  id: string; // lt-tax-001
  subjectCode: SubjectCode;
  statement: string;
  isTrue: boolean;
  correction: string;
  reference: string;
  /** Official syllabus topic (one of the subject's coverage strings). */
  topic?: string;
}
