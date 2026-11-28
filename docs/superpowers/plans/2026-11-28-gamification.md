# Gamified Study Modes ("Play") Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a "Play" area with XP/ranks, daily missions, badges and six game modes (Quick Run, Swipe Cards, Match, Lightning, Crossword, Snakes & Ladders) that run fully on the device.

**Architecture:** All game rules live as pure, unit-tested TypeScript in `src/game/` (no React, storage passed in or wrapped). React pages under `src/pages/play/` call those functions and persist state through small storage wrappers on `localStorage`. A shared `src/lib/activity.ts` (extracted from `useQuiz`) keeps the streak, daily activity, stats and mistakes pool consistent between quizzes and games.

**Tech Stack:** React 19 + TypeScript, Vite 8, Tailwind v4 (brand tokens in `src/styles/index.css`), react-router 7, framer-motion (already installed, for swipe/drag), lucide-react icons. Add **Vitest** (dev dependency) for unit tests of `src/game/` and `src/lib/`.

**Spec:** `docs/superpowers/specs/2026-11-28-gamification-design.md`

## Global Constraints

- No database, no accounts, no network calls; everything works offline (PWA). All storage via `localStorage`, every read/write in try/catch; the app must work with storage empty or unavailable.
- No lives, no XP deductions, no "game over" for wrong answers; wrong answers show the correct answer and explanation and play continues.
- Every mode puts CPALE content in front of the player on every turn.
- Mobile first: playable at 360px wide with touch; desktop with mouse and keyboard. Touch targets at least 44px tall.
- Both light and dark mode (class-based `dark:` variants; brand tokens: `navy`, `voyage`, `ember`, `warm-white`, `sand`, `mist`; Tailwind `slate`/`blue`/`teal` are already remapped to brand colours).
- Brand: orange is an accent (~5%); orange text on light backgrounds uses Ember (`text-blue-600` maps to Ember); navy text on orange buttons; no gradients or shadows on shapes. Poppins headings (`font-display`), Inter body.
- Ody: only via `src/components/common/Ody.tsx`; approved expressions only (happy, celebrate, thinking, concerned); at least 64px tall; one per view; never on score/result screens; on navy use the `panel` prop.
- Correct/wrong must never be shown by colour alone: also an icon and text.
- Respect reduced motion (`useReducedMotion` from framer-motion): no shake/slide/confetti when reduced.
- New storage keys: `cpa-game-progress`, `cpa-srs`, `cpa-snl-save`; existing keys keep their meaning.
- No new runtime dependencies (Vitest is dev-only).

## Review Focus

1. **Tiny question pools** (e.g. RFBT problem solving has 16, some topic filters fewer): Quick Run caps at pool size; Snakes & Ladders reuses only after the pool is exhausted; a pool of 0 shows a friendly empty state instead of crashing. Tests in Tasks 7 and 8.
2. **Corrupt or old `localStorage` values** (hand-edited JSON, missing fields, older shape): loaders return defaults merged with what is valid, never throw. Tests in Tasks 3 and 4.
3. **Day rollover**: missions regenerate on a new date; finishing at 23:59 and reopening at 00:01 must not keep yesterday's missions or double-award. Test in Task 3.
4. **Crossword generation failure** for awkward word sets: generator retries/falls back to fewer words and never returns overlapping conflicting letters. Tests in Task 6.
5. **Snakes & Ladders reload mid-turn**: a saved game resumes at the same player, same pending question, without re-rolling. Test in Task 7.

---

## File Structure

```
src/game/
  random.ts          seeded RNG + date key helpers
  xp.ts              XP rules and ranks
  progress.ts        GameProgress shape, load/save, applyEvent (XP + missions + badges)
  missions.ts        mission templates, daily generation, progress
  badges.ts          badge definitions and evaluation
  srs.ts             Leitner boxes for Swipe Cards
  crossword.ts       crossword layout generator
  snakesLadders.ts   board layouts and game engine
  deck.ts            no-repeat question deck
  *.test.ts          Vitest tests next to each module
src/lib/activity.ts  recordStudyActivity + logMistake (extracted from useQuiz)
src/data/questionBank.ts  questions by subject + filtering
src/data/glossary.json, src/data/lightning.json  new content
src/hooks/useGameProgress.ts
src/components/play/  RankCard, MissionList, BadgeShelf, PlayFilters, GameQuestion, GameHeader
src/pages/Play.tsx
src/pages/play/  QuickRun, SwipeCards, Match, Lightning, Crossword, SnakesLadders
```

---

### Task 1: Test setup and random/date helpers

