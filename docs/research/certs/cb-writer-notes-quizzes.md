# CB quiz bank: writer notes

File: `src/data/quizzes/cb.json` (cb-001 to cb-090, 18 per topic). Validator: `python3 scripts/validate-cert-content.py CB quizzes` prints OK.

**Mix:**
- Category: 65 problem and 25 theory (72% problem).
- Difficulty: 31 easy, 40 medium and 19 hard.
- Answer key: A 23, B 23, C 22, D 22, balanced within each topic too.
- Topic 5 has 6 of 18 items (33%) on payroll and compliance: cb-085 to cb-090. They cover 2 on EOPT invoicing, 2 on BIR books and 2 on basic payroll deductions. The other 12 cover special journals, subsidiary ledgers, the voucher system and the combination journal.

I wrote every item and recomputed every number. No item was taken from NIAT, ICB or review-center material. All the pure bookkeeping items (accounting cycle, merchandising, bank reconciliation, error correction, incomplete records, ratios) rely on standard textbook mechanics. I have no doubts about them.

## Items whose facts I am less than sure of

| id | Claim | Source relied on | Doubt |
|---|---|---|---|
| cb-046 | PFRS for Small Entities has no OCI, uses the cost model for PPE, and entities with assets above P350M generally use full PFRS | cb.md §7 ("No OCI concept and no statement of comprehensive income"); SEC MC 5-2018 tier thresholds as I remember them | PwC (2026) mentions proposed amendments to PFRS for SEs. If they are adopted and add OCI or revaluation, update this item. I did not re-check the P350M large-entity figure against the circular this session. |
| cb-047 | A micro entity (total assets and liabilities each P3M or less) may use the income tax basis or elect PFRS for Small Entities | cb.md §7 ("≤₱3M may use the income-tax basis or PFRS for Small Entities") | The brief rates this as secondary. far.md uses "<₱3M". I followed the brief's "at or below". |
| cb-048 | SEC MC 4-2026: corporations with total assets or liabilities of P3M or less need no audited FS for FYs ending on or after 31 Dec 2025, and file a sworn Statement of Management's Responsibility | cb.md §7 | The brief flags that **SEC MC 6-2026** "removed a distinction" and that its effect is unverified. Re-check before release. |
| cb-085 | Under EOPT (RA 11976) and RR 7-2024, the invoice is the sole primary document for goods and services, and the OR is supplementary | cb.md §7; tax.md (EOPT section) | Low doubt. |
| cb-086 | VAT-registered sellers issue an invoice for every sale. Non-VAT sellers issue one for sales of P500 or more, and below that may issue a daily summary invoice unless the buyer asks | cb.md §7 and tax.md give the P500 threshold. The detail about the daily summary invoice is from my own knowledge of RR 7-2024. | The summary-invoice detail is only in the explanation, not in the keyed answer. Verify the exact RR 7-2024 wording. |
| cb-087 | NIRC Sec. 232 (TRAIN): books must be audited by an independent CPA if annual gross sales, earnings, receipts or output exceed P3,000,000. This covers individuals in business. | cb.md §7 | Distractor A mentions "simplified records", and the brief rates the simplified-record threshold (P200k vs. P1M) as **unverified**. The item does not state that threshold; it only says P4.2M is far above it. |
| cb-088 | Loose-leaf books for CY2026 are bound and registered through ORUS by 15 Jan 2027, and computerized books by 30 Jan 2027 (the computerized date is in the explanation) | cb.md §7 (RMC 4-2026, RMC 65-2025) | The brief rates this secondary. Verify RMC 4-2026 on bir.gov.ph. If 15 Jan falls on a weekend in another year, check the next-working-day rule. |
| cb-089 | Employee shares: SSS 5% of MSC with a P35,000 maximum, PhilHealth 2.5%, Pag-IBIG P200. The withholding tax of P1,900 is given, not computed. | **Rates are stated in the stem**, as instructed, and are consistent with cb.md §7 | No 2026 web check was done because the stem supplies every rate. The P1,900 withholding is a given figure, not a computed TRAIN table amount. |
| cb-090 | Employer shares: SSS 10% of MSC (maximum P35,000) plus a P30 EC premium, PhilHealth 2.5%, Pag-IBIG P200 | Stated in the stem; cb.md §7 (EC P30 when MSC is P15,000 or more) | Same as cb-089. |
| cb-015 | VAT-inclusive P112,000 splits into P100,000 revenue and P12,000 output VAT. A sale of services on account is recorded when invoiced. | NIRC Sec. 108 as amended by EOPT (VAT on services is now on gross sales, not gross receipts) per tax.md | Low doubt. |
| cb-018 | The owner withdraws goods at cost: Dr Drawing; Cr Merchandise Inventory | Standard textbook treatment | The store is made non-VAT on purpose, to avoid deemed-sale VAT (Sec. 106(B)). Some local texts credit Purchases under the periodic system; this item uses the perpetual system to avoid that split. |

## Other notes

- cb-019 (accrued salaries) uses a fiscal year ending Wednesday, 30 June 2027. I checked the weekday with Python. I avoided 31 Dec 2026, which is a Thursday.
- cb-008 (FOB destination) and cb-013/cb-014 (freight terms) follow the standard PH textbook convention: Freight-In for the buyer, Freight-Out for the seller, and no discount on reimbursed freight.
- cb-017 (net method, Purchase Discounts Lost) is a slightly advanced topic for Level 1. I kept it as one of the hard items.
