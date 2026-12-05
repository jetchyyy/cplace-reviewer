import type { Question, SubjectCode } from '../types';
import { SUBJECT_CODES } from '../types';
import { filterByQuestionType, type QuestionTypeFilter } from '../lib/questionCategory';
import far from './quizzes/far.json';
import afar from './quizzes/afar.json';
import aud from './quizzes/aud.json';
import tax from './quizzes/tax.json';
import rfbt from './quizzes/rfbt.json';
import mas from './quizzes/mas.json';
import ctt from './quizzes/ctt.json';
import ctb from './quizzes/ctb.json';
import cb from './quizzes/cb.json';
import cat from './quizzes/cat.json';

export const QUESTIONS_BY_SUBJECT: Record<SubjectCode, Question[]> = {
  FAR: far as Question[],
  AFAR: afar as Question[],
  AUD: aud as Question[],
  TAX: tax as Question[],
  RFBT: rfbt as Question[],
  MAS: mas as Question[],
  CTT: ctt as Question[],
  CTB: ctb as Question[],
  CB: cb as Question[],
  CAT: cat as Question[],
};

/**
 * Questions for a subject (or all of `scope`, the user's track subjects), question type
 * and, optionally, one syllabus topic.
 */
export function getPool(
  subject: SubjectCode | 'ALL',
  type: QuestionTypeFilter,
  topic: string | null = null,
  scope: SubjectCode[] = SUBJECT_CODES,
): Question[] {
  const base = subject === 'ALL' ? scope.flatMap((s) => QUESTIONS_BY_SUBJECT[s]) : QUESTIONS_BY_SUBJECT[subject] ?? [];
  const typed = filterByQuestionType(base, type);
  return topic ? typed.filter((q) => q.topic === topic) : typed;
}

export function subjectOf(questionId: string): SubjectCode {
  return questionId.split('-')[0].toUpperCase() as SubjectCode;
}

export function findQuestion(questionId: string): Question | undefined {
  return QUESTIONS_BY_SUBJECT[subjectOf(questionId)]?.find((q) => q.id === questionId);
}
