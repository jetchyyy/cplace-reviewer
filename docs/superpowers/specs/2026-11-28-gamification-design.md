# Gamified study modes ("Play") — design

Date: 2026-11-28 · Status: draft for approval

## Intent

Reviewees should feel like they are playing a game, not studying, while every
game still makes them answer real CPALE material. Today the app offers
traditional modes (practice, graded quiz, mock exam, flip-card flashcards).
This adds a game layer on top: progress that feels like a career, daily
missions, and six game modes, including a crossword and Snakes & Ladders.

## Goals

- A new **Play** page that is the fun front door to studying.
- Progress as a career: XP and ranks, daily missions and badges.
- Six game modes in the first release (all of them, as decided):
  Quick Run, Swipe Cards, Match, Lightning, Crossword, Snakes & Ladders.
- Every game uses the existing subject choice and the existing
  theory / problem-solving choice wherever multiple-choice questions are used.
- Games count toward the existing streak, study activity and mistakes pool,
  so the rest of the app (Home stats, Mistakes, Analytics) stays consistent.

## Non-goals (this release)

- No database, accounts, online rooms, invites, leaderboards or class
  challenges. These are a later phase that needs a backend.
- No changes to Practice, Graded Quiz or Mock Exam behaviour, beyond awarding
  XP when they finish.
- No new question bank. Games use the existing 120 multiple-choice questions.
  New content is limited to the crossword/match glossary and Lightning
  statements (see Content).

## Anti-goals (would count as failure even if it works)

- Feeling punishing: no lives, no losing XP, no "game over" for wrong answers.
  Wrong answers show the correct answer and the explanation, then the game
  continues.
- Games that stop being study: every mode must put CPALE content in front of
  the player on every turn.
- Breaking the Odyssey brand or the Ody guidelines (see Brand).
- Needing a connection: everything must keep working offline as a PWA.

## Constraints

- Existing stack: React + TypeScript, Vite, Tailwind v4, react-router,
  lucide-react icons, recharts. No new heavy dependencies; a small library is
  fine only if it is clearly better than ~100 lines of our own code.
- All state lives on the device in `localStorage` (wrapped in try/catch, as
  today). The app must work if storage is empty or unavailable.
- Mobile first: every game must be playable on a ~360px-wide phone with
  touch, and on desktop with mouse and keyboard.
- Dark and light mode must both work (class-based dark mode is already set up).
- Odyssey brand: Navy, Voyage Orange (accent, sparing), Warm White, Ember for
  orange text on light backgrounds; Poppins headings, Inter body; flat
  surfaces, no gradients. Reuse the theme tokens in `src/styles/index.css`.
- Ody guidelines (enforced by `src/components/common/Ody.tsx`): approved
  expressions only (happy, celebrate, thinking, concerned), at least 64px
  tall, one per view, never on score/result screens, on a warm-white panel
  over navy.

## Decisions made with the product owner

- All six games ship in the first release.
- Snakes & Ladders supports **both** "vs Ody" (one player against Ody as the
  computer) and **same-room play** (2 to 4 people sharing one device and
  taking turns).
- No database for now. Inviting friends = sitting together on one device.

## Progress layer

**XP and ranks** (thresholds are my call and can be tuned):

| Rank | XP needed |
|---|---|
| Reviewee | 0 |
| Audit Staff | 500 |
| Senior Associate | 1,500 |
| Manager | 3,500 |
| Partner | 7,000 |
| Board-Ready CPA | 12,000 |

**XP rules** (my call): correct theory answer +10, correct problem-solving
answer +15, combo bonus +2 per consecutive correct answer (capped at +10),
mission rewards as listed per mission, game completion bonuses per game below.
XP is never deducted. Graded Quiz and Mock Exam also award XP for correct
answers when they finish; Practice, which has no end, awards it each time an
answer is checked. Ranking up shows a short celebration on the
Play page (Ody: celebrate), not on a score screen.

**Daily missions** (my call): three per day, picked from templates. The pick
is stable for the whole day (seeded by the date) and leans toward the
player's weakest subject (lowest accuracy in quiz history, or most entries in
the mistakes pool). Example templates: "Clear 5 TAX theory questions",
"Solve 3 FAR problems without a miss", "Finish a crossword", "Win a Snakes &
Ladders game", "Beat your Lightning best". Each rewards 40 to 80 XP.

**Badges** (my call, about 10 to start): first run, 7-day streak, 30-day
streak, flawless run (10/10), first crossword, crossword with no hints,
Snakes & Ladders win, Lightning 20+, each subject reaching 80% accuracy,
reaching each rank. Earned badges show on the Play page.

## The Play page

The order is: rank card (rank, XP bar, XP to next rank); today's missions with
progress; a grid of the six games; earned badges. A subject picker (All
subjects or one subject) and the theory / problem-solving switch sit above
the games and apply to every game that uses multiple-choice questions. Ody
(happy) greets the player on this page. Add "Play" to the sidebar directly
under Home, and point the Home banner's main button to it. A rough sketch was
reviewed in chat.

## The games

**Quick Run.** 5 or 10 multiple-choice questions from the chosen subject and
type, with instant feedback after each answer and the explanation available.
A combo meter grows with consecutive correct answers. The summary shows XP
earned. Wrong answers go to the mistakes pool, as in Practice.

