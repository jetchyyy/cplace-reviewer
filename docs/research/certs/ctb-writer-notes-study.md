# CTB study aids: writer notes (flashcards, glossary, lightning)

*Written 2026-12-05. Files: `src/data/flashcards/ctb.json` (70), `src/data/glossary/ctb.json` (35), `src/data/lightning/ctb.json` (35, 18 true = 51%). `python3 scripts/validate-cert-content.py CTB study` prints OK.*

Law basis: `docs/research/certs/ctb.md` §7 and `docs/research/tax.md`, plus the web checks noted below. Items not listed here rest on settled NIRC/TRAIN/CREATE/EOPT rules that the brief and tax.md already confirm.

## Items I am less than sure of

| Id(s) | Claim | Source relied on | Confidence / note |
|---|---|---|---|
| fc-ctb-010, lt-ctb-004, gl-ctb-002 | General rule: loose-leaf books are bound and registered **within 15 days after year end** (Jan 15) | Brief §7 ("traditional" deadline; base RR not read). RMC 4-2026's one-time 2026 move to Jan 31 is noted as an exception | Medium. Base RR not verified. |
| fc-ctb-011 | Computerized books are registered **within 30 days after year end** (Jan 30); RMC 4-2026 moved the 2026 deadline once to Feb 17 | Brief §7 (IGD & Associates; vendor guides) | Medium. Same caveat as above. |
| fc-ctb-013, lt-ctb-005, gl-ctb-006 | Retention cut from 10 to **5 years**, counted from the day after the deadline or the filing date, whichever is later | Web: Grant Thornton PH, KPMG PH and Manila Times summaries of NIRC Sec. 235 as amended by RA 11976 / RR 7-2024 | High (several secondary sources agree; RR text not read). |
| fc-ctb-019 | Buyer's name, address and TIN are required on a VAT invoice when the sale is **P1,000 or more** and the buyer is VAT-registered | Web: one law-firm summary (Alburo) of the EOPT Sec. 113 amendment; KPMG and Forvis Mazars list the buyer details without a threshold | **Low to medium.** The brief also flags this. Check RR 7-2024 Sec. 6 before going live. |
| fc-ctb-017, lt-ctb-010 | VAT-registered sellers issue a VAT invoice for **every sale regardless of amount** | tax.md; KPMG EOPT summary (web) | Medium-high (brief FLAG 3). |
| fc-ctb-016, lt-ctb-009, gl-ctb-010 | The P500 non-VAT threshold, the daily aggregate invoice, and issuing on request | Brief §7; tax.md | High. The P500 is CPI-adjustable every 3 years; no adjusted figure found. |
| fc-ctb-018 | Title "Invoice" as a required element (other names such as "Sales Invoice" are acceptable) | RR 7-2024 / RR 11-2024 summaries via the brief | Medium. I wrote it generically. |
| fc-ctb-021 | Unused ORs may be used as invoices after striking out "Official Receipt" and stamping "Invoice" | Brief §7 (RR 7-2024 / RR 11-2024 summaries) | Medium. The input-VAT cut-off for converted ORs (Dec 31, 2024) is deliberately omitted because it is history. |
| fc-ctb-023, fc-ctb-024, lt-ctb-011, gl-ctb-012 | E-invoicing coverage, Dec 31, 2026 deadline, micro exemption, PTI, and EIS certification within 6 months | Brief §7 (Grant Thornton and Daily Tribune on RMC 98-2026) | Medium-high (secondary sources). |
| fc-ctb-025, fc-ctb-026, lt-ctb-012, lt-ctb-014 | RR 6-2026: CWT on a separate invoice line, effective Oct 16, 2026, stamping of existing invoices; system deadlines Dec 31, 2026 and Mar 31, 2027 | Brief §7 (Daily Tribune, SunStar, Reyes Tacandong, Grant Thornton) | Medium-high. |
| fc-ctb-035 | Output VAT relief on uncollected receivables, with an add-back if later collected and the buyer reducing its input VAT | tax.md (EOPT VAT on uncollected receivables); my reading of the rule | Medium. The detailed conditions are not stated in the item. |
| fc-ctb-031 | Optional VAT registration **cannot be cancelled for 3 years** | NIRC Sec. 236(H) (knowledge) | Medium-high. |
| fc-ctb-044 | The 8% election is made on the first quarterly return (1701Q) or the initial quarterly return of a new business, and is irrevocable for the year | RR 8-2018 (knowledge) | Medium-high. I avoided saying "2551Q" because 8% filers do not file one. |
| fc-ctb-048 | 1702Q is due **within 60 days** after each quarter's close | Brief (knowledge; flagged). Web: PwC/Forvis calendars show fixed dates consistent with 60 days but do not state the rule | Medium. |
| fc-ctb-052 | 1604-C due Jan 31; 1604-E due Mar 1 | Brief §7 table (secondary calendars) | Medium-high. |
| fc-ctb-054 | 2307 issued **within 20 days after the close of the quarter**, or on request when payment is made | Web: RR 2-98 Sec. 2.58(B) as amended by RR 11-2018, quoted by a secondary source ("within twenty (20) days from the close of the quarter"); Respicio; PwC calendar | Medium-high. The brief noted a wording conflict; I followed the RR 11-2018 quote. |
| fc-ctb-055 | EWT rates: professionals 5%/10% (P3M line), rentals 5%, TWA 1% goods / 2% services | tax.md; brief §6 (RR 24-2025) | Medium-high. I left out the e-marketplace rate because the brief's "0.5%" figure is effectively 1% on half of the remittance, and the exact mechanics were not re-verified. |
| fc-ctb-051, lt-ctb-023 | 2316 given by Jan 31 (or on the last payday for separating employees) | Brief §7 (payroll vendor sources) | Medium-high. |
| fc-ctb-058, lt-ctb-031 | Filing and paying anywhere under EOPT; the wrong-venue surcharge was removed | Brief §6 (RR 4-2024) and my reading of EOPT's amendment to Sec. 248 | Medium-high. |
| fc-ctb-062, fc-ctb-063, lt-ctb-029, lt-ctb-030, gl-ctb-031, gl-ctb-032 | Micro and small taxpayers: 10% surcharge and 6% interest | tax.md; RR 6-2024 | Medium-high. Brief FLAG 4: no 2025–2026 amendment was found either way. |
| fc-ctb-063 | Illustration: a P20,000 tax paid 3 months late gives about P300 of interest (computed on 3/12 of a year rather than actual days) | Arithmetic | It says "about". BIR computes interest on actual days. |
| fc-ctb-065, lt-ctb-034 | RR 4-2026 abatement for micro taxpayers: cases open as of Dec 31, 2025, up to P80,000 per year, P5,000 fee via 0605, apply by Dec 31, 2026 | Brief §7 (Grant Thornton) | Medium (single secondary source). The deadline could be extended. |
| fc-ctb-067 | Assessment stages and periods: NOD, PAN reply in 15 days, FLD/FAN protest in 30 days, documents in 60 days | tax.md (NIRC Sec. 228; RR 12-99 as amended) | High. No reply period is given for the NOD on purpose. |
| fc-ctb-070, lt-ctb-033 | Annual ITR due April 15; the CY2025 returns were moved once to May 15, 2026 (RMC 30-2026) | Brief §7 (Forvis Mazars, PMAP) | High. Stated as a one-time exception. |
| lt-ctb-032 | A weekend or holiday deadline moves to the next working day | Brief §7 | High. Reference given as "BIR tax calendar rule" because no single citation was confirmed. |
| gl-ctb-029 (EFPS), gl-ctb-030 (EBIRFORMS) | References RR 9-2001 (eFPS) and RR 6-2014 (eBIRForms) | Knowledge | The citations are medium confidence; the definitions are not in doubt. |
| gl-ctb-014 (SLSP), gl-ctb-023 (SAWT) | References "BIR SLSP rules" / "BIR SAWT rules" (generic) | No specific RR confirmed | The thresholds for filing SLSP are deliberately omitted. |

## Scope choices
- Exam-logistics facts (70% pass mark, fees, Part 2 format) are **not** used in any item; they are unverified per the brief.
- Withholding items stay at the level of which form, when, who files, and the journal entry, to avoid overlapping the CTT writer's computation focus.
- I used the house style's "P" for peso amounts, as in `tax.json`.
