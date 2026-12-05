# CAT quiz bank: writer notes for the fact-checker

File: `src/data/quizzes/cat.json` (cat-001 to cat-090, 18 per topic). Validator: `python3 scripts/validate-cert-content.py CAT quizzes` prints OK.

Topic id ranges: cat-001–018 accounting cycle; cat-019–036 cost accounting; cat-037–054 budgeting/standard costing/CVP; cat-055–072 payroll; cat-073–090 business tax.

All computations were worked by hand and checked again. The cost, budgeting and CVP items (cat-019–054) rest on stable textbook methods. The items below are the ones whose **facts** (not arithmetic) I am less than fully sure of.

## Payroll rates (verified 2026-12-05 by web search)

| Rate | What I found | Source |
|---|---|---|
| SSS | 15% of MSC (EE 5%, ER 10%); MSC P5,000–P35,000 from Jan 2025 | sss.gov.ph news item; Grant Thornton PH on SSS Circular 2024-006 (dated 19 Dec 2024); KPMG/Vialto alerts. Xero PH says it is unchanged for 2026 (secondary) |
| PhilHealth | 5%, floor P10,000, ceiling P100,000, split 50/50 | PhilHealth Advisory PA2025-0002 (2025). **I found no 2026 rate circular**; secondary sources say there is no 2026 change |
| Pag-IBIG | 2% EE / 2% ER on fund salaries above P1,500; MFS P10,000 (max P200 each) | HDMF Circular No. 460 (Jan 2024, eff. Feb 2024), via a Grant Thornton-hosted copy and Forvis Mazars |

As a safeguard, the computation items **state the rates in the stem** (cat-064, cat-065, cat-066), so the answer keys stay right even if a rate changes.

## Items to check

| ID | Claim | Relied on |
|---|---|---|
| cat-064, cat-065 | SSS 5%/10% of a P30,000 MSC; PhilHealth 5% split equally; Pag-IBIG 2% each capped at P10,000. Answers are P2,450 (EE) and P3,950 (ER, EC excluded). Part of the SSS contribution above MSC P20,000 goes to the MPF/WISP; the total is still 15%, so the numbers hold. | Rates are given in the stem; see the sources above |
| cat-066 | PhilHealth premium ceiling P100,000 at 5%, giving an EE share of P2,500 | PhilHealth PA2025-0002; RA 11223. The stem says "applicable from 2025". **Confirm nothing changed in 2026.** |
| cat-062 | RR 29-2025 de minimis ceilings: rice P2,500/month, uniform P8,000/year, effective 6 Jan 2026. Excess de minimis is added to the P90,000 "other benefits" pool. | tax.md §A.10 and flashcard 12; RR 11-2018 for the pooling rule. The ceilings are given in the stem. |
| cat-057 | Rest-day overtime = hourly rate x 130% x 130% (P169/hr) | DOLE Handbook on Workers' Statutory Monetary Benefits (my recall of the standard computation) |
| cat-058 | Regular holiday worked = 200%; rest day + regular holiday = 260% (distractor); special day / rest day = 130% (distractor) | DOLE Handbook (recall) |
| cat-060 | OT pay is excluded from "basic salary" for 13th-month purposes; unpaid absences reduce it | PD 851 Revised Guidelines (1987) (recall) |
| cat-063, cat-072, cat-078, cat-079 | TRAIN 2023+ table: 0 / 15% over 250k / 22,500 + 20% over 400k / 102,500 + 25% over 800k / 402,500 + 30% over 2M | NIRC Sec. 24(A)(2)(a) as amended by TRAIN; tax.md |
| cat-070 | Under RR 11-2018 an MWE does not lose the exemption on receiving other benefits; only the taxable excess is taxed | RR 11-2018 (recall). Worth confirming the precise wording. |
| cat-072 | Citation "RR 2-98 Sec. 2.79(B)(5)" for the year-end adjustment | Recall; **the section number is the least certain part**. The concept is standard. |
| cat-055 | Citation "NIRC Sec. 32(B)(7)(f)" for the exclusion of mandatory contributions | Recall of the TRAIN numbering; please confirm the paragraph letter |
| cat-073 | Under EOPT, the invoice is the primary document for goods and services; the OR is supplementary | RA 11976; RR 7-2024; brief §7 |
| cat-076 | VAT threshold P3M; once exceeded, the person is liable for VAT from the first day of the month after the threshold was exceeded | Sec. 236(G) (tax.md). The "first day of the following month" detail is from RR 16-2005 as I recall it, and only the explanation uses it, not the key. |
| cat-077 | Sec. 116 at 3% since 1 Jul 2023; 1% from Jul 2020 to Jun 2023 (distractor) | tax.md; CREATE |
| cat-080, cat-081 | MSME 20% requires taxable income ≤ P5M AND assets excl. land ≤ P100M; MCIT 2% from the 4th taxable year following commencement | tax.md flashcard 14; NIRC Sec. 27(E) |
| cat-082 | IAET and corporate GIT were repealed by CREATE; personal exemptions were removed by TRAIN; MCIT is back at 2% from 1 Jul 2023 | tax.md §A.2 and §C; brief §7 |
| cat-084 | Micro/small: 10% surcharge, 6% interest; 50% fraud surcharge unchanged | tax.md flashcard 7; RR 6-2024 and RR 8-2024 |
| cat-085 | Medium taxpayer: 25% surcharge + 12% interest on the basic tax only (simple interest, half a year) | NIRC Secs. 248 and 249 as amended by TRAIN/EOPT. The "exactly six months = 1/2 year" simplification is stated in the stem. |
| cat-086 | EOPT: VAT on services is based on gross sales, so it is reported in the quarter of invoicing, not of collection | tax.md §C and flashcard 26; RR 3-2024 |
| cat-087 | 2550Q quarterly, within 25 days after the quarter ends; 2550M no longer required since 2023 | tax.md flashcard 25 |
| cat-089 | EOPT abolished the P500 ARF (Sec. 236(B)) effective 22 Jan 2024 | RA 11976. **The citation "RR 4-2024" is uncertain**: the ARF removal may instead be in RMC 14-2024 or another RR. Please verify the issuance number. |
| cat-090, cat-078 | 8% replaces graduated IT and Sec. 116 PT; available only to individuals with gross sales ≤ P3M; purely self-employed get the P250k deduction, mixed-income earners do not | tax.md flashcard 11; RR 8-2018 |
| cat-014 | PFRS for SMEs scope (no public accountability + general purpose FS); the 3rd edition takes effect 1 Jan 2027 | PFRS for SMEs Sec. 1; brief §7 |
| cat-068 | Reference cites PFRS for SMEs Sec. 28 / PAS 19 for employer contributions as short-term benefit expense | Standard; the account names used in the explanation are conventional, not prescribed |

## Notes

- No item tests a repealed rule as current. cat-082 asks which rule is *still* in force, and the repealed rules appear only as distractors.
- All items are original; none were copied from NIAT, review centers or the CPA files.
