import subjectsData from '../data/subjects.json';
import type { SubjectCode } from '../types';
import type { QuestionTypeFilter } from './questionCategory';

const COVERAGE: Record<string, string[]> = Object.fromEntries(
  (subjectsData as { code: string; coverage: string[] }[]).map((s) => [s.code, s.coverage]),
);

/** Official syllabus topics for a subject (empty for "All subjects"). */
export function topicsFor(subject: SubjectCode | 'ALL'): string[] {
  return subject === 'ALL' ? [] : COVERAGE[subject] ?? [];
}

/** A topic from the URL, kept only if it belongs to the subject. */
export function parseTopic(subject: SubjectCode | 'ALL', raw: string | null): string | null {
  if (!raw) return null;
  return topicsFor(subject).includes(raw) ? raw : null;
}

/** Items in the topic, or all items when no topic is chosen. */
export function byTopic<T extends { topic?: string }>(items: T[], topic: string | null): T[] {
  return topic ? items.filter((i) => i.topic === topic) : items;
}

/** Query string for Play links: ?subject=..&type=..[&topic=..] (topic URL-encoded). */
export function playQuery(f: { subject: SubjectCode | 'ALL'; type: QuestionTypeFilter; topic: string | null }): string {
  const p = new URLSearchParams({ subject: f.subject, type: f.type });
  if (f.topic) p.set('topic', f.topic);
  return `?${p.toString()}`;
}
