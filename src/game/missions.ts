import type { QuestionCategory, SubjectCode } from '../types';
import { SUBJECT_CODES } from '../types';
import { pick, seededRandom, shuffleWith } from './random';

export type { SubjectCode };
export type GameId = 'run' | 'swipe' | 'match' | 'lightning' | 'crossword' | 'snl' | 'pet' | 'boss' | 'daily' | 'journal' | 'hangman' | 'spot';

export type GameEvent =
  | { type: 'answer'; subject: SubjectCode; category: QuestionCategory; correct: boolean; combo: number; source: GameId | 'practice' | 'quiz' | 'mock' }
  | { type: 'run_complete'; correct: number; total: number }
  | { type: 'match_complete'; subject: SubjectCode | 'ALL'; seconds: number; pairs?: number }
  | { type: 'lightning_complete'; subject: SubjectCode | 'ALL'; score: number }
  | { type: 'crossword_complete'; subject: SubjectCode | 'ALL'; hints: number }
  | { type: 'snl_win' }
  | { type: 'swipe_review'; gotIt: boolean }
  /** A subject boss was beaten in Boss Battle. */
  | { type: 'boss_win'; subject: SubjectCode | 'ALL' }
  /** Today's Daily Challenge was finished; `date` is the local YYYY-MM-DD it was played for. */
  | { type: 'daily_complete'; date: string; score: number; total: number }
  /** A round of a puzzle game (Journal Entry Builder, Term Hangman, Spot the Error) ended. */
  | { type: 'puzzle_complete'; game: 'journal' | 'hangman' | 'spot'; correct: number; total: number }
  /**
   * The player left a round before finishing it. Pays XP and coins for what they got right
   * (and coins for what they answered) without counting as a finished round for missions,
   * badges or best scores.
   */
  | { type: 'round_exit'; game: RoundExitGame; answered: number; correct: number };

export type RoundExitGame = 'journal' | 'hangman' | 'spot' | 'lightning' | 'match' | 'crossword';

export interface Mission {
  id: string;
  templateId: string;
  label: string;
  target: number;
  progress: number;
  reward: number;
  done: boolean;
  /** Subject the mission is about, for subject templates. */
  subject?: SubjectCode;
}

interface Template {
  id: string;
  label: (s: SubjectCode) => string;
  target: number;
  reward: number;
  perSubject: boolean;
  /** How much this event advances the mission (0 = no match). */
  counts: (e: GameEvent, s: SubjectCode) => number;
}

const TEMPLATES: Template[] = [
  { id: 'theory', perSubject: true, target: 5, reward: 50, label: (s) => `Clear 5 ${s} theory questions`,
    counts: (e, s) => (e.type === 'answer' && e.correct && e.subject === s && e.category === 'theory' ? 1 : 0) },
  { id: 'problem', perSubject: true, target: 3, reward: 60, label: (s) => `Solve 3 ${s} problems`,
    counts: (e, s) => (e.type === 'answer' && e.correct && e.subject === s && e.category === 'problem' ? 1 : 0) },
  { id: 'correct10', perSubject: false, target: 10, reward: 40, label: () => 'Answer 10 questions correctly',
    counts: (e) => (e.type === 'answer' && e.correct ? 1 : 0) },
  { id: 'combo5', perSubject: false, target: 1, reward: 50, label: () => 'Get a 5-answer combo',
    counts: (e) => (e.type === 'answer' && e.correct && e.combo >= 5 ? 1 : 0) },
  { id: 'crossword', perSubject: false, target: 1, reward: 60, label: () => 'Finish a crossword',
    counts: (e) => (e.type === 'crossword_complete' ? 1 : 0) },
  { id: 'snl', perSubject: false, target: 1, reward: 80, label: () => 'Win a Snakes & Ladders game',
    counts: (e) => (e.type === 'snl_win' ? 1 : 0) },
  { id: 'lightning15', perSubject: false, target: 1, reward: 60, label: () => 'Score 15+ in Lightning',
    counts: (e) => (e.type === 'lightning_complete' && e.score >= 15 ? 1 : 0) },
  { id: 'match', perSubject: false, target: 1, reward: 40, label: () => 'Complete a Match round',
    counts: (e) => (e.type === 'match_complete' ? 1 : 0) },
  { id: 'swipe15', perSubject: false, target: 15, reward: 40, label: () => 'Review 15 swipe cards',
    counts: (e) => (e.type === 'swipe_review' ? 1 : 0) },
  { id: 'run', perSubject: false, target: 1, reward: 40, label: () => 'Finish a Quick Run',
    counts: (e) => (e.type === 'run_complete' ? 1 : 0) },
];

