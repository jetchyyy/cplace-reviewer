import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Lightbulb, RefreshCw } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { GameHeader } from '../../components/play/GameHeader';
import { CoinBalance } from '../../components/play/HintBar';
import { NotEnoughItems } from '../../components/play/NotEnoughItems';
import { byTopic } from '../../lib/topics';
import { GameReview } from '../../components/play/GameReview';
import { UpgradePrompt } from '../../components/plan/UpgradePrompt';
import { useCoins } from '../../hooks/useCoins';
import { CoinIcon } from '../../components/play/CoinIcon';
import { useGameProgress } from '../../hooks/useGameProgress';
import { usePlayFilters } from '../../hooks/usePlayFilters';
import { HINTS } from '../../game/coins';
import { crosswordExitCounts, generateCrossword, type PlacedWord } from '../../game/crossword';
import { dateKey } from '../../game/random';
import { recordStudyActivity } from '../../lib/activity';
import { readDailyActivity, remainingFreeQuestions, useFreeLimits } from '../../lib/plan';
import glossaryRaw from '../../data/glossary';
import type { GlossaryEntry } from '../../types';

const GLOSSARY = glossaryRaw as GlossaryEntry[];
const key = (r: number, c: number) => `${r},${c}`;
const cellsOf = (w: PlacedWord) =>
  Array.from({ length: w.answer.length }, (_, i) => (w.dir === 'across' ? key(w.row, w.col + i) : key(w.row + i, w.col)));

function loadLetters(seed: string): Record<string, string> {
  try {
    return JSON.parse(sessionStorage.getItem(`cpa-crossword:${seed}`) ?? '{}');
  } catch {
    return {};
  }
}
function saveLetters(seed: string, letters: Record<string, string>) {
  try {
    sessionStorage.setItem(`cpa-crossword:${seed}`, JSON.stringify(letters));
  } catch {
    // ignore
  }
}

