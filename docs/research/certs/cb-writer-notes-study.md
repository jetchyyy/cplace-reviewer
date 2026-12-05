# CB study aids: writer notes (flashcards, glossary, lightning)

*Written 2026-12-05. Files: `src/data/flashcards/cb.json` (70), `src/data/glossary/cb.json` (35), `src/data/lightning/cb.json` (35, 18 true = 51%). `python3 scripts/validate-cert-content.py CB study` prints OK.*

## Rate checks done this session (WebSearch, agency sites only)

| Agency | What was confirmed | Source | Used in content? |
|---|---|---|---|
| PhilHealth | Premium is 5% of monthly income in 2026 (PA2026-0042, signed Jul 2026). The ₱10k floor and ₱100k ceiling are confirmed only in PA2025-0002. | philhealth.gov.ph/advisories/2026/PA2026-0042.pdf; PA2025-0002.pdf | **No.** No rate appears in the items. |
| Pag-IBIG | Maximum fund salary is ₱10,000 (Circular 460, Feb 2024). The employer pays 2%, so the maximum is ₱200 each. | pagibigfund.gov.ph Circular 460; Membership_RegularSavings page | **No.** No rate appears in the items. |
| SSS | Total rate is 15%. **No 2026 SSS page states the 10%/5% employer/employee split.** | sss.gov.ph news pages and the My.SSS calculator | **No.** The split was left out. |

None of these rates appears in the content. The payroll items (fc-cb-069, fc-cb-070, lt-cb-035, gl-cb-035) show how to record contributions without quoting rates. That keeps them correct even if the rates change.

## Items whose facts I am less than sure of

| ID | Claim | Source relied on | Why unsure |
|---|---|---|---|
| fc-cb-042, lt-cb-021 | SEC MC 4-2026 raised the mandatory-audit threshold from ₱600,000 to ₱3M of total assets or liabilities. Corporations at or below ₱3M file with a sworn Statement of Management's Responsibility. | Brief section 7 (secondary, PwC); far.md card 38 | Secondary source only. The brief flags that **SEC MC 6-2026 "removed a distinction"**, and its effect is unverified. |
| fc-cb-040, lt-cb-018 | PFRS for Small Entities applies to total assets or liabilities above ₱3M up to ₱100M. It is effective for periods beginning on or after 1 Jan 2019 (SEC MC 5-2018). | Brief section 7 (secondary); far.md | Secondary only. PwC mentions proposed amendments. |
| fc-cb-041, lt-cb-019, gl-cb-019 (MICRO) | A micro entity (≤₱3M) may use the income tax basis or PFRS for Small Entities. | Brief section 7 | I followed the brief's "≤₱3M" wording, which differs from far.md's "<₱3M". |
| fc-cb-066 | EOPT shortened record retention to 5 years (NIRC Sec. 235). | Brief section 7 (secondary) | Not checked against the text of RA 11976. |
| fc-cb-066, lt-cb-034 | Books must be audited by an independent CPA when annual gross sales exceed ₱3M (Sec. 232 as amended by TRAIN). | Brief section 7; general knowledge | Fairly confident, but the brief rates it secondary. |
| gl-cb-033 (LOOSELEAF) | Loose-leaf books need a BIR permit and are bound and registered after year-end via ORUS (RMC 4-2026). | Brief section 7 (secondary) | RMC 4-2026 was not verified. No deadline dates appear in the items. |
| fc-cb-067, lt-cb-033, lt-cb-004, fc-cb-005, gl-cb-005, gl-cb-034 | Under EOPT, the invoice is the primary document and the OR is supplementary. Non-VAT sellers must invoice sales of ₱500 or more, and VAT sellers invoice every sale. | tax.md; brief section 7 (RR 7-2024) | Reused from our own audit. Not re-fetched this session. |
| fc-cb-068 | VAT registration is required above ₱3M in gross sales. Otherwise 3% percentage tax applies (Sec. 116), or individuals may choose the 8% option. | tax.md | Reused from our own audit. The 3% rate rests on CREATE's reversion on 1 Jul 2023. |
| fc-cb-070 | 13th month pay is at least 1/12 of basic salary, paid on or before 24 Dec (PD 851). It is tax-exempt with other benefits up to ₱90,000. | Brief section 7; tax.md | PD 851 was not re-fetched. A House bill to raise the cap to ₱150k is not enacted as of the brief. |
| fc-cb-032 to fc-cb-034 (current/noncurrent definitions) | Current classification uses the 12-month or operating-cycle test and the "no right to defer settlement" test. | General PAS 1 concepts | PFRS for Small Entities wording may differ slightly from PAS 1. The concept is the same. |
| fc-cb-023 | Periodic inventory is updated through Income Summary. Textbooks differ on whether this is done in the adjusting or the closing entries. | General Philippine bookkeeping texts | Practice differs, so both treatments are mentioned. |
| gl-cb-027 (KITING) | Check kiting is a fraud that exploits bank float between accounts. | General auditing knowledge | It is not named in the NIAT outline, though it fits "internal control over cash". |

Everything else is basic double-entry bookkeeping (debits, credits, adjustments, closing, bank reconciliation, special journals and the voucher system). It does not depend on current law. I checked the arithmetic in fc-cb-009, -020, -022, -030, -031, -047, -049 and -053.
