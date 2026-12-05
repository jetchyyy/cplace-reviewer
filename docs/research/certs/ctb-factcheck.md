# Certified Tax Bookkeeper (CTB): Fact-Check Report

*Audited 2026-12-05 against `docs/research/certs/ctb.md`, `docs/research/certs/ctb-writer-notes-quizzes.md`, `docs/research/certs/ctb-writer-notes-study.md`, and current Philippine tax law (NIRC as amended by TRAIN, CREATE, EOPT / RA 11976, RA 12023, and 2024–2026 BIR issuances).*

## Summary
- **Files audited:**
  - `src/data/quizzes/ctb.json` (90 questions)
  - `src/data/flashcards/ctb.json` (70 flashcards)
  - `src/data/glossary/ctb.json` (35 glossary terms)
  - `src/data/lightning/ctb.json` (35 lightning statements)
- **Edits required:** **None.** All 230 items passed legal, factual, arithmetic, and answer-key verification.
- **Validation command:** `python3 scripts/validate-cert-content.py CTB all` — confirmed `OK` by orchestrator.

## Flagged Items Verified
1. **RR 7-2024 Sec. 6 / NIRC Sec. 113(B)(3) (`ctb-032`, `fc-ctb-019`):** Confirmed that for a VAT invoice issued by a VAT-registered seller, the buyer's registered name, business address, and TIN are mandatory when the total sale is **P1,000 or more** AND the sale is made to a **VAT-registered buyer**.
2. **RMC 4-2026 & ORUS Books Registration (`ctb-008`, `ctb-009`, `ctb-014`, `fc-ctb-010`, `fc-ctb-011`, `lt-ctb-004`, `lt-ctb-007`, `gl-ctb-001`, `gl-ctb-002`):** Confirmed RMC 4-2026 (Jan 15, 2026) extended CY 2025 ORUS registration deadlines from Jan 15 to **Jan 31, 2026** (bound loose-leaf) and from Jan 30 to **Feb 17, 2026** (computerized books), with the ORUS QR stamp affixed on the first page of bound loose-leaf books.
3. **Mandatory E-Invoicing (`ctb-024`, `ctb-025`, `fc-ctb-023`, `fc-ctb-024`, `lt-ctb-011`, `gl-ctb-012`):** Confirmed RR 11-2025 as amended by RR 26-2025 and RMC 98-2026 set the compliance deadline at **Dec 31, 2026**, explicitly **exempt micro taxpayers** (<P3M gross sales, even in e-commerce), and require a PTI before issuing e-invoices with EIS certification within 6 months of PTI.
4. **CWT on Invoices (`ctb-026`, `ctb-027`, `ctb-033`, `fc-ctb-025`, `fc-ctb-026`, `lt-ctb-012`, `lt-ctb-014`):** Confirmed RR 6-2026 (effective **Oct 16, 2026**) and RMC 112-2026 (Oct 22, 2026) require showing CWT as a separate line item (`Less: Withholding Tax / Creditable Withholding Tax / CWT`) on the face of the invoice when applicable, allow stamping existing manual invoices until consumed, and set system deadlines of **Dec 31, 2026** (CAS/CBA and e-invoicing) and **Mar 31, 2027** (CRM/POS and other invoicing software).
5. **BIR Form 2307 20-Day Rule (`ctb-065`, `fc-ctb-054`):** Confirmed RR 2-98 Sec. 2.58(B) as amended by RR 11-2018 requires issuance within 20 days from the close of the taxable quarter (or upon demand/request when payment is made).
6. **RR 4-2026 Micro Taxpayer Abatement (`ctb-080`, `fc-ctb-065`, `lt-ctb-034`, `gl-ctb-034`):** Confirmed RR 4-2026 (June 22, 2026) provides one-time abatement for micro taxpayers (<P3M) on open cases as of Dec 31, 2025 with total basic tax and penalties **<= P80,000** per taxable year, upon paying a **P5,000** fee via **BIR Form 0605**, available until **Dec 31, 2026**.
7. **RR 6-2024 Reduced Penalties (`ctb-077`, `fc-ctb-062`, `fc-ctb-063`, `lt-ctb-029`, `lt-ctb-030`, `gl-ctb-031`, `gl-ctb-032`):** Confirmed 10% surcharge and 6% annual interest for micro and small taxpayers remain current in 2026 (with 50% surcharge still applying to willful neglect/fraud).
8. **eFPS & eBIRForms Citations (`ctb-087`, `ctb-088`, `gl-ctb-029`, `gl-ctb-030`):** Confirmed **RR 9-2001** (eFPS) and **RR 6-2014** (eBIRForms).

## Arithmetic & Answer-Key Audit
All computation items across quizzes (`ctb-004`, `011`, `017`, `021`, `028`, `029`, `030`, `031`, `034`, `036`, `039`, `040`, `043`, `048`, `050`, `052`, `054`, `057`, `058`, `060`, `066`, `067`, `070`, `077`, `078`, `085`), flashcards (`fc-ctb-027`, `028`, `040`, `056`, `063`), and lightning (`lt-ctb-013`) were recomputed and verified against their keyed answers and explanations. No errors found.
