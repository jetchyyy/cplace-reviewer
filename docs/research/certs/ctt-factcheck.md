# CTT Fact-Check Report

Audited by `cert-fact-checker` on 2026-12-05.

## Files Audited
- `src/data/quizzes/ctt.json` (90 questions: `ctt-001` to `ctt-090`)
- `src/data/flashcards/ctt.json` (70 flashcards: `fc-ctt-001` to `fc-ctt-070`)
- `src/data/glossary/ctt.json` (35 terms: `gl-ctt-001` to `gl-ctt-035`)
- `src/data/lightning/ctt.json` (35 statements: `lt-ctt-001` to `lt-ctt-035`)

## Findings & Fixes
No arithmetic, rate, or deadline errors were found. All 63 computation questions in `quizzes/ctt.json` and flagged EOPT/RR 29-2025/RPVARA/withholding rules were verified.

Three minor EOPT wording/citation updates were applied:
1. `src/data/quizzes/ctt.json` (`ctt-071`): Updated `"gross receipts"` to `"gross sales"` and updated reference to `"NIRC Sec. 117 as amended by RA 11976"`.
2. `src/data/flashcards/ctt.json` (`fc-ctt-054`): Updated Sec. 118 international carriers from `"gross receipts"` to `"gross sales"`.
3. `src/data/glossary/ctt.json` (`gl-ctt-025`): Updated citation from `"NIRC Sec. 109(1)(BB), 236(G)"` to `"NIRC Sec. 109(1)(CC), 236(G)"` per EOPT re-lettering.

## Validation
`python3 scripts/validate-cert-content.py CTT all` -> `OK`.