export const Crossword: React.FC = () => {
  const navigate = useNavigate();
  const { subject, topic, query, scope, matches } = usePlayFilters();
  const { record } = useGameProgress();
  const { coins, spend } = useCoins();
  const { isPro, remainingQuestions, dailyLimit } = useFreeLimits();
  const [allowed] = useState(() => isPro || remainingQuestions > 0);
  const [hitLimit, setHitLimit] = useState(false);
  const blocked = !isPro && (!allowed || hitLimit);
  const [seed, setSeed] = useState(() => `daily:${subject}:${topic ?? 'all'}:${dateKey()}`);
  useEffect(() => setSeed(`daily:${subject}:${topic ?? 'all'}:${dateKey()}`), [subject, topic]);

  const puzzle = useMemo(() => {
    const entries = byTopic(GLOSSARY.filter((g) => matches(g.subjectCode)), topic).map((g) => ({ id: g.id, answer: g.answer, clue: g.clue }));
    return generateCrossword(entries, seed);
  }, [subject, topic, seed, scope]);

  const cellWords = useMemo(() => {
    const m = new Map<string, number[]>();
    puzzle.words.forEach((w, i) => cellsOf(w).forEach((k) => m.set(k, [...(m.get(k) ?? []), i])));
    return m;
  }, [puzzle]);

  const [letters, setLetters] = useState<Record<string, string>>(() => loadLetters(seed));
  const [selected, setSelected] = useState(0);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hints, setHints] = useState(0);
  /** ids of words that had a letter revealed by a hint (for the review) */
  const [hintedWords, setHintedWords] = useState<Set<string>>(new Set());
  /** grid cells revealed via coin hint, so all-hinted words are excluded on early exit */
  const [hintedCells, setHintedCells] = useState<Set<string>>(new Set());
  const [done, setDone] = useState(false);
  const [xp, setXp] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const startedAt = useRef(Date.now());
  const recordedRef = useRef(false);
  const initialLettersRef = useRef<Record<string, string>>(letters);

  useEffect(() => {
    const loaded = loadLetters(seed);
    initialLettersRef.current = loaded;
    recordedRef.current = false;
    setLetters(loaded);
    setSelected(0);
    setCursor(puzzle.words[0] ? cellsOf(puzzle.words[0])[0] : null);
    setHints(0);
    setHintedWords(new Set());
    setHintedCells(new Set());
    setDone(false);
    setXp(0);
    startedAt.current = Date.now();
  }, [seed, puzzle]);

  const solution = (k: string) => {
    const [r, c] = k.split(',').map(Number);
    return puzzle.grid[r]?.[c] ?? '';
  };
  const wordSolved = (w: PlacedWord) => cellsOf(w).every((k) => letters[k] === solution(k));
  const locked = (k: string) => (cellWords.get(k) ?? []).some((i) => wordSolved(puzzle.words[i]));

  // completion
  useEffect(() => {
    if (done || recordedRef.current || puzzle.words.length === 0) return;
    if (puzzle.words.every(wordSolved)) {
      recordedRef.current = true;
      setDone(true);
      const r = record({ type: 'crossword_complete', subject, hints });
      setXp(r.xpGained);
      recordStudyActivity({ questionsAnswered: puzzle.words.length, correct: puzzle.words.length, seconds: (Date.now() - startedAt.current) / 1000 });
    }
  }, [letters]);

  const word = puzzle.words[selected];
  const wordCells = word ? cellsOf(word) : [];

  const update = (next: Record<string, string>) => {
    setLetters(next);
    saveLetters(seed, next);
  };

  const selectCell = (k: string) => {
    const ws = cellWords.get(k) ?? [];
    if (ws.length === 0) return;
    let idx = ws[0];
    if (cursor === k && ws.length > 1) idx = ws.find((i) => i !== selected) ?? ws[0];
    else if (ws.includes(selected)) idx = selected;
    else {
      const sameDir = ws.find((i) => puzzle.words[i].dir === word?.dir);
      if (sameDir !== undefined) idx = sameDir;
    }
    setSelected(idx);
    setCursor(k);
    inputRef.current?.focus();
  };

  const selectWord = (i: number) => {
    setSelected(i);
    const cells = cellsOf(puzzle.words[i]);
    setCursor(cells.find((k) => !letters[k]) ?? cells[0]);
    inputRef.current?.focus();
  };

  const move = (delta: number) => {
    if (!cursor) return;
    const i = wordCells.indexOf(cursor);
    const j = Math.min(wordCells.length - 1, Math.max(0, i + delta));
    setCursor(wordCells[j]);
  };

  const typeLetter = (ch: string) => {
    if (!cursor || done) return;
    if (!locked(cursor)) update({ ...letters, [cursor]: ch });
    const i = wordCells.indexOf(cursor);
    const nextFree = wordCells.slice(i + 1).find((k) => !locked(k));
    if (nextFree) setCursor(nextFree);
  };

  const backspace = () => {
    if (!cursor || done) return;
    if (letters[cursor] && !locked(cursor)) {
      const { [cursor]: _removed, ...rest } = letters;
      void _removed;
      update(rest);
    } else move(-1);
  };

  const hintPrice = HINTS.revealLetter.price;
  const canAffordHint = coins >= hintPrice;
  const hasHintTarget = Boolean(word && wordCells.some((k) => letters[k] !== solution(k)));

  const hint = () => {
    if (!word || done) return;
    const target = wordCells.find((k) => letters[k] !== solution(k));
    if (!target) return;
    if (!spend(hintPrice)) return;
    setHints((h) => h + 1);
    setHintedWords((s) => new Set(s).add(word.id));
    setHintedCells((s) => new Set(s).add(target));
    update({ ...letters, [target]: solution(target) });
    setCursor(target);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      backspace();
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      move(1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      move(-1);
    } else if (e.key === 'Tab' || e.key === 'Enter') {
      e.preventDefault();
      selectWord((selected + (e.shiftKey ? puzzle.words.length - 1 : 1)) % puzzle.words.length);
    } else if (/^[a-zA-Z]$/.test(e.key)) {
      e.preventDefault();
      typeLetter(e.key.toUpperCase());
    }
  };

  // mobile keyboards may not send usable keydown events, so also read the input value
  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const ch = e.target.value.slice(-1).toUpperCase();
    if (/^[A-Z]$/.test(ch)) typeLetter(ch);
    e.target.value = '';
  };

  const recordRoundExit = () => {
    if (done || recordedRef.current || puzzle.words.length < 2) return;
    const { answered, correct } = crosswordExitCounts(puzzle, letters, hintedCells, initialLettersRef.current);
    if (answered <= 0) return;
    recordedRef.current = true;
    record({ type: 'round_exit', game: 'crossword', answered, correct });
  };

  const exit = () => {
    recordRoundExit();
    navigate(`/play${query}`);
  };

  const startNewPuzzle = () => {
    recordRoundExit();
    if (!isPro && remainingFreeQuestions(readDailyActivity()) <= 0) {
      setHitLimit(true);
      return;
    }
    setSeed(`random:${subject}:${Date.now()}`);
  };

  if (blocked) {
    return (
      <PageWrapper>
        <UpgradePrompt
          variant="modal"
          title="Daily question limit reached"
          message={`You've answered all ${dailyLimit} free questions for today — resets at midnight, or unlock unlimited practice with Pro.`}
        />
      </PageWrapper>
    );
  }

  if (puzzle.words.length < 2) {
    return (
      <PageWrapper>
        <GameHeader title="Crossword" onExit={exit} />
        <NotEnoughItems what="terms" onExit={exit} />
      </PageWrapper>
    );
  }

  const clueList = (dir: 'across' | 'down') => (
    <div>
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-600 dark:text-blue-400 mb-2">{dir === 'across' ? 'Across' : 'Down'}</h3>
      <ol className="space-y-1">
        {puzzle.words.map((w, i) => (w.dir !== dir ? null : (
          <li key={w.id + dir}>
            <button
              onClick={() => selectWord(i)}
              className={`w-full text-left text-sm rounded-lg px-2 py-1.5 flex gap-2 ${i === selected ? 'bg-blue-50 dark:bg-slate-800 text-slate-900 dark:text-slate-50' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'}`}
            >
              <span className="font-semibold tabular-nums w-5 shrink-0">{w.number}.</span>
              <span className={wordSolved(w) ? 'line-through text-slate-500' : ''}>{w.clue} ({w.answer.length})</span>
              {wordSolved(w) && <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 ml-auto" aria-label="Solved" />}
            </button>
          </li>
        )))}
      </ol>
    </div>
  );

  const numbers = new Map(puzzle.words.map((w) => [key(w.row, w.col), w.number]));

  return (
    <PageWrapper>
      <div className="max-w-5xl w-full mx-auto">
        <GameHeader
          title="Crossword"
          onExit={exit}
          right={
            <>
              <CoinBalance coins={coins} />
              <Button
                size="sm"
                variant="secondary"
                className="px-2.5 sm:px-3.5"
                onClick={hint}
                disabled={done || !hasHintTarget || !canAffordHint}
                title={canAffordHint ? `Reveal one letter (${hintPrice} coins)` : `Needs ${hintPrice} coins. Answer questions to earn more.`}
              >
                <Lightbulb className="w-4 h-4 mr-1" aria-hidden />
                Hint
                <span className="ml-1 inline-flex items-center gap-0.5 text-amber-700 dark:text-amber-400">
                  <CoinIcon className="w-3.5 h-3.5" />
                  {hintPrice}
                </span>
              </Button>
              <Button size="sm" variant="ghost" className="px-2" onClick={startNewPuzzle} aria-label="New puzzle"><RefreshCw className="w-4 h-4" /></Button>
            </>
          }
        />

        {done && (
          <Card className="p-5 mb-5 text-center" borderType="success">
            <p className="flex items-center justify-center gap-2 font-display font-bold text-lg text-slate-900 dark:text-slate-50">
              <CheckCircle2 className="w-5 h-5 text-green-600" aria-hidden />Puzzle solved{hints ? ` with ${hints} hint${hints > 1 ? 's' : ''}` : ' with no hints'}
            </p>
            <p className="font-display font-bold text-blue-600 dark:text-blue-400 mt-1">+{xp} XP</p>
            <div className="mt-4">
              <GameReview
                title="Review the words"
                items={puzzle.words.map((w) => ({
                  id: `${w.id}-${w.dir}`,
                  prompt: `${w.number} ${w.dir}: ${w.clue}`,
                  correct: !hintedWords.has(w.id),
                  yourAnswer: hintedWords.has(w.id) ? `${w.answer} (solved with a hint)` : `${w.answer} (solved on your own)`,
                  correctAnswer: w.answer,
                  explanation: GLOSSARY.find((g) => g.id === w.id)?.meaning,
                }))}
              />
            </div>
            <Button className="mt-3" variant="accent" onClick={startNewPuzzle}>New puzzle</Button>
          </Card>
        )}

        {word && !done && (
          <p className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-100" aria-live="polite">
            {word.number} {word.dir}: {word.clue} <span className="text-slate-500 dark:text-slate-400 font-normal">({word.answer.length}) · hint reveals 1 letter ({hintPrice} coins)</span>
          </p>
        )}

        <div className="grid lg:grid-cols-[minmax(0,1fr)_320px] gap-6 items-start">
          <div className="relative" onClick={() => inputRef.current?.focus()}>
            <input
              ref={inputRef}
              onKeyDown={onKeyDown}
              onChange={onChange}
              className="absolute opacity-0 w-px h-px pointer-events-none"
              aria-label="Type crossword letters"
              autoCapitalize="characters"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
            />
            <div
              className="grid gap-[2px] mx-auto"
              style={{ gridTemplateColumns: `repeat(${puzzle.width}, minmax(0, 1fr))`, maxWidth: puzzle.width * 42 }}
              role="grid"
              aria-label="Crossword grid"
            >
              {puzzle.grid.flatMap((row, r) =>
                row.map((sol, c) => {
                  const k = key(r, c);
                  if (sol === null) return <div key={k} className="aspect-square" aria-hidden />;
                  const inWord = wordCells.includes(k);
                  const isCursor = cursor === k;
                  const isLocked = locked(k);
                  return (
                    <button
                      key={k}
                      role="gridcell"
                      aria-label={`Row ${r + 1}, column ${c + 1}${letters[k] ? `, ${letters[k]}` : ', empty'}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        selectCell(k);
                      }}
                      className={`relative aspect-square rounded-[4px] border text-[min(4.5vw,18px)] font-bold flex items-center justify-center select-none ${
                        isLocked
                          ? 'bg-green-50 border-green-600/50 text-green-800 dark:bg-green-950/40 dark:text-green-300'
                          : isCursor
                            ? 'bg-blue-100 border-blue-500 text-slate-900 dark:bg-blue-950/60 dark:text-slate-50'
                            : inWord
                              ? 'bg-blue-50 border-blue-300 text-slate-900 dark:bg-slate-800 dark:border-slate-600 dark:text-slate-50'
                              : 'bg-white border-slate-300 text-slate-900 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-50'
                      }`}
                    >
                      {numbers.has(k) && <span className="absolute top-0 left-0.5 text-[8px] leading-none font-semibold text-slate-500">{numbers.get(k)}</span>}
                      {letters[k] ?? ''}
                    </button>
                  );
                }),
              )}
            </div>
          </div>
          <Card className="p-4 space-y-4">
            {clueList('across')}
            {clueList('down')}
          </Card>
        </div>
      </div>
    </PageWrapper>
  );
};
export default Crossword;
