# CAT Fact-Check Report

Audited by `cert-fact-checker` on 2026-12-05.

## Files Audited
- `src/data/quizzes/cat.json` (90 questions: `cat-001` to `cat-090`)
- `src/data/flashcards/cat.json` (70 flashcards: `fc-cat-001` to `fc-cat-070`)
- `src/data/glossary/cat.json` (35 terms: `gl-cat-001` to `gl-cat-035`)
- `src/data/lightning/cat.json` (35 statements: `lt-cat-001` to `lt-cat-035`)

## Findings & Verification
**No arithmetic, factual, legal, or ambiguity errors found.**

1. **Web-Verified Citations & 2025–2026 Rates:**
   - **NIRC Sec. 32(B)(7)(f)** (`cat-055`, `lt-cat-022`): Confirmed exact subsection excluding mandatory GSIS, SSS, Medicare (PhilHealth), Pag-IBIG contributions and union dues.
   - **NIRC Sec. 32(B)(7)(e)** (`cat-061`, `lt-cat-023`): Confirmed ₱90,000 combined exclusion cap for 13th-month pay and other benefits under TRAIN.
   - **RR 2-98 Sec. 2.79(B)(5)(b)** (`cat-072`): Confirmed exact subsection for the Year-End Adjustment (annualization).
   - **RR 29-2025** (`cat-062`, `fc-cat-047`, `gl-cat-024`): Confirmed effective January 6, 2026 (rice subsidy ₱2,500/month, uniform/clothing ₱8,000/year; excess pooled into ₱90,000 cap per RR 11-2018).
   - **SSS Circular No. 2024-006** (`cat-064`, `cat-065`, `fc-cat-051`, `lt-cat-025`): Confirmed 15% of MSC (5% EE / 10% ER) effective Jan 1, 2025 and unchanged for 2026; MSC ₱5,000–₱35,000; EC employer-only; MPF/WISP above ₱20,000 MSC.
   - **PhilHealth** (`cat-066`, `fc-cat-052`, `gl-cat-028`, `lt-cat-026`): Confirmed 5% split 50/50, floor ₱10,000, ceiling ₱100,000, unchanged for 2026.
   - **HDMF Circular No. 460** (`cat-064`, `cat-065`, `fc-cat-053`): Confirmed 2% EE / 2% ER for MFS > ₱1,500, MFS cap ₱10,000 (max ₱200 each), unchanged for 2026.
   - **EOPT (RA 11976) ARF Abolition** (`cat-089`): Confirmed RMC 14-2024 and RR 7-2024 abolished the ₱500 Annual Registration Fee effective Jan 22, 2024.
   - **RR 6-2026** (`fc-cat-065`): Confirmed amends Sec. 6(B) of RR 7-2024 to require applicable CWT as a separate line item on sales invoices.
   - **DOLE / PD 851 / TRAIN / CREATE / EOPT / PFRS for SMEs**: All rules are accurate, and no repealed rules are presented as current.
2. **Arithmetic & Answer Keys:** All computation items across all 5 topics were independently recomputed and verified against `options`, `answer` indices, and `explanation`s.

## Validation
`python3 scripts/validate-cert-content.py CAT all` -> `OK`.
