import { useSearchParams } from 'react-router-dom';
import { SUBJECT_CODES, type SubjectCode } from '../types';
import { parseQuestionType, type QuestionTypeFilter } from '../lib/questionCategory';
import { useLocalStorage } from './useLocalStorage';

export type PlaySubject = SubjectCode | 'ALL';

/** Subject and question-type filters for the Play area, kept in the URL (?subject=TAX&type=theory). */
export function usePlayFilters() {
  const [params, setParams] = useSearchParams();
  const [savedType, setSavedType] = useLocalStorage<QuestionTypeFilter>('cpa-question-type', 'all');

  const rawSubject = (params.get('subject') ?? 'ALL').toUpperCase();
  const subject: PlaySubject = (SUBJECT_CODES as string[]).includes(rawSubject) ? (rawSubject as SubjectCode) : 'ALL';
  const type = params.has('type') ? parseQuestionType(params.get('type')) : savedType;

  const setFilters = (next: { subject?: PlaySubject; type?: QuestionTypeFilter }) => {
    const s = next.subject ?? subject;
    const t = next.type ?? type;
    if (next.type) setSavedType(next.type);
    setParams({ subject: s, type: t }, { replace: true });
  };

  const query = `?subject=${subject}&type=${type}`;
  return { subject, type, setFilters, query };
}
