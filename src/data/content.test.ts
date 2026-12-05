import { describe, it, expect } from 'vitest';
import glossaryRaw from './glossary';
import lightningRaw from './lightning';
import { SUBJECT_CODES, type GlossaryEntry, type LightningItem } from '../types';
import liveSubjects from './subjects.json';

/** Subjects whose content has shipped (a subject goes live by being added to subjects.json). */
const LIVE = (liveSubjects as { code: string }[]).map((s) => s.code);

const glossary = glossaryRaw as GlossaryEntry[];
const lightning = lightningRaw as LightningItem[];

describe('glossary.json', () => {
  it('has unique, well-formed ids', () => {
    expect(new Set(glossary.map((g) => g.id)).size).toBe(glossary.length);
    for (const g of glossary) expect(g.id).toMatch(new RegExp(`^gl-${g.subjectCode.toLowerCase()}-\\d{3}$`));
  });
  it('has at least 25 entries per subject', () => {
    for (const s of LIVE) expect(glossary.filter((g) => g.subjectCode === s).length).toBeGreaterThanOrEqual(25);
  });
  it('uses single-word answers of 3-10 capital letters, unique within a subject', () => {
    for (const g of glossary) expect(g.answer, g.id).toMatch(/^[A-Z]{3,10}$/);
    for (const s of LIVE) {
      const answers = glossary.filter((g) => g.subjectCode === s).map((g) => g.answer);
      expect(new Set(answers).size, s).toBe(answers.length);
    }
  });
  it('keeps clues and meanings short, and clues never give away the answer', () => {
    for (const g of glossary) {
      expect(g.clue.length, g.id).toBeLessThanOrEqual(80);
      expect(g.meaning.length, g.id).toBeLessThanOrEqual(90);
      expect(g.clue.toUpperCase().includes(g.answer), g.id).toBe(false);
      // the meaning is shown in Match, so it must not contain the term either
      expect(new RegExp(`\\b${g.answer}\\b`, 'i').test(g.meaning), g.id).toBe(false);
      expect(g.reference.length, g.id).toBeGreaterThan(0);
    }
  });
});

describe('lightning.json', () => {
  it('has unique, well-formed ids and all fields', () => {
    expect(new Set(lightning.map((l) => l.id)).size).toBe(lightning.length);
    for (const l of lightning) {
      expect(l.id).toMatch(new RegExp(`^lt-${l.subjectCode.toLowerCase()}-\\d{3}$`));
      expect(typeof l.isTrue).toBe('boolean');
      expect(l.statement.length).toBeGreaterThan(10);
      expect(l.correction.length).toBeGreaterThan(10);
      expect(l.reference.length).toBeGreaterThan(0);
    }
  });
  it('has at least 25 statements per subject with 35-65% true', () => {
    for (const s of LIVE) {
      const items = lightning.filter((l) => l.subjectCode === s);
      expect(items.length, s).toBeGreaterThanOrEqual(25);
      const share = items.filter((l) => l.isTrue).length / items.length;
      expect(share, s).toBeGreaterThanOrEqual(0.35);
      expect(share, s).toBeLessThanOrEqual(0.65);
    }
  });
});

import { FLASHCARDS } from './flashcards';

describe('flashcards', () => {
  it('has unique ids and complete cards for known subjects', () => {
    expect(new Set(FLASHCARDS.map((f) => f.id)).size).toBe(FLASHCARDS.length);
    for (const f of FLASHCARDS) {
      expect(SUBJECT_CODES as string[]).toContain(f.subjectCode);
      expect(f.question.length, f.id).toBeGreaterThan(5);
      expect(f.answer.length, f.id).toBeGreaterThan(2);
      expect(f.topic.length, f.id).toBeGreaterThan(0);
    }
  });
});

import subjectsRaw from './subjects.json';

describe('topic tags', () => {
  const coverage = Object.fromEntries((subjectsRaw as { code: string; coverage: string[] }[]).map((s) => [s.code, s.coverage]));
  it('every glossary term and lightning statement has an official topic of its subject', () => {
    for (const item of [...glossary, ...lightning]) {
      expect(coverage[item.subjectCode], item.id).toContain(item.topic);
    }
  });
  it('every flashcard topic is an official topic of its subject', () => {
    for (const f of FLASHCARDS) expect(coverage[f.subjectCode], f.id).toContain(f.topic);
  });
});

describe('per-topic play', () => {
  const subjects = subjectsRaw as { code: string; coverage: string[] }[];
  it('every syllabus topic has at least 12 glossary terms and 6 lightning statements', () => {
    for (const s of subjects) {
      for (const t of s.coverage) {
        expect(glossary.filter((g) => g.subjectCode === s.code && g.topic === t).length, `${s.code} glossary: ${t}`).toBeGreaterThanOrEqual(12);
        expect(lightning.filter((l) => l.subjectCode === s.code && l.topic === t).length, `${s.code} lightning: ${t}`).toBeGreaterThanOrEqual(6);
      }
    }
  });
});

import { QUESTIONS_BY_SUBJECT } from './questionBank';
import type { SubjectCode } from '../types';

describe('exam-ready depth', () => {
  const subjects = subjectsRaw as { code: SubjectCode; coverage: string[] }[];
  it('every syllabus topic has at least 15 questions and 12 flashcards', () => {
    for (const s of subjects) {
      for (const t of s.coverage) {
        expect(QUESTIONS_BY_SUBJECT[s.code].filter((q) => q.topic === t).length, `${s.code} questions: ${t}`).toBeGreaterThanOrEqual(15);
        expect(FLASHCARDS.filter((f) => f.subjectCode === s.code && f.topic === t).length, `${s.code} flashcards: ${t}`).toBeGreaterThanOrEqual(12);
      }
    }
  });
  it('every question has four distinct options and a valid key', () => {
    for (const s of subjects) {
      for (const q of QUESTIONS_BY_SUBJECT[s.code]) {
        expect(new Set(q.options).size, q.id).toBe(4);
        expect(q.answer >= 0 && q.answer <= 3, q.id).toBe(true);
        expect(s.coverage, q.id).toContain(q.topic);
      }
    }
  });
});