**Files:**
- Modify: `package.json` (add `vitest` devDependency, script `"test": "vitest run"`)
- Create: `vitest.config.ts` (environment `node`, include `src/**/*.test.ts`)
- Create: `src/game/random.ts`, `src/game/random.test.ts`

**Interfaces:**
- Produces: `seededRandom(seed: string): () => number` (deterministic, values in [0,1)); `dateKey(d?: Date): string` (local date `YYYY-MM-DD`); `pick<T>(rng: () => number, items: T[]): T`; `shuffleWith<T>(rng: () => number, items: T[]): T[]` (returns a new array).

- [ ] **Step 1: Install Vitest** — `npm install -D vitest` (a version compatible with Vite 8), add the `test` script and config.
- [ ] **Step 2: Write failing tests** in `random.test.ts`:
  - `seededRandom('2026-11-28')` called twice yields identical first 5 values; different seeds differ.
  - every value is `>= 0 && < 1` over 1,000 draws.
  - `dateKey(new Date(2026, 0, 5, 23, 59))` equals `'2026-01-05'` (local time, zero-padded).
  - `shuffleWith(seededRandom('a'), [1,2,3,4])` is a permutation and does not mutate input.
- [ ] **Step 3: Run** `npm test` → FAIL (module missing).
- [ ] **Step 4: Implement** `random.ts` (string hash → mulberry32 is fine).
- [ ] **Step 5: Run** `npm test` → PASS; `npm run build` → succeeds.
- [ ] **Step 6: Commit** `chore: add vitest and seeded random helpers`

### Task 2: XP and ranks

**Files:** Create `src/game/xp.ts`, `src/game/xp.test.ts`

**Interfaces:**
- Consumes: `QuestionCategory` from `src/types`.
- Produces:
  - `RANKS: { id: RankId; name: string; minXp: number }[]` exactly: `reviewee` "Reviewee" 0; `staff` "Audit Staff" 500; `senior` "Senior Associate" 1500; `manager` "Manager" 3500; `partner` "Partner" 7000; `cpa` "Board-Ready CPA" 12000.
  - `type RankId = 'reviewee'|'staff'|'senior'|'manager'|'partner'|'cpa'`
  - `xpForAnswer(category: QuestionCategory, combo: number): number` — `combo` = consecutive correct answers including this one; base 10 (theory) / 15 (problem) + `min(2 * (combo - 1), 10)`.
  - `rankForXp(xp: number): { rank: Rank; next: Rank | null; progress: number }` — `progress` in [0,1] toward `next` (1 at top rank).
  - Constants: `XP_LIGHTNING_CORRECT = 5`, `XP_MATCH_COMPLETE = 30`, `XP_CROSSWORD_BASE = 60`, `XP_CROSSWORD_HINT_COST = 10`, `XP_SNL_WIN = 50`.
  - `crosswordReward(hints: number): number` = `max(0, 60 - 10 * hints)`.

