# CAT study aids: writer notes (flashcards, glossary, lightning)

Written 2026-12-05. Files: `src/data/flashcards/cat.json` (70), `src/data/glossary/cat.json` (35), `src/data/lightning/cat.json` (35, 16 true = 46%). `python3 scripts/validate-cert-content.py CAT study` prints OK.

Law is stated as of December 2026, following `docs/research/certs/cat.md` section 7 and `docs/research/tax.md`. Repealed rules (personal exemptions, IAET, corporate GIT, ORs as primary documents, 2550M, P82,000 cap, 1% percentage tax) appear only in false Lightning items or in fc-cat-062 as "no longer current".

## Payroll contribution rates (checked by WebSearch on 2026-12-05)

| Item | Claim | Source relied on | Confidence |
|---|---|---|---|
| fc-cat-051, lt-cat-025 | SSS 15% of MSC (10% employer / 5% employee) from Jan 2025; MSC P5,000–P35,000 | sss.gov.ph notice (https://www.sss.gov.ph/?p=74788, seen in search results; the page timed out when fetched), Grant Thornton, Forvis Mazars. One Manila Bulletin article says a P20,000 maximum, but that conflicts with the SSS notice and every other source. That the rate still holds in 2026 comes only from Xero PH. | Medium-high. The circular number was not confirmed, so the reference cites only "RA 11199; SSS 2025 contribution schedule". |
| fc-cat-051 | The employer also pays an employer-only EC contribution | General knowledge; amount deliberately omitted | Medium |
| fc-cat-052, lt-cat-026, gl-cat-028 | PhilHealth 5% shared equally; floor P10,000, ceiling P100,000; P500–P5,000 a month | PhilHealth Advisory PA2025-0002 and Circular 2020-0005 (philhealth.gov.ph, seen in search results). That it is unchanged in 2026 comes only from a Globe blog; no 2026 PhilHealth advisory was found. | Medium-high |
| fc-cat-053 | Pag-IBIG 2% + 2% on an MFS cap of P10,000 (P200 max each) from Feb 2024 under HDMF Circular 460; 1% employee rate at P1,500 or below | Grant Thornton and Forvis Mazars summaries, PNA, Xero PH (unchanged for 2026). The circular PDF is a scanned image and could not be read. | Medium. Check against the HDMF circular text. |

## Other items I'm less than sure of

| Id | Claim | Source relied on |
|---|---|---|
| fc-cat-014 | Framework choice "per SEC rules"; PFRS for SMEs 2015 expenses all borrowing and development costs and amortizes goodwill; SMEs 3rd Ed. and PFRS 18 effective 1 Jan 2027 | cat.md sec. 7 / far.md for dates; the SMEs simplifications come from general knowledge of the 2015 standard (Secs. 18, 19, 25). SEC size thresholds were left out on purpose. |
| fc-cat-043 | Overtime +25% on ordinary days; rest day / special day +30%; regular holiday 200%; OT on a rest day or holiday +30% of that day's hourly rate | Labor Code Book III and DOLE holiday-pay rules (general knowledge, not re-fetched). The reference says "Book III" without article numbers because of the renumbering. |
| fc-cat-044 | Night differential is at least 10% for work from 10 PM to 6 AM, computed on the rate for that day | Labor Code (general knowledge) |
| fc-cat-045, lt-cat-028 | 13th-month pay is basic salary / 12, for rank-and-file employees with at least one month of service, paid by Dec 24 | PD 851 and its revised guidelines (general knowledge) |
| fc-cat-048 | TRAIN 2023+ graduated table brackets and base amounts | tax.md (2023 table) and NIRC Sec. 24(A)(2) |
| fc-cat-049, lt-cat-027 | MWE exemption covers SMW, holiday, OT, night differential and hazard pay | NIRC Sec. 24(A)(2) as amended by TRAIN (general knowledge) |
| lt-cat-022 | Reference "NIRC Sec. 32(B)(7)(f)" for mandatory contributions and union dues | General knowledge of the section numbering; the subsection letter is unverified |
| fc-cat-054 | 1604-C and 2316 are due Jan 31; substituted filing applies to qualified employees with one employer | RR 2-98 / RR 11-2018 as generally applied (general knowledge). The 1601-C day-of-month deadline was left out on purpose. |
| fc-cat-063 | 1701Q due May 15, Aug 15 and Nov 15; 1701 due Apr 15; 1702Q within 60 days after quarter close; 1702-RT due the 15th day of the 4th month | NIRC Secs. 74, 75, 77 (general knowledge) |
| fc-cat-061 | MSME 20% RCIT test is net taxable income of P5M or less AND total assets excluding land of P100M or less; excess MCIT is creditable for 3 years | tax.md |
| fc-cat-064 | 20% final tax on bank interest given as the final-withholding example; BIR Form 2307 for creditable withholding | tax.md (CMEPA 20%); 2307 is general knowledge |
| fc-cat-065 | RR 6-2026 requires CWT as a separate line on the invoice | tax.md only; I did not check the RR myself |
| fc-cat-066, fc-cat-069 | 2550Q and 2551Q are both due within 25 days after quarter end | tax.md (2550Q); 2551Q from general knowledge |
| fc-cat-070, gl-cat-033, lt-cat-034 | Surcharge 25% / 10% (micro and small), 50% for fraud; interest 12% / 6% | tax.md (RR 6-2024) |
| lt-cat-032 | Reference "NIRC Sec. 114 as amended by RA 10963" for quarterly VAT filing | tax.md says quarterly filing applies from Jan 1, 2023 under TRAIN; the section number is from general knowledge |

The cost accounting, budgeting and CVP items (topics 2 and 3) are standard textbook material. They have no law-currency risk and are not listed. All content is original wording.