const byId = new Map(TEMPLATES.map((t) => [t.id, t]));

function makeMission(date: string, t: Template, s: SubjectCode): Mission {
  return {
    id: `${date}:${t.id}`,
    templateId: t.id,
    label: t.label(s),
    target: t.target,
    progress: 0,
    reward: t.reward,
    done: false,
    ...(t.perSubject ? { subject: s } : {}),
  };
}

/** Three missions for a day: one subject mission (on the weakest subject if known) and two others. */
export function generateDailyMissions(date: string, weakSubject: SubjectCode | null, scope: SubjectCode[] = CPA_SUBJECTS): Mission[] {
  const rng = seededRandom(`missions:${date}:${weakSubject ?? ''}`);
  const subject = weakSubject && scope.includes(weakSubject) ? weakSubject : pick(rng, scope);
  const subjectTpl = pick(rng, TEMPLATES.filter((t) => t.perSubject));
  const others = shuffleWith(rng, TEMPLATES.filter((t) => !t.perSubject)).slice(0, 2);
  return [subjectTpl, ...others].map((t) => makeMission(date, t, subject));
}

export function advanceMissions(missions: Mission[], event: GameEvent): Mission[] {
  return missions.map((m) => {
    const t = byId.get(m.templateId);
    if (!t || m.done) return m;
    const n = t.counts(event, m.subject ?? 'FAR');
    if (!n) return m;
    const progress = Math.min(m.target, m.progress + n);
    return { ...m, progress, done: progress >= m.target };
  });
}

/** The CPA board subjects: the default scope for users who haven't picked a certification. */
const CPA_SUBJECTS = SUBJECT_CODES.slice(0, 6);

/** Weakest subject among `scope` (the user's track subjects). */
export function weakestSubject(
  history: { subjectId: string; score: number; questions: unknown[] }[],
  mistakes: { subjectCode: string }[],
  scope: SubjectCode[] = CPA_SUBJECTS,
): SubjectCode | null {
  const isSubject = (s: string): s is SubjectCode => (scope as string[]).includes(s);
  const mistakeCount = new Map<SubjectCode, number>();
  for (const m of mistakes) if (isSubject(m.subjectCode)) mistakeCount.set(m.subjectCode, (mistakeCount.get(m.subjectCode) ?? 0) + 1);

  const totals = new Map<SubjectCode, { score: number; n: number }>();
  for (const h of history) {
    const code = String(h.subjectId).toUpperCase();
    if (!isSubject(code) || !Array.isArray(h.questions) || h.questions.length === 0) continue;
    const t = totals.get(code) ?? { score: 0, n: 0 };
    totals.set(code, { score: t.score + (Number(h.score) || 0), n: t.n + h.questions.length });
  }

  let best: SubjectCode | null = null;
  let bestAcc = Infinity;
  for (const [code, t] of totals) {
    const acc = t.score / t.n;
    if (acc < bestAcc || (acc === bestAcc && best && (mistakeCount.get(code) ?? 0) > (mistakeCount.get(best) ?? 0))) {
      best = code;
      bestAcc = acc;
    }
  }
  if (best) return best;

  let most: SubjectCode | null = null;
  for (const [code, n] of mistakeCount) if (!most || n > (mistakeCount.get(most) ?? 0)) most = code;
  return most;
}
