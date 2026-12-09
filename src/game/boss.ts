import type { QuestionCategory, SubjectCode } from '../types';

export type BossSubject = SubjectCode | 'ALL';

export type BossArchetype = 'scales' | 'hydra' | 'eye' | 'seal' | 'gavel' | 'gear' | 'crown';

export interface BossProfile {
  subject: BossSubject | 'DEFAULT';
  name: string;
  title: string;
  maxHp: number;
  archetype: BossArchetype;
  taunt: string;
  enragedTaunt: string;
}

export type BattleOutcome = 'ongoing' | 'victory' | 'defeat';

export interface BossBattleState {
  boss: BossProfile;
  bossHp: number;
  hearts: number;
  maxHearts: number;
  combo: number;
  bestCombo: number;
  correctCount: number;
  answeredCount: number;
  totalDamage: number;
  enraged: boolean;
  outcome: BattleOutcome;
}

export interface TurnResolution {
  state: BossBattleState;
  damageDealt: number;
  heartLost: boolean;
  enteredEnraged: boolean;
  resistedByEnrage: boolean;
}

export const BOSS_MAX_HP = 100;
export const PLAYER_MAX_HEARTS = 3;
export const THEORY_BASE_DAMAGE = 15;
export const PROBLEM_BASE_DAMAGE = 25;
export const COMBO_STEP_DAMAGE = 5;
export const MAX_COMBO_BONUS = 20;
export const ENRAGED_THRESHOLD = 0.3;
export const ENRAGED_DAMAGE_MULTIPLIER = 0.7;

export const BOSSES: Record<BossSubject, BossProfile> = {
  ALL: {
    subject: 'ALL',
    name: 'The Board Exam',
    title: 'Final Reckoning · All Subjects',
    maxHp: BOSS_MAX_HP,
    archetype: 'crown',
    taunt: 'Every subject. Zero mercy. Prove you belong on the roll.',
    enragedTaunt: 'Final stretch! The Board Exam hardens its armor.',
  },
  FAR: {
    subject: 'FAR',
    name: 'The Unbalanced Ledger',
    title: 'Guardian of Financial Reporting',
    maxHp: BOSS_MAX_HP,
    archetype: 'scales',
    taunt: 'Debits and credits refuse to agree until you force them.',
    enragedTaunt: 'Suspicious suspense accounts shield the Ledger!',
  },
  AFAR: {
    subject: 'AFAR',
    name: 'The Consolidation Hydra',
    title: 'Many-Headed Merger Fiend',
    maxHp: BOSS_MAX_HP,
    archetype: 'hydra',
    taunt: 'Eliminate one intercompany entry and two more appear.',
    enragedTaunt: 'Non-controlling interests surge to guard the Hydra!',
  },
  AUD: {
    subject: 'AUD',
    name: 'The Material Misstatement',
    title: 'Phantom of Unqualified Opinions',
    maxHp: BOSS_MAX_HP,
    archetype: 'eye',
    taunt: 'Hidden in the footnotes. Can your audit procedures catch it?',
    enragedTaunt: 'Control risk spikes! Every hit meets stiffer resistance.',
  },
  TAX: {
    subject: 'TAX',
    name: 'The Audit Notice',
    title: 'Harbinger of BIR Assessments',
    maxHp: BOSS_MAX_HP,
    archetype: 'seal',
    taunt: 'Surcharges and compromise penalties await every slip.',
    enragedTaunt: 'Final Assessment Notice issued! Armor reinforced.',
  },
  RFBT: {
    subject: 'RFBT',
    name: 'The Breach of Contract',
    title: 'Enforcer of Obligations & Laws',
    maxHp: BOSS_MAX_HP,
    archetype: 'gavel',
    taunt: 'Cite the right provision or suffer liquidated damages.',
    enragedTaunt: 'Objection sustained! The Breach braces for impact.',
  },
  MAS: {
    subject: 'MAS',
    name: 'The Variance Beast',
    title: 'Devourer of Cost Budgets',
    maxHp: BOSS_MAX_HP,
    archetype: 'gear',
    taunt: 'Unfavorable variances multiply with every wrong estimate.',
    enragedTaunt: 'Overhead spikes! The Beast fortifies its margins.',
  },
  CTT: {
    subject: 'CTT',
    name: 'The Withholding Specter',
    title: 'Keeper of Tax Returns',
    maxHp: BOSS_MAX_HP,
    archetype: 'seal',
    taunt: 'Every filing deadline draws closer.',
    enragedTaunt: 'Late-filing penalties harden the Specter!',
  },
  CTB: {
    subject: 'CTB',
    name: 'The Trial Balance Golem',
    title: 'Sentinel of Double-Entry Books',
    maxHp: BOSS_MAX_HP,
    archetype: 'scales',
    taunt: 'One transposed digit and the whole column crumbles.',
    enragedTaunt: 'The Golem locks its columns against your strikes!',
  },
  CB: {
    subject: 'CB',
    name: 'The Unreconciled Journal',
    title: 'Warden of Adjusting Entries',
    maxHp: BOSS_MAX_HP,
    archetype: 'scales',
    taunt: 'Outstanding checks and deposits in transit cloud the ledger.',
    enragedTaunt: 'Cutoff errors thicken the Journal’s defenses!',
  },
  CAT: {
    subject: 'CAT',
    name: 'The Closing Entry Warden',
    title: 'Arbiter of Accounting Technicians',
    maxHp: BOSS_MAX_HP,
    archetype: 'gear',
    taunt: 'Zero out the nominal accounts before time runs dry.',
    enragedTaunt: 'Post-closing armor engages! Strikes deal less damage.',
  },
};