- [ ] **Step 1: Failing tests:** `xpForAnswer('theory',1)===10`, `xpForAnswer('problem',1)===15`, `xpForAnswer('theory',3)===14`, `xpForAnswer('theory',20)===20` (cap); `rankForXp(0).rank.id==='reviewee'`, `rankForXp(499).next.id==='staff'`, `rankForXp(500).rank.id==='staff'`, `rankForXp(12000).next===null && progress===1`, `rankForXp(1000).progress` ≈ 0.5; `crosswordReward(0)===60`, `crosswordReward(7)===0`.
- [ ] **Step 2: Run** `npm test -- xp` → FAIL.
- [ ] **Step 3: Implement** `xp.ts`.
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(game): xp rules and ranks`

### Task 3: Missions and the progress store

**Files:** Create `src/game/missions.ts`, `src/game/progress.ts`, `src/game/missions.test.ts`, `src/game/progress.test.ts`; modify `src/types/index.ts` (add `SubjectCode`)

**Interfaces:**
- Consumes: `seededRandom`, `pick`, `dateKey` (Task 1); `rankForXp`, `RankId` (Task 2); `QuestionCategory` from `src/types`.
- Produces:
  - `type SubjectCode = 'FAR'|'AFAR'|'AUD'|'TAX'|'RFBT'|'MAS'` (exported from `src/types/index.ts`; every later task imports it from there)
  - `type GameId = 'run'|'swipe'|'match'|'lightning'|'crossword'|'snl'`
  - `type GameEvent =`
    `| { type: 'answer'; subject: SubjectCode; category: QuestionCategory; correct: boolean; combo: number; source: GameId | 'practice' | 'quiz' | 'mock' }`
    `| { type: 'run_complete'; correct: number; total: number }`
    `| { type: 'match_complete'; subject: SubjectCode | 'ALL'; seconds: number }`
    `| { type: 'lightning_complete'; subject: SubjectCode | 'ALL'; score: number }`
    `| { type: 'crossword_complete'; subject: SubjectCode | 'ALL'; hints: number }`
    `| { type: 'snl_win' }`
    `| { type: 'swipe_review'; gotIt: boolean }`
  - `interface Mission { id: string; templateId: string; label: string; target: number; progress: number; reward: number; done: boolean }`
  - `generateDailyMissions(date: string, weakSubject: SubjectCode | null): Mission[]` — exactly 3, distinct templates, deterministic for the same `(date, weakSubject)`; when `weakSubject` is set, at least one mission names that subject. Rewards between 40 and 80.
  - `advanceMissions(missions: Mission[], event: GameEvent): Mission[]` — returns new array; increments matching missions, caps at target, sets `done`.
  - Template set (at least 8), e.g. "Clear 5 {S} theory questions" (answer, correct, subject S, theory), "Solve 3 {S} problems" (answer, correct, problem), "Get a 5-answer combo" (answer with combo ≥ 5), "Finish a crossword", "Win a Snakes & Ladders game", "Score 15+ in Lightning", "Complete a Match round", "Review 15 swipe cards", "Finish a Quick Run".
  - `weakestSubject(history: { subjectId: string; score: number; questions: unknown[] }[], mistakes: { subjectCode: string }[]): SubjectCode | null` — lowest quiz accuracy among subjects with history; ties/no history fall back to the subject with most mistakes; else `null`.
  - `interface GameProgress { version: 1; xp: number; badges: string[]; missionsDate: string; missions: Mission[]; best: Record<string, number>; subjectStats: Record<SubjectCode, { answered: number; correct: number }>; counters: { runs: number; crosswords: number; crosswordsNoHint: number; snlWins: number; flawlessRuns: number } }`
  - `PROGRESS_KEY = 'cpa-game-progress'`
  - `defaultProgress(): GameProgress`
  - `loadProgress(storage: Pick<Storage,'getItem'>): GameProgress` — merges valid stored fields over defaults; never throws.
  - `saveProgress(storage: Pick<Storage,'setItem'>, p: GameProgress): void` — swallows errors.
  - `ensureToday(p: GameProgress, today: string, weak: SubjectCode | null): GameProgress` — regenerates missions if `missionsDate !== today`.
  - `applyEvent(p: GameProgress, event: GameEvent, ctx: { streak: number }): { progress: GameProgress; xpGained: number; rankedUp: boolean; newBadges: string[]; completedMissions: Mission[] }` — XP per event (answer → `xpForAnswer` when correct, 0 when wrong; lightning → `5 * score`; match → 30; crossword → `crosswordReward(hints)`; snl_win → 50; others 0), plus rewards of missions completed by this event (awarded once), updates `subjectStats`, `counters`, `best` (`best['lightning:'+subject]` max score, `best['match:'+subject]` min seconds), then badges via Task 4's `evaluateBadges` (in Task 3, stub `newBadges: []`; Task 4 wires it).

- [ ] **Step 1: Failing tests (missions):** same date+subject → identical missions; different dates usually differ (assert for two fixed dates); with `weakSubject 'TAX'` at least one label contains "TAX"; `advanceMissions` caps progress at target and marks `done`; a wrong answer does not advance an answer mission; `weakestSubject` picks lowest accuracy, falls back to most mistakes, returns `null` for empty inputs.
- [ ] **Step 2: Failing tests (progress):** `loadProgress` with `getItem` returning `null`, `'not json'`, `'{"xp":"lots"}'`, and `'{"xp":120,"badges":["first_run"]}'` → no throw; numeric fields fall back to defaults when invalid; valid `xp` 120 kept. `ensureToday` with yesterday's missions returns new missions for today; same day returns the same object content. `applyEvent` correct theory answer with combo 1 adds 10 XP; wrong answer adds 0 and still increments `subjectStats.answered`; completing a mission adds its reward exactly once (apply the completing event twice → reward once); crossing 500 XP sets `rankedUp: true`.
- [ ] **Step 3: Run** → FAIL. **Step 4: Implement.** **Step 5: Run** → PASS.
- [ ] **Step 6: Commit** `feat(game): daily missions and progress store`

### Task 4: Badges

**Files:** Create `src/game/badges.ts`, `src/game/badges.test.ts`; modify `src/game/progress.ts` (call `evaluateBadges` inside `applyEvent`).

**Interfaces:**
- Consumes: `GameProgress` (Task 3), `RANKS`/`rankForXp` (Task 2).
- Produces: `BADGES: { id: string; name: string; description: string; icon: string /* lucide icon name */ }[]` and `evaluateBadges(p: GameProgress, ctx: { streak: number }): string[]` returning ids newly earned (not already in `p.badges`).
- Badge ids (exact): `first_run` (counters.runs ≥ 1), `streak_7`, `streak_30` (ctx.streak), `flawless_run` (counters.flawlessRuns ≥ 1; a run with total ≥ 5 and correct === total increments it in `applyEvent`), `first_crossword`, `crossword_no_hints`, `snl_win`, `lightning_20` (any `best['lightning:*'] >= 20`), `subject_80_FAR` … `subject_80_MAS` (≥ 20 answered and ≥ 80% correct in `subjectStats`), `rank_staff`, `rank_senior`, `rank_manager`, `rank_partner`, `rank_cpa`.

- [ ] **Step 1: Failing tests:** fresh progress → `[]`; `counters.runs = 1` → includes `first_run`; already-owned badge is not returned again; `subjectStats.TAX = {answered: 20, correct: 16}` → `subject_80_TAX`; `{answered: 19, correct: 19}` → not awarded; `xp = 1500` → `rank_staff` and `rank_senior`; `streak 7` → `streak_7` only.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** and wire into `applyEvent` (append to `p.badges`, return in `newBadges`). **Step 4: Run all tests** → PASS.
- [ ] **Step 5: Commit** `feat(game): badges`

### Task 5: Spaced repetition for Swipe Cards

**Files:** Create `src/game/srs.ts`, `src/game/srs.test.ts`

**Interfaces:**
- Produces: `SRS_KEY = 'cpa-srs'`; `BOX_INTERVAL_DAYS = [0, 1, 3, 7, 14]` (box 1..5); `type SrsState = Record<string, { box: 1|2|3|4|5; due: string /* YYYY-MM-DD */ }>`; `reviewCard(state: SrsState, cardId: string, gotIt: boolean, today: string): SrsState` ("got it" → box+1 max 5, due = today + interval of the new box; "not yet" → box 1, due today); `dueCardIds(allIds: string[], state: SrsState, today: string): string[]` (unseen cards are due; order: overdue first, then unseen); `loadSrs`/`saveSrs` with the same never-throw rules as Task 3.

- [ ] **Step 1: Failing tests:** new card got-it → box 2, due tomorrow; box 5 got-it stays box 5, due +14 days; any box not-yet → box 1 due today; `dueCardIds` includes unseen and due-today, excludes due-tomorrow; month/year rollover (`'2026-12-31'` + 1 day → `'2027-01-01'`); `loadSrs` on garbage → `{}`.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(game): leitner spaced repetition`