**Swipe Cards.** This replaces the chore of flip cards with a deck: show the
prompt, tap to reveal the answer, then swipe right "Got it" or left "Not yet"
(buttons and the arrow keys do the same). Spaced repetition decides what comes
back. Each card sits in one of 5 boxes with review gaps of 0, 1, 3, 7 and 14
days; "Got it" moves the card up a box and "Not yet" moves it back to box 1.
The deck is today's due cards from the existing flashcards plus the glossary.
The existing Flashcards page stays as it is.

**Match.** A round of 6 term ↔ meaning pairs from the glossary for the chosen
subject. Tap a term, then its meaning. A wrong pair shakes and resets. The
timer counts up, and the best time per subject is saved. Completion awards XP.

**Lightning.** 60 seconds of true-or-false statements. A correct answer adds
+1; a wrong answer flashes the correct answer briefly and play continues. The
best score per subject is saved, and each correct answer earns +5 XP.

**Crossword.** A small grid with 6 to 10 words from the glossary for the
chosen subject; answers are single words of 3 to 10 letters. There is a daily
puzzle per subject (the same layout all day, seeded by the date) plus a "New
puzzle" button. Tap a cell or a clue to select a word, then type (on phones
via the on-screen keyboard). A word locks green when it is fully correct.
"Reveal a letter" is the hint. Each hint lowers that puzzle's completion
reward (60 XP, minus 10 per hint, minimum 0); total XP never drops. Layouts
are generated on the device; the generator must fall back gracefully, for
example by using fewer words, if a layout fails.

**Snakes & Ladders.** An 8×8 board (64 squares) with about 5 ladders and 5
snakes, chosen from 2 or 3 fixed board layouts. Players roll a die by tapping.
- Landing at the foot of a ladder asks a question: correct = climb, wrong =
  stay put.
- Landing on a snake's head asks a question: correct = dodge, wrong = slide
  down.
- No exact roll is needed to finish; the first to reach 64 wins.
- Questions come from the chosen subject and type and do not repeat within a
  game.

Modes:
- **vs Ody:** turns alternate between the player and Ody. Ody "answers"
  correctly with a set probability (Easy 50%, Normal 65%, Hard 80%; default
  Normal). On Ody's turn, Ody's artwork (at least 64px, thinking or
  celebrate) shows in the turn panel. The token on the board is a simple
  "ODY" disc, because the artwork can't go below 64px.
- **Same-room:** 2 to 4 players type names and pick a token colour, then pass
  the device around. Each player answers their own questions. Only player 1
  (the device owner) earns XP, mission progress and mistakes-pool entries; the
  others play for fun.

Winning awards +50 XP to player 1 if they win. A game in progress is saved,
so closing the app does not lose it.

## Content

New content files under `src/data/`. I will write them as part of the build;
a CPA should review them for accuracy before release.

- `glossary.json`: about 30 entries per subject (about 180 in total). Each
  entry has an id, subject code, `answer` (one word, A to Z only, 3 to 10
  letters, e.g. AUDIT, TRAIN, VAT), `clue` (a short crossword clue),
  `meaning` (a short definition for Match), and `reference`. Used by
  Crossword, Match and Swipe Cards.
- `lightning.json`: about 30 true-or-false statements per subject (about 180
  in total). Each has an id, subject code, statement, true/false value, a
  one-line correction shown when the answer is wrong, and a reference.
- Swipe Cards also reuses the existing `flashcards.json`.

The question bank is small (20 per subject, and some subject/type
combinations have only 2 to 5 questions). Games must handle small pools: Quick
Run caps the length at the pool size, and Snakes & Ladders reuses questions
only after the pool runs out.

## Storage

Add new `localStorage` keys alongside the existing `cpa-*` keys, for example:
- `cpa-game-progress`: XP, earned badges, today's missions and their
  progress, best scores per game and subject.
- `cpa-srs`: Swipe Cards boxes and due dates per card.
- `cpa-snl-save`: a Snakes & Ladders game in progress.

Games must update the same streak, daily activity and stats as quizzes do.
Pull that logic out of `useQuiz.finishQuiz` into one shared helper that both
quizzes and games call, so the streak and Home stats count game play. Settings
has a "Reset progress" action (`handleResetProgress` in
`src/pages/Settings.tsx`) that removes a fixed list of keys; add the new keys
to it.

## Accessibility

- Every game is fully usable by keyboard (arrows for swipe, letter keys for
  the crossword, Enter or Space for rolling the die).
- Buttons are at least 44px tall on touch screens.
- Colour is never the only signal: correct and wrong also show an icon and
  text.
- Respect `prefers-reduced-motion`: no shaking, sliding or confetti for users
  who turn motion off.

## Left to the builder

- Component structure, routing paths, and the crossword layout algorithm.
- Animation details and sound (if any; off by default).
- Exact board layouts, mission templates and badge artwork (icons from
  lucide-react are fine).
- Tests and how to verify each game.

## Later phase (needs a database)

Online rooms with invite links or codes, leaderboards, class or review-center
challenges, and syncing progress across devices.

## Done when

- A reviewee can play all six games on a phone and a laptop, in light and dark
  mode, offline.
- Progress (XP, rank, missions, badges, card boxes, a saved Snakes & Ladders
  game) survives closing and reopening the app.
- Game play moves the streak and Home stats, and wrong answers appear in
  Mistakes.
- Ody appears only where the guidelines allow it.