export const FALLBACK_BOSS: BossProfile = {
  subject: 'DEFAULT',
  name: 'The Exam Sentinel',
  title: 'Keeper of the Syllabus',
  maxHp: BOSS_MAX_HP,
  archetype: 'crown',
  taunt: 'Answer cleanly to break its guard.',
  enragedTaunt: 'The Sentinel enters a frenzy and braces for impact!',
};

/** Pick the boss profile for a subject code or 'ALL', with a safe fallback. */
export function getBossForSubject(subject: string): BossProfile {
  const key = subject.toUpperCase() as BossSubject;
  return Object.prototype.hasOwnProperty.call(BOSSES, key) ? BOSSES[key] : FALLBACK_BOSS;
}

/** Boss enters enraged phase strictly under 30% HP while still alive. */
export function isBossEnraged(hp: number, maxHp: number): boolean {
  return hp > 0 && maxHp > 0 && hp < maxHp * ENRAGED_THRESHOLD;
}

/**
 * Compute damage dealt by a correct answer.
 * Base: 15 (theory) or 25 (problem), +5 per combo step above 1 (capped at +20).
 * While enraged, incoming damage is reduced by 30% (rounded, minimum 1).
 */
export function calculateDamage(category: QuestionCategory, combo: number, enraged: boolean): number {
  const base = category === 'problem' ? PROBLEM_BASE_DAMAGE : THEORY_BASE_DAMAGE;
  const comboSteps = Math.max(0, combo - 1);
  const bonus = Math.min(MAX_COMBO_BONUS, comboSteps * COMBO_STEP_DAMAGE);
  const raw = base + bonus;
  return enraged ? Math.max(1, Math.round(raw * ENRAGED_DAMAGE_MULTIPLIER)) : raw;
}

export function createBossBattle(subject: string): BossBattleState {
  const boss = getBossForSubject(subject);
  return {
    boss,
    bossHp: boss.maxHp,
    hearts: PLAYER_MAX_HEARTS,
    maxHearts: PLAYER_MAX_HEARTS,
    combo: 0,
    bestCombo: 0,
    correctCount: 0,
    answeredCount: 0,
    totalDamage: 0,
    enraged: false,
    outcome: 'ongoing',
  };
}

/** Apply one answered question to the battle state. No-op once battle has ended. */
export function applyBossAnswer(
  state: BossBattleState,
  correct: boolean,
  category: QuestionCategory,
): TurnResolution {
  if (state.outcome !== 'ongoing') {
    return {
      state,
      damageDealt: 0,
      heartLost: false,
      enteredEnraged: false,
      resistedByEnrage: false,
    };
  }

  if (correct) {
    const nextCombo = state.combo + 1;
    const wasEnraged = state.enraged;
    const damageDealt = calculateDamage(category, nextCombo, wasEnraged);
    const bossHp = Math.max(0, state.bossHp - damageDealt);
    const enraged = isBossEnraged(bossHp, state.boss.maxHp);
    const outcome: BattleOutcome = bossHp === 0 ? 'victory' : 'ongoing';

    return {
      state: {
        ...state,
        bossHp,
        combo: nextCombo,
        bestCombo: Math.max(state.bestCombo, nextCombo),
        correctCount: state.correctCount + 1,
        answeredCount: state.answeredCount + 1,
        totalDamage: state.totalDamage + damageDealt,
        enraged,
        outcome,
      },
      damageDealt,
      heartLost: false,
      enteredEnraged: !wasEnraged && enraged,
      resistedByEnrage: wasEnraged,
    };
  }

  const hearts = Math.max(0, state.hearts - 1);
  const outcome: BattleOutcome = hearts === 0 ? 'defeat' : 'ongoing';

  return {
    state: {
      ...state,
      hearts,
      combo: 0,
      answeredCount: state.answeredCount + 1,
      outcome,
    },
    damageDealt: 0,
    heartLost: true,
    enteredEnraged: false,
    resistedByEnrage: false,
  };
}