### Task 6: Crossword generator

**Files:** Create `src/game/crossword.ts`, `src/game/crossword.test.ts`

**Interfaces:**
- Consumes: `seededRandom`, `shuffleWith` (Task 1).
- Produces:
  - `interface CrosswordEntry { id: string; answer: string; clue: string }`
  - `interface PlacedWord extends CrosswordEntry { row: number; col: number; dir: 'across'|'down'; number: number }`
  - `interface Crossword { width: number; height: number; words: PlacedWord[]; grid: (string | null)[][] /* solution letters, null = block */ }`
  - `generateCrossword(entries: CrosswordEntry[], seed: string, opts?: { minWords?: number; maxWords?: number; maxSize?: number }): Crossword` — defaults `minWords 6`, `maxWords 10`, `maxSize 13`. Uses only answers matching `/^[A-Z]{3,10}$/`. Every placed word after the first intersects an existing word. Tries several seeded attempts and keeps the one with the most words; if fewer than `minWords` can be placed, returns the best layout found (at least 2 words when at least 2 valid entries exist). Grid is trimmed to the used bounding box. Numbering: standard reading order (row, then column), across and down sharing a start cell share a number.
  - Algorithm left to the implementer (greedy placement by longest word first with intersection search is enough).

- [ ] **Step 1: Failing tests:** with 12 sample entries (AUDIT, ASSET, TAX, TRAIN, LEASE, EQUITY, REVENUE, VAT, GOODWILL, ACCRUAL, PROVISION, DEFERRED): result has 6–10 words; every word's letters read correctly from `grid` at its position/direction; no two words overlap except at matching letters; no word is adjacent-parallel to another (cell before start and after end are null/outside); width and height ≤ 13; same seed → deep-equal result; invalid answers (`'Two words'`, `'AB'`) are never placed; 2 entries sharing a letter → 2 words placed.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(game): crossword generator`

### Task 7: Snakes & Ladders engine and no-repeat deck

**Files:** Create `src/game/snakesLadders.ts`, `src/game/deck.ts`, `src/game/snakesLadders.test.ts`, `src/game/deck.test.ts`

