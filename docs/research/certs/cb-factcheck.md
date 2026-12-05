# CB Fact-Check Report

Audited by `cert-fact-checker` on 2026-12-05.

## Files Audited
- `src/data/quizzes/cb.json` (90 questions: `cb-001` to `cb-090`)
- `src/data/flashcards/cb.json` (70 flashcards: `fc-cb-001` to `fc-cb-070`)
- `src/data/glossary/cb.json` (35 terms: `gl-cb-001` to `gl-cb-035`)
- `src/data/lightning/cb.json` (35 statements: `lt-cb-001` to `lt-cb-035`)

## Findings & Fixes
**No errors found; no edits were required to any JSON file.**
1. **Arithmetic & Answer Keys:** Recomputed every computational item across `quizzes/cb.json` and `flashcards/cb.json`. All calculations, `answer` indices, distractors, and explanations are accurate and unambiguous.
2. **Bookkeeping & Accounting Mechanics:** Verified double-entry, periodic/perpetual inventory, FOB terms, adjusting/closing/reversing entries, 10-column worksheet, bank reconciliation, error correction/counterbalancing errors, incomplete records, special journals, and the voucher system.
3. **Web-Verified Regulatory Items:**
   - **SEC MC 4-2026 & SEC MC 6-2026 (`cb-048`, `fc-cb-042`, `lt-cb-021`):** Confirmed SEC MC 4-2026 raised the audit threshold from ₱600k to ₱3M (assets or liabilities), with exempt corporations filing a sworn Statement of Management's Responsibility. SEC MC 6-2026 is unrelated (cash-based Authorized Capital Stock increases).
   - **PFRS for Small Entities & Micro Entities (`cb-046`, `cb-047`, `fc-cb-040`, `fc-cb-041`, `gl-cb-019`, `lt-cb-018`, `lt-cb-019`):** Confirmed SEC MC 5-2018 tiers and that PFRS for SEs retains the cost model for PPE and has no OCI.
   - **EOPT Invoicing (`cb-015`, `cb-085`, `cb-086`, `fc-cb-005`, `fc-cb-067`, `gl-cb-005`, `gl-cb-034`, `lt-cb-004`, `lt-cb-033`):** Confirmed RA 11976 / RR 7-2024 rules.
   - **BIR Books & Retention (`cb-087`, `cb-088`, `fc-cb-066`, `gl-cb-033`, `lt-cb-034`):** Confirmed NIRC Sec. 232, NIRC Sec. 235 (5-year retention), and ORUS registration deadlines (Jan 15 bound loose-leaf, Jan 30 computerized).
   - **Payroll (`cb-089`, `cb-090`, `fc-cb-069`, `fc-cb-070`, `gl-cb-035`, `lt-cb-035`):** Rates in `cb-089`/`cb-090` are supplied in the stems; PD 851 and ₱90,000 cap are accurate.

## Validation
`python3 scripts/validate-cert-content.py CB all` -> `OK`.
