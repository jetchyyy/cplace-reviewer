import { useSearchParams } from 'react-router-dom';
import { SUBJECT_CODES, type SubjectCode } from '../types';
import { parseQuestionType, type QuestionTypeFilter } from '../lib/questionCategory';
import { parseTopic, playQuery } from '../lib/topics';
import { useLocalStorage } from './useLocalStorage';

export type PlaySubject = SubjectCode | 'ALL';

/**
 * Subject, question-type and optional topic filters for the Play area, kept in the URL
 * (?subject=TAX&type=theory&topic=...). A topic only applies when a subject is chosen.
 */
export function usePlayFilters() {
  const [params, setParams] = useSearchParams();
  const [savedType, setSavedType] = useLocalStorage<QuestionTypeFilter>('cpa-question-type', 'all');

  const rawSubject = (params.get('subject') ?? 'ALL').toUpperCase();
  const subject: PlaySubject = (SUBJECT_CODES as string[]).includes(rawSubject) ? (rawSubject as SubjectCode) : 'ALL';
  const type = params.has('type') ? parseQuestionType(params.get('type')) : savedType;
  const topic = parseTopic(subject, params.get('topic'));

  const setFilters = (next: { subject?: PlaySubject; type?: QuestionTypeFilter; topic?: string | null }) => {
    const s = next.subject ?? subject;
    const t = next.type ?? type;
    // changing subject clears the topic; otherwise keep it unless explicitly set
    const tp = next.subject !== undefined && next.subject !== subject ? null : next.topic !== undefined ? next.topic : topic;
    if (next.type) setSavedType(next.type);
    setParams(new URLSearchParams(playQuery({ subject: s, type: t, topic: parseTopic(s, tp) }).slice(1)), { replace: true });
  };

  const query = playQuery({ subject, type, topic });
  return { subject, type, topic, setFilters, query };
}