**Interfaces:**
- Consumes: `seededRandom` (Task 1).
- Produces (`deck.ts`): `createDeck<T extends { id: string }>(items: T[], rng: () => number): Deck<T>`; `drawCard<T>(deck: Deck<T>, rng: () => number): { card: T | null; deck: Deck<T> }` — no repeats until all drawn, then reshuffles; `card` is `null` only for an empty item list. `Deck` is plain serialisable data (`{ order: string[]; used: string[] }` plus items looked up by id) so it can be saved.
- Produces (`snakesLadders.ts`):
  - `BOARD_SIZE = 64`; `BOARDS: { id: string; ladders: Record<number, number>; snakes: Record<number, number> }[]` — 3 fixed layouts, each with exactly 5 ladders (foot < top) and 5 snakes (head > tail); no square used twice; nothing starts on 1 or 64.
  - `type OdyLevel = 'easy'|'normal'|'hard'`; `ODY_ACCURACY = { easy: 0.5, normal: 0.65, hard: 0.8 }`
  - `interface SnlPlayer { name: string; color: string; position: number; isOdy: boolean }`
  - `interface SnlState { boardId: string; players: SnlPlayer[]; turn: number; pending: null | { kind: 'ladder'|'snake'; from: number; to: number; questionId: string }; lastRoll: number | null; winner: number | null; deck: Deck<{ id: string }>; mode: 'ody'|'room'; odyLevel: OdyLevel }`
  - `createGame(opts: { mode: 'ody'|'room'; names: string[]; odyLevel?: OdyLevel; boardId?: string; questionIds: string[]; seed: string }): SnlState` — `ody` mode: one human (`names[0]`) + Ody; `room`: 2–4 humans (throws for other counts).
  - `rollDie(state: SnlState, roll: number /* 1..6, injected */, rng: () => number): SnlState` — moves the current player `min(64, pos + roll)`; if landing on a ladder foot or snake head, sets `pending` with a drawn question id (no move yet); else advances the turn; reaching 64 sets `winner`.
  - `resolvePending(state: SnlState, correct: boolean): SnlState` — ladder: correct → climb to top; snake: correct → stay (dodge), wrong → slide to tail; ladder wrong → stay. Then winner check, then next turn.
  - `odyAnswers(level: OdyLevel, rng: () => number): boolean` (`rng() < ODY_ACCURACY[level]`).
  - `SNL_SAVE_KEY = 'cpa-snl-save'`; `loadSnl`/`saveSnl`/`clearSnl` (never throw; invalid save → `null`).

- [ ] **Step 1: Failing tests (deck):** drawing N cards from N items gives N distinct ids; draw N+1 reuses; empty list → `null`.
- [ ] **Step 2: Failing tests (engine):** every board passes the layout rules; `createGame({mode:'room', names:['A']})` throws; landing on a ladder foot sets `pending.kind==='ladder'` and does not change turn; `resolvePending(correct=true)` on ladder moves to top; snake + wrong moves to tail, snake + correct stays; roll from 62 with 5 → position 64 and `winner` set (no exact roll needed); `JSON.parse(JSON.stringify(state))` resolved afterwards behaves the same (resume mid-question — Review Focus 5); deck never repeats a question within a game until exhausted (Review Focus 1); `odyAnswers('normal', () => 0.64) === true` and `(() => 0.65) === false`.
- [ ] **Step 3: Run** → FAIL. **Step 4: Implement.** **Step 5: Run** → PASS.
- [ ] **Step 6: Commit** `feat(game): snakes and ladders engine`

### Task 8: Shared activity helper, question bank, XP in existing modes

**Files:**
- Create: `src/lib/activity.ts`, `src/lib/activity.test.ts`, `src/data/questionBank.ts`, `src/data/questionBank.test.ts`
- Modify: `src/hooks/useQuiz.ts` (replace inline stats/activity/mistake code with the helpers; award XP), `src/pages/Practice.tsx` (award XP per checked answer)

**Interfaces:**
- Produces (`activity.ts`), each taking an optional `storage: Storage = localStorage` for tests:
  - `recordStudyActivity(a: { questionsAnswered: number; correct: number; seconds: number }, today?: string, storage?): { streak: number }` — exactly the behaviour currently inside `useQuiz.finishQuiz` (keys `cpa-daily-activity`, `cpa-user-stats`, streak +1 on consecutive day, reset to 1 after a gap, unchanged same day).
  - `logMistake(m: { questionId: string; subjectCode: string; userAnswer: number }, storage?)` — appends to `cpa-mistakes` unless the questionId already exists.
  - `currentStreak(storage?): number`.
