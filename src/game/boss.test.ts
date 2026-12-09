import { describe, it, expect } from 'vitest';
import { SUBJECT_CODES } from '../types';
import {
  BOSS_MAX_HP,
  PLAYER_MAX_HEARTS,
  THEORY_BASE_DAMAGE,
  PROBLEM_BASE_DAMAGE,
  MAX_COMBO_BONUS,
  FALLBACK_BOSS,
  getBossForSubject,
  isBossEnraged,
  calculateDamage,
  createBossBattle,
  applyBossAnswer,
} from './boss';

describe('getBossForSubject', () => {
  it('returns "The Board Exam" for ALL', () => {
    const boss = getBossForSubject('ALL');
    expect(boss.name).toBe('The Board Exam');
    expect(boss.subject).toBe('ALL');
    expect(boss.maxHp).toBe(BOSS_MAX_HP);
  });

  it('has a named boss for every code in SUBJECT_CODES', () => {
    const names = new Set<string>();
    for (const code of SUBJECT_CODES) {
      const boss = getBossForSubject(code);
      expect(boss.subject).toBe(code);
      expect(boss.name.length).toBeGreaterThan(0);
      expect(boss.name).not.toBe(FALLBACK_BOSS.name);
      names.add(boss.name);
    }
    expect(names.size).toBe(SUBJECT_CODES.length);
  });

  it('matches case-insensitively and falls back safely for unknown subjects', () => {
    expect(getBossForSubject('far').name).toBe('The Unbalanced Ledger');
    expect(getBossForSubject('tax').name).toBe('The Audit Notice');
    expect(getBossForSubject('UNKNOWN')).toEqual(FALLBACK_BOSS);
    expect(getBossForSubject('toString')).toEqual(FALLBACK_BOSS);
  });
});

describe('isBossEnraged', () => {
  it('is true strictly below 30% HP and above 0 HP', () => {
    expect(isBossEnraged(100, 100)).toBe(false);
    expect(isBossEnraged(30, 100)).toBe(false);
    expect(isBossEnraged(29, 100)).toBe(true);
    expect(isBossEnraged(1, 100)).toBe(true);
    expect(isBossEnraged(0, 100)).toBe(false);
  });
});

describe('calculateDamage', () => {
  it('uses 15 base for theory and 25 base for problem on combo 1', () => {
    expect(calculateDamage('theory', 1, false)).toBe(THEORY_BASE_DAMAGE);
    expect(calculateDamage('problem', 1, false)).toBe(PROBLEM_BASE_DAMAGE);
  });

  it('adds +5 per combo step and caps the combo bonus', () => {
    expect(calculateDamage('theory', 2, false)).toBe(20);
    expect(calculateDamage('theory', 3, false)).toBe(25);
    expect(calculateDamage('problem', 2, false)).toBe(30);
    expect(calculateDamage('problem', 5, false)).toBe(PROBLEM_BASE_DAMAGE + MAX_COMBO_BONUS);
    // Further combo steps stay capped
    expect(calculateDamage('problem', 10, false)).toBe(PROBLEM_BASE_DAMAGE + MAX_COMBO_BONUS);
    expect(calculateDamage('theory', 12, false)).toBe(THEORY_BASE_DAMAGE + MAX_COMBO_BONUS);
  });

  it('reduces damage while the boss is enraged', () => {
    expect(calculateDamage('theory', 1, true)).toBe(11); // round(15 * 0.7) = 11
    expect(calculateDamage('problem', 1, true)).toBe(18); // round(25 * 0.7) = 18
    expect(calculateDamage('problem', 3, true)).toBe(25); // round(35 * 0.7) = 25
  });
});

describe('applyBossAnswer', () => {
  it('initializes with full HP and 3 hearts', () => {
    const state = createBossBattle('FAR');
    expect(state.boss.name).toBe('The Unbalanced Ledger');
    expect(state.bossHp).toBe(BOSS_MAX_HP);
    expect(state.hearts).toBe(PLAYER_MAX_HEARTS);
    expect(state.combo).toBe(0);
    expect(state.enraged).toBe(false);
    expect(state.outcome).toBe('ongoing');
  });

  it('deals escalating combo damage on correct answers and triggers enraged under 30% HP', () => {
    let state = createBossBattle('AUD');

    // Hit 1: problem, combo 1 -> 25 dmg (HP: 75)
    let res = applyBossAnswer(state, true, 'problem');
    expect(res.damageDealt).toBe(25);
    expect(res.enteredEnraged).toBe(false);
    expect(res.resistedByEnrage).toBe(false);
    expect(res.state.bossHp).toBe(75);
    expect(res.state.combo).toBe(1);
    state = res.state;

    // Hit 2: problem, combo 2 -> 30 dmg (HP: 45)
    res = applyBossAnswer(state, true, 'problem');
    expect(res.damageDealt).toBe(30);
    expect(res.state.bossHp).toBe(45);
    expect(res.state.enraged).toBe(false);
    state = res.state;

    // Hit 3: theory, combo 3 -> 25 dmg (HP: 20 -> enters enraged!)
    res = applyBossAnswer(state, true, 'theory');
    expect(res.damageDealt).toBe(25);
    expect(res.enteredEnraged).toBe(true);
    expect(res.resistedByEnrage).toBe(false);
    expect(res.state.bossHp).toBe(20);
    expect(res.state.enraged).toBe(true);
    state = res.state;

    // Hit 4: theory, combo 4 -> raw 30, enraged -> round(30 * 0.7) = 21 dmg -> HP 0, victory!
    res = applyBossAnswer(state, true, 'theory');
    expect(res.resistedByEnrage).toBe(true);
    expect(res.damageDealt).toBe(21);
    expect(res.state.bossHp).toBe(0);
    expect(res.state.enraged).toBe(false);
    expect(res.state.outcome).toBe('victory');
    expect(res.state.bestCombo).toBe(4);
    expect(res.state.correctCount).toBe(4);
  });

  it('loses a heart and resets combo on wrong answers until defeat', () => {
    let state = createBossBattle('TAX');
    state = applyBossAnswer(state, true, 'theory').state;
    state = applyBossAnswer(state, true, 'theory').state;
    expect(state.combo).toBe(2);
    expect(state.bestCombo).toBe(2);

    // Wrong 1
    let res = applyBossAnswer(state, false, 'theory');
    expect(res.heartLost).toBe(true);
    expect(res.damageDealt).toBe(0);
    expect(res.state.hearts).toBe(2);
    expect(res.state.combo).toBe(0);
    expect(res.state.bestCombo).toBe(2);
    expect(res.state.outcome).toBe('ongoing');
    state = res.state;

    // Wrong 2
    state = applyBossAnswer(state, false, 'problem').state;
    expect(state.hearts).toBe(1);
    expect(state.outcome).toBe('ongoing');

    // Wrong 3 -> defeat
    res = applyBossAnswer(state, false, 'problem');
    expect(res.state.hearts).toBe(0);
    expect(res.state.outcome).toBe('defeat');
  });

  it('ignores further answers once battle is over', () => {
    let state = createBossBattle('MAS');
    state = applyBossAnswer(state, false, 'theory').state;
    state = applyBossAnswer(state, false, 'theory').state;
    state = applyBossAnswer(state, false, 'theory').state;
    expect(state.outcome).toBe('defeat');

    const after = applyBossAnswer(state, true, 'problem');
    expect(after.state).toBe(state);
    expect(after.damageDealt).toBe(0);
    expect(after.heartLost).toBe(false);
  });
});
