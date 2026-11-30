declare module 'virtual:site-data' {
  import type { Question } from '../types';
  export const STATS: {
    questions: number;
    questionsBySubject: Record<string, number>;
    flashcards: number;
    lightning: number;
    glossary: number;
  };
  /** Short questions that fit a phone screen, for the landing page's "try one". */
  export const SAMPLE_QUESTIONS: Question[];
}