- Produces (`questionBank.ts`): `QUESTIONS_BY_SUBJECT: Record<SubjectCode, Question[]>`; `getPool(subject: SubjectCode | 'ALL', type: QuestionTypeFilter): Question[]` (uses `filterByQuestionType` from `src/lib/questionCategory.ts`); `subjectOf(questionId: string): SubjectCode` (prefix before `-`, uppercased).
- `useQuiz.finishQuiz` and Practice's check call `applyEvent` (via `useGameProgress` from Task 10 — in this task, call `loadProgress`/`applyEvent`/`saveProgress` directly with `{ type: 'answer', source: 'quiz'|'mock'|'practice', ... }` per answered question; Task 10 may switch to the hook).

- [ ] **Step 1: Failing tests (activity)** using an in-memory `Storage` stub: first activity sets streak 1 and creates today's entry; next-day activity → 2; a 3-day gap → 1; same-day twice → minutes and questions add up, streak unchanged; `logMistake` twice for the same id stores one.
- [ ] **Step 2: Failing tests (questionBank):** `getPool('ALL','all').length === 600`; `getPool('RFBT','problem').every(q => q.category === 'problem')`; `subjectOf('afar-012') === 'AFAR'`.
- [ ] **Step 3: Run** → FAIL. **Step 4: Implement**, refactor `useQuiz` to use the helpers (behaviour unchanged), add XP awarding in Quiz/Mock finish and Practice check.
- [ ] **Step 5: Run** `npm test` and `npm run build` → PASS. Manually: finish a Graded Quiz in `npm run dev`; Home streak/stats still update, `cpa-game-progress` in DevTools shows XP.
- [ ] **Step 6: Commit** `refactor: shared study activity helpers; award XP in quizzes`

### Task 9: Glossary and Lightning content

**Files:** Create `src/data/glossary.json`, `src/data/lightning.json`, `src/data/content.test.ts`; add `GlossaryEntry` and `LightningItem` to `src/types/index.ts`.

**Interfaces:**
- Produces: `interface GlossaryEntry { id: string /* gl-far-001 */; subjectCode: SubjectCode; answer: string /* /^[A-Z]{3,10}$/ */; clue: string; meaning: string; reference: string }`; `interface LightningItem { id: string /* lt-tax-001 */; subjectCode: SubjectCode; statement: string; isTrue: boolean; correction: string; reference: string }`.
- Content rules (from spec): about 30 glossary entries and 30 Lightning statements per subject (180 each); current Philippine law/standards as of late 2026; `meaning` short enough for a Match tile (≤ 90 characters); `clue` ≤ 80 characters and must not contain the answer; roughly half the Lightning statements true; `correction` is one line explaining the truth for false items (and restating the rule for true ones).

- [ ] **Step 1: Failing tests (`content.test.ts`):** both files parse; ids unique and match the patterns; each subject has ≥ 25 entries in each file; every `answer` matches `/^[A-Z]{3,10}$/` and is unique within its subject; `clue` does not contain `answer` (case-insensitive); `meaning.length <= 90`, `clue.length <= 80`; per subject, true Lightning items are between 35% and 65%.
- [ ] **Step 2: Run** → FAIL. **Step 3: Write the content** (one subject at a time; recompute nothing — these are rules/terms; cite `reference` for each). **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `content: glossary and lightning statements`
- [ ] **Step 6: Fact-check:** dispatch a read-only reviewer (as was done for the quiz bank) over both files; apply verified fixes; re-run tests; commit `fix(content): glossary/lightning fact-check`.

### Task 10: Progress hook and the Play hub

**Files:**
- Create: `src/hooks/useGameProgress.ts`, `src/components/play/RankCard.tsx`, `src/components/play/MissionList.tsx`, `src/components/play/BadgeShelf.tsx`, `src/components/play/PlayFilters.tsx`, `src/pages/Play.tsx`
- Modify: `src/App.tsx` (routes), `src/components/layout/Sidebar.tsx` (add "Play" under Home, icon `Gamepad2`), `src/pages/Home.tsx` (hero main button → `/play`, label "Play & Review"), `src/pages/Settings.tsx` (`handleResetProgress` also removes `cpa-game-progress`, `cpa-srs`, `cpa-snl-save`)

**Interfaces:**
- Consumes: Tasks 2–4 (`loadProgress`, `saveProgress`, `ensureToday`, `applyEvent`, `rankForXp`, `BADGES`), `weakestSubject`, `currentStreak` (Task 8).
- Produces:
  - `useGameProgress(): { progress: GameProgress; record: (event: GameEvent) => { xpGained: number; rankedUp: boolean; newBadges: string[]; completedMissions: Mission[] } }` — loads once, calls `ensureToday` with `dateKey()` and the weakest subject (from `cpa-quiz-history`/`cpa-mistakes`), saves after each `record`, and syncs across components like `useLocalStorage` does (same custom event).
  - `PlayFilters` props: `{ subject: SubjectCode | 'ALL'; type: QuestionTypeFilter; onChange(next: { subject; type }): void }`; the chosen values are kept in the URL query (`?subject=TAX&type=theory`) and remembered under the existing `cpa-question-type` key for type.
  - Routes: `/play`, `/play/run`, `/play/swipe`, `/play/match`, `/play/lightning`, `/play/crossword`, `/play/snakes-ladders` (game pages may be placeholders until their task).
