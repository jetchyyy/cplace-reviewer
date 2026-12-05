# CTT quiz bank: writer notes

File: `src/data/quizzes/ctt.json` (ctt-001 to ctt-090, 18 per topic). Written 2026-12-05.

Mix: 63 problem / 27 theory; 28 easy / 40 medium / 22 hard; answer key A 22, B 22, C 23, D 23. `python3 scripts/validate-cert-content.py CTT quizzes` prints OK.

Rates and thresholds follow `docs/research/certs/ctt.md` section 7 and `docs/research/tax.md`. Where they differ, I followed the CTT brief: the P3.6M dwelling threshold is cited to TRAIN, and non-operating income counts toward the 8% ceiling. The pending P350k exemption bill is not tested. Every deadline used in an answer was checked against the 2026/2027 calendar so it falls on a weekday (May 15, 2026 Fri; Jul 31, 2026 Fri; Oct 20, 2026 Tue; Mar 10, 2026 Tue; Jan 15, 2027 Fri; Jan 25, 2027 Mon).

## Items I'm less than sure of

| Id | Claim | Source relied on |
|---|---|---|
| ctt-004 | Substituted filing rule cited as RR 2-98 Sec. 2.83.4 (as amended by RR 11-2018). The substance (one employer, purely compensation, correct withholding) is standard; the section number is from memory. | NIRC Sec. 51-A; memory |
| ctt-010 | If an 8% taxpayer's sales exceed P3M during the year, income tax for the whole year is recomputed at graduated rates and the 8% payments are credited. | RR 8-2018 Sec. 2 (from memory, not re-fetched) |
| ctt-015 | The CBA/productivity incentive (P12,000 a year) is a de minimis item, separate from the P90,000 limit. | RR 29-2025 as summarized in tax.md and ctt.md (PwC/Grant Thornton, secondary) |
| ctt-017 | The monetary value of employer-paid amortization on a car registered in the employee's name is the full amount paid (grossed up at 65%). | RR 3-98 valuation rules (memory) |
| ctt-024 | Corporate OSD (40% of gross income) is combined with the 20% MSME rate. | NIRC Sec. 34(L); RR 16-2008 (memory) |
| ctt-031 | Form 1702Q is due 60 days after the quarter closes (Aug 29 for Q2). | ctt.md filing table (taxify.ph, secondary) |
| ctt-033 | Interest arbitrage limit is 20% of interest income subject to final tax under CREATE (33% under TRAIN). | NIRC Sec. 34(B)(1) as amended by RA 11534 (memory) |
| ctt-035 | Form 1702-MX is for corporations with mixed income (ITH and regular). | BIR form descriptions (memory) |
| ctt-036 | SCIT base is "gross income earned" (sales less direct costs); RBELT doesn't apply to SCIT enterprises. Reference cites "Title XIII (Secs. 293-294)" generically because I'm unsure of the exact subsection. | tax.md (CREATE MORE, RR 7-2025) |
| ctt-049 | The 20% advance-payment discount is under LGC Sec. 251. The LGC rule is not changed by RPVARA. | RA 7160 Sec. 251 (memory); RPVARA effect on discounts not verified |
| ctt-052 | Corporate community tax: P500 + P2 per P5,000 of RP assessed value + P2 per P5,000 of gross receipts, capped at P10,000. | RA 7160 Sec. 158 (memory) |
| ctt-053 | 30%/70% sales allocation between the principal office and the factory city. | RA 7160 Sec. 150(b) (memory; not re-fetched) |
| ctt-054 | LBT protest is due within 60 days of the assessment; the treasurer decides in 60 days; appeal goes to court within 30 days. | RA 7160 Sec. 195 (memory) |
| ctt-060 | A house and lot priced above P3.6M is VATable on the whole price, not just the excess. | RR 1-2024; TRAIN Sec. 109(1)(P) (per tax.md and ctt.md FLAG 1) |
| ctt-062 | EOPT Sec. 110(D) conditions: credit sale, agreed period lapsed, unpaid, output VAT previously reported and paid. The buyer reduces its input VAT. | tax.md; RR 3-2024 (memory) |
| ctt-063 | Transitional input VAT is 2% of inventory or actual VAT paid, whichever is higher. | NIRC Sec. 111(A) (memory) |
| ctt-066, ctt-067 | Digital services: an NRDSP remits on B2C sales; a VAT-registered buyer "withholds and remits" under reverse charge on B2B sales and may claim it as input VAT. The exact remittance form (e.g. 1600-VT) is deliberately not tested. | tax.md summary of RA 12023 / RR 3-2025 / RR 14-2025 (secondary) |
| ctt-071 | The 3% common carrier tax on land passenger carriers applies regardless of VAT registration. | NIRC Sec. 117; tax.md flashcard 30 |
| ctt-073 | Rental ATC WC100 (corporate lessor) / WI100 (individual) at 5%. The EWT base excludes VAT shown separately. Individuals in business must withhold on rent. | WebSearch 2026-12-05 (qne.com.ph and Sprout tables; RMO 38-2018 not fetched in full); RR 2-98 (memory) |
| ctt-074, ctt-075 | Professional-fee ATCs: WI010 5% / WI011 10% (P3M; VAT-registered payee goes to 10%); WC010 10% / WC011 15% (P720k). | WebSearch 2026-12-05 (secondary tables citing RR 11-2018 / RMO 38-2018) |
| ctt-076, ctt-073 | 0619-E is still used in 2026 for the first two months of each quarter, due on the 10th of the following month for manual filers (eFPS groups are staggered). 1601-EQ is due on the last day of the month after the quarter. | WebSearch 2026-12-05 (PwC 2026 tax calendars list 0619-E monthly); ctt.md table |
| ctt-077 | Form 2307 must be furnished by the 20th day after the close of the quarter. | ctt.md (RR 2-98 Sec. 2.58, not re-fetched) |
| ctt-078 | Contractor ATC WC120 at 2%, cited as RR 2-98 Sec. 2.57.2(E). | Memory; not verified on bir.gov.ph |
| ctt-079 | The December 1601-C is due January 15 for non-eFPS filers. | ctt.md (RR 2-98, not re-fetched) |
| ctt-088 | Micro/small taxpayers pay a 10% surcharge and 6% interest. | tax.md flashcard 7 (RA 11976, RR 6-2024) |
| ctt-089 | EOPT "file and pay anywhere" covers any AAB, RDO (through an RCO) or authorized tax software provider. Cited with RR 4-2024. | RA 11976 Sec. 56 wording (memory); the RR number is not verified |
| ctt-090 | TWA rates of 1% on goods and 2% on services, cited as RR 2-98 Sec. 2.57.2(I) as amended by RR 31-2019 and RR 24-2025. The section letter is from memory. | tax.md (RR 24-2025) |

## Deliberate choices

- ATC codes are tested only for the six codes surfaced by the search (WI010/WI011/WC010/WC011/WI100/WC100) plus WC120. TWA, e-marketplace and RMC 36-2026 codes are not tested.
- Real property is valued at the higher of zonal or assessor's value, with an RPVARA caveat in the explanation (ctt-012).
- RPT delinquency interest isn't tested, since I couldn't confirm whether RPVARA changed it.