- Play page layout (spec order): RankCard (rank name, XP bar, "N XP to {next}"), today's MissionList with progress bars and rewards, PlayFilters, a 2-column (mobile) / 3-column (desktop) grid of six game tiles linking with the current query, BadgeShelf (earned in colour, locked greyed with name). Ody `happy` (size ≥ 96) beside the rank card; when `rankedUp` happened since last visit, show a dismissible "You're now a {rank}!" banner with Ody `celebrate` instead (still one Ody).

- [ ] **Step 1:** Implement the hook and components; wire routes, sidebar, Home button, Settings reset.
- [ ] **Step 2: Verify:** `npm test`, `npm run build`; in `npm run dev` at 390px and 1280px, light and dark: Play renders with 0 XP and 3 missions; changing filters updates the URL; Settings → Reset clears XP.
- [ ] **Step 3: Commit** `feat(play): progress hook and play hub`

### Task 11: Shared question UI and Quick Run

**Files:** Create `src/components/play/GameQuestion.tsx`, `src/components/play/GameHeader.tsx`, `src/pages/play/QuickRun.tsx`

**Interfaces:**
- Consumes: `getPool`, `subjectOf` (Task 8), `useGameProgress` (Task 10), `logMistake`, `recordStudyActivity` (Task 8), existing `AnswerOption` and option-shuffling pattern from `Practice.tsx`.
- Produces:
  - `GameQuestion` props: `{ question: Question; onAnswered(correct: boolean, chosenIdx: number): void; showExplanation?: boolean; compact?: boolean }` — shuffles options once per question, locks after answering, shows ✓/✗ icon + text + explanation (collapsible when `compact`).
  - `GameHeader` props: `{ title: string; onExit(): void; right?: ReactNode }`.
- Quick Run: choose length 5 or 10 (capped at pool size; empty pool → message + link back to Play — Review Focus 1); combo meter (consecutive correct); each answer → `record({type:'answer', source:'run', combo, ...})` and wrong answers → `logMistake`; end summary shows correct/total, XP earned, missions completed, new badges (no Ody on this screen); finishing → `record({type:'run_complete'})` and `recordStudyActivity`.

- [ ] **Step 1:** Implement. **Step 2: Verify** build + manual run (RFBT problem filter → run length capped at 16; wrong answers appear in Mistakes; XP shows on Play). **Step 3: Commit** `feat(play): quick run`

### Task 12: Swipe Cards

**Files:** Create `src/pages/play/SwipeCards.tsx`

**Interfaces:** Consumes `dueCardIds`, `reviewCard`, `loadSrs`, `saveSrs` (Task 5), glossary (Task 9) + `flashcards.json`, `useGameProgress`.

- Deck = due cards for the chosen subject (glossary items as `clue → answer + meaning`; flashcards as `question → answer`; card id prefixes `gl-…` / `fc-…`). Tap/click or Space reveals the answer; drag right / → / "Got it" button and drag left / ← / "Not yet" button (framer-motion `drag="x"`, threshold 100px; no drag animation under reduced motion). Each review → `reviewCard` + `record({type:'swipe_review', gotIt})`. Empty due deck → "All caught up — next review {date}" with link to Play.

- [ ] **Step 1:** Implement. **Step 2: Verify** keyboard-only review works; reload keeps boxes; cards marked "Got it" disappear until due. **Step 3: Commit** `feat(play): swipe cards with spaced repetition`

### Task 13: Match

**Files:** Create `src/pages/play/Match.tsx`

**Interfaces:** Consumes glossary (Task 9), `shuffleWith`/`seededRandom` (Task 1), `useGameProgress`.

- Round of 6 glossary pairs for the subject (fewer if not enough). Two columns (terms / meanings), each shuffled. Select a term then a meaning (or vice versa); correct pair locks with ✓; wrong pair shows ✗ and resets (shake only without reduced motion). Count-up timer; on completion `record({type:'match_complete', subject, seconds})`, show time and best (`progress.best['match:'+subject]`). Keyboard: Tab/Enter selects.

- [ ] **Step 1:** Implement. **Step 2: Verify** at 360px both columns readable (stack if needed); best time persists. **Step 3: Commit** `feat(play): match game`

### Task 14: Lightning

**Files:** Create `src/pages/play/Lightning.tsx`

**Interfaces:** Consumes lightning content (Task 9), `useGameProgress`, `XP_LIGHTNING_CORRECT`.

- 60-second countdown starts on first tap of "Start". Show one statement with "True"/"False" buttons (keys T/F or ←/→). Correct → +1; wrong → show the correction for ~1.5 s, then continue (no penalty). No repeats within a round. End: score, best for the subject, XP (`5 × score`); `record({type:'lightning_complete', subject, score})`. Pause the timer when the tab is hidden (`visibilitychange`).

- [ ] **Step 1:** Implement. **Step 2: Verify** timer ends at 0, best persists, hidden-tab pause works. **Step 3: Commit** `feat(play): lightning round`

### Task 15: Crossword

**Files:** Create `src/pages/play/Crossword.tsx`

**Interfaces:** Consumes `generateCrossword` (Task 6), glossary (Task 9), `dateKey` (Task 1), `useGameProgress`, `crosswordReward`.

- Daily puzzle seed `crossword:{subject}:{dateKey()}`; "New puzzle" uses a random seed. Grid cells sized to fit 360px (max 13 columns). Tap a cell or clue selects the word (tap again toggles across/down); a visually hidden `<input>` keeps the phone keyboard open; typing fills and advances; Backspace moves back. A word turns locked/green (with ✓) when fully correct. "Reveal a letter" (hint) fills one cell in the selected word and increments hints. All words correct → `record({type:'crossword_complete', subject, hints})`, show reward `crosswordReward(hints)`. Save in-progress letters per seed in `sessionStorage` (optional, try/catch).

- [ ] **Step 1:** Implement. **Step 2: Verify** on 390px with on-screen keyboard (devtools touch emulation); hints reduce reward; completing awards once. **Step 3: Commit** `feat(play): crossword`

### Task 16: Snakes & Ladders

**Files:** Create `src/pages/play/SnakesLadders.tsx`, `src/components/play/SnlBoard.tsx`

**Interfaces:** Consumes Task 7 engine (`createGame`, `rollDie`, `resolvePending`, `odyAnswers`, `BOARDS`, `loadSnl`/`saveSnl`/`clearSnl`), `getPool` (Task 8), `GameQuestion` (Task 11), `useGameProgress`, `logMistake`.

- Setup screen: mode "vs Ody" (level Easy/Normal/Hard, default Normal) or "Same room" (2–4 names, token colours from brand palette + 2 extra distinct colours). If a save exists, offer "Resume game".
- Board: 8×8 SVG, serpentine numbering from bottom-left, ladders in Ember, snakes in navy (light) / mist (dark), tokens as labelled discs ("ODY" disc for Ody). Roll button (Enter/Space) shows the die value; token moves (animated unless reduced motion).
- Pending ladder/snake → show the question with `GameQuestion`; human answers resolve via `resolvePending`. Ody's turns run automatically after a short delay: Ody's artwork (`thinking`, ≥ 64px, in the turn panel, on a warm-white panel in dark mode) and the result text; uses `odyAnswers`.
- Only player 1 (`players[0]`, the device owner) triggers `record({type:'answer', source:'snl', ...})` and `logMistake`. Win: if player 1 wins, `record({type:'snl_win'})`; result screen shows the winner (no Ody on it); `clearSnl`.
- Save state after every change (`saveSnl`); resuming restores the exact pending question (Review Focus 5).

- [ ] **Step 1:** Implement. **Step 2: Verify** vs Ody game to the finish; same-room game with 3 players passes turns correctly; reload during a pending question resumes it; only player 1's answers change XP. **Step 3: Commit** `feat(play): snakes and ladders`

### Task 17: End-to-end check

**Files:** Create `scripts/smoke-play.mjs` (optional Playwright-free check is fine) or document the manual pass in the commit message.

- [ ] **Step 1:** `npm test` (all unit tests) and `npm run build` pass; `npx oxlint src/game src/pages/play src/components/play` has no errors.
- [ ] **Step 2:** Manual pass at 390px and 1280px, light and dark, with DevTools "Offline" and "prefers-reduced-motion: reduce": open each of the six games, play one round, confirm XP/missions/badges update on Play, streak updates on Home, mistakes appear in Mistakes, Ody appears only on Play, Swipe/S&L turn panel, never on result screens.
- [ ] **Step 3:** Corrupt `cpa-game-progress` in DevTools to `{"xp":` and reload Play → page renders with defaults (Review Focus 2).
- [ ] **Step 4: Commit** any fixes: `fix(play): end-to-end polish`
