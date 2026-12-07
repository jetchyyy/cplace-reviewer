import type { SolutionGroup } from './types';

export const FAR_SOLUTIONS: SolutionGroup[] = [
  {
    id: 'far-conceptual-framework-accounting-process',
    topic: 'Conceptual Framework & Accounting Process',
    items: [
      {
        id: 'far-cash-to-accrual-sales',
        name: 'Cash to accrual sales',
        formulas: [
          'Gross credit sales = Collections on account + Ending AR − Beginning AR + Write-offs + Sales returns and discounts − Recoveries (if in collections)',
          'Net accrual sales = Total cash from customers + Ending AR − Beginning AR + Write-offs − Recoveries (if in collections) + Beginning unearned − Ending unearned',
        ],
        steps: [
          'Start with total cash from customers (collections, cash sales, and advances) when adjusting unearned revenue.',
          'Add back sales returns and discounts only for gross sales; omit them when solving net accrual sales.',
        ],
        trap: 'Adding recoveries that are already inside collections double-counts cash, and adding returns gives gross sales, not net sales.',
        example:
          'Cash from customers (including advances) is ₱900,000, AR rose from ₱120,000 to ₱150,000, write-offs were ₱20,000, sales returns ₱10,000, and unearned revenue fell from ₱40,000 to ₱30,000. Net sales = ₱900,000 + ₱30,000 + ₱20,000 + ₱10,000 = ₱960,000 (gross sales = ₱970,000).',
      },
      {
        id: 'far-cash-to-accrual-purchases-expenses',
        name: 'Cash to accrual purchases and operating expenses',
        formulas: [
          'Gross accrual purchases = Cash paid to suppliers + Ending AP − Beginning AP + Purchase returns and discounts',
          'Net accrual purchases = Cash paid to suppliers + Ending AP − Beginning AP (plus cash purchases if separate)',
          'Cost of goods sold = Beginning inventory + Net accrual purchases + Freight-in − Ending inventory',
          'Accrual operating expense = Cash paid + Beginning prepaid − Ending prepaid + Ending accrued − Beginning accrued',
        ],
        trap: 'Reversing the sign on prepaids is a common slip: a higher prepaid asset lowers expense, while a higher accrued liability raises it.',
        example:
          'Cash paid for operating expenses is ₱500,000, prepaids rose from ₱30,000 to ₱50,000, and accrued expenses rose from ₱40,000 to ₱75,000. Accrual expense = ₱500,000 + ₱30,000 − ₱50,000 + ₱75,000 − ₱40,000 = ₱515,000.',
      },
      {
        id: 'far-capital-maintenance-profit',
        name: 'Accounting equation and profit by capital changes',
        formulas: [
          'Equity = Total assets − Total liabilities',
          'Profit or (loss) = Ending equity − Beginning equity + Dividends or withdrawals − Owner investments − Net OCI',
        ],
        trap: 'Subtracting owner withdrawals instead of adding them back understates profit because withdrawals cut ending equity without being an expense.',
        example:
          'Beginning equity is ₱1,200,000 − ₱500,000 = ₱700,000; ending equity is ₱1,800,000 − ₱600,000 = ₱1,200,000. With ₱200,000 invested, ₱150,000 withdrawn, and ₱0 OCI: profit = ₱1,200,000 − ₱700,000 + ₱150,000 − ₱200,000 = ₱450,000.',
      },
      {
        id: 'far-adjusting-entries-deferrals-accruals',
        name: 'Adjusting entries for deferrals and accruals',
        formulas: [
          'Prepaid asset method = Expired portion (debit Expense, credit Prepaid asset)',
          'Prepaid expense method = Unexpired portion (debit Prepaid asset, credit Expense)',
          'Unearned liability method = Earned portion (debit Unearned revenue, credit Revenue)',
          'Unearned income method = Unearned portion (debit Revenue, credit Unearned revenue)',
        ],
        trap: 'Adjusting for the expired portion under the expense method leaves the unexpired balance stuck in expense instead of moving it to an asset.',
        example:
          'On Apr 1, 2026, paid ₱240,000 for 24-month insurance (₱10,000/month): 9 months expired (₱90,000) and 15 months remain (₱150,000). Asset method: debit Insurance Expense ₱90,000. Expense method: debit Prepaid Insurance ₱150,000.',
      },
      {
        id: 'far-counterbalancing-errors',
        name: 'Counterbalancing error correction',
        formulas: [
          'Year 1 profit misstatement + Year 2 profit misstatement = ₱0',
          'Corrected profit = Reported profit ± Opposite sign of that year\'s misstatement',
        ],
        steps: [
          'Confirm the error self-corrects over two years (inventory, accruals, prepaids, unearned revenue, or cutoff).',
          'Find the Year 1 profit direction, then apply the exact opposite direction to Year 2 profit.',
          'Adjust opening retained earnings only if found in Year 2 before closing; by Year 3, retained earnings is self-corrected.',
        ],
        trap: 'Adjusting Year 3 opening retained earnings for a Year 1 inventory error double-corrects a balance that already fixed itself at the end of Year 2.',
        example:
          '2025 ending inventory was understated by ₱80,000; reported profits were ₱500,000 (2025) and ₱600,000 (2026). Corrected 2025 profit = ₱580,000; corrected 2026 profit = ₱520,000; Dec 31, 2026 retained earnings adjustment = ₱0.',
      },
      {
        id: 'far-non-counterbalancing-errors',
        name: 'Non-counterbalancing errors and retrospective restatement (PAS 8)',
        formulas: [
          'Restated opening retained earnings = Reported opening retained earnings ± Prior-period cumulative error (net of tax)',
          'Cumulative retained earnings error = Sum of uncorrected annual profit effects across prior years',
        ],
        steps: [
          'Spot errors that do not self-correct over two years (omitted depreciation, expensing PPE, or capitalizing repairs).',
          'Sum prior years\' annual profit effects net of tax and restate opening retained earnings under PAS 8.',
          'Adjust current-year profit only for the current year\'s portion of the error.',
        ],
        trap: 'Running a material prior-period error through current-year profit instead of restating opening retained earnings violates PAS 8.',
        example:
          'On Jan 1, 2025, ₱400,000 equipment (4-year life, ₱0 residual) was expensed as repairs; found in 2026 (ignore tax). 2025 profit was understated by ₱400,000 − ₱100,000 = ₱300,000, so 2026 opening RE rises ₱300,000 and 2026 depreciation rises ₱100,000.',
      },
    ],
  },
  {
    id: 'far-fs-presentation-cash-flows',
    topic: 'Financial Statement Presentation, Cash Flows & Disclosures (PAS 1/PFRS 18, PAS 7/8/10)',
    items: [
      {
        id: 'far-current-vs-noncurrent-liabilities',
        name: 'Current vs. non-current liabilities and working capital (PAS 1)',
        formulas: [
          'Working capital = Total current assets − Total current liabilities',
          'Current liabilities = Trade payables + Accrued expenses + Unearned revenue + Current tax + Short-term loans + Maturing long-term debt (unless right to defer exists at year-end)',
        ],
        steps: [
          'Include obligations due within 12 months of reporting date or within the normal operating cycle.',
          'Keep maturing long-term debt non-current only if a substantive right to defer at least 12 months exists at year-end.',
          'Classify debt with a year-end covenant breach as current even if the lender waives it after year-end (PAS 10).',
        ],
        trap: 'Keeping a breached long-term loan non-current because a waiver arrived before financial statements were authorized violates amended PAS 1.',
        example:
          'At Dec 31, 2026: AP ₱600,000, accrued expenses ₱150,000, ₱1,000,000 loan due Mar 2027 with existing rollover right to 2029, and ₱800,000 loan due 2029 breached Dec 31 (waiver Jan 20, 2027). Current liabilities = ₱600,000 + ₱150,000 + ₱800,000 = ₱1,550,000.',
      },
      {
        id: 'far-total-comprehensive-income-oci',
        name: 'Total comprehensive income and OCI recycling (PAS 1)',
        formulas: [
          'Total comprehensive income = Profit or loss + Net other comprehensive income (OCI)',
          'Recyclable OCI = FVOCI debt fair value changes + Effective cash flow hedges + Foreign translation adjustments',
          'Non-recyclable OCI = Revaluation surplus + FVOCI equity fair value changes + Defined benefit remeasurements + Own credit risk on FVPL liabilities',
        ],
        trap: 'Including dividends declared, share premiums, or treasury share deals inside OCI mistakes owner transactions for comprehensive income.',
        example:
          'Profit is ₱2,000,000; net-of-tax OCI has revaluation gain ₱300,000, FVOCI debt loss ₱80,000, and actuarial loss ₱120,000 (exclude ₱500,000 dividends). Net OCI = ₱300,000 − ₱80,000 − ₱120,000 = ₱100,000; total comprehensive income = ₱2,100,000.',
      },
      {
        id: 'far-pfrs18-profit-loss-subtotals',
        name: 'Statement of profit or loss subtotals under PFRS 18 (effective January 1, 2027)',
        formulas: [
          'Operating profit or loss = Operating income − Operating expenses',
          'Profit or loss before financing and income taxes = Operating profit or loss + Investing income − Investing expenses',
          'Profit or loss = Profit before financing and taxes + Financing income − Financing expenses − Income taxes ± Discontinued operations',
        ],
        steps: [
          'Local effectivity: PAS 1 applies as of Dec 8, 2026; PFRS 18 (SEC MC 22 s. 2026) takes effect Jan 1, 2027.',
          'For general entities, keep trade-receivable impairments and operating FX differences in operating.',
          'Put associate profit share and returns on cash and investments in investing; put debt and lease interest in financing.',
        ],
        trap: 'Putting associate profit share or interest on cash equivalents inside operating profit breaks PFRS 18 for non-financial entities.',
        example:
          'Revenue ₱10,000,000, COS ₱6,000,000, opex ₱1,800,000, associate share ₱300,000, cash interest income ₱50,000, loan interest ₱250,000, tax ₱575,000. Operating = ₱2,200,000; before financing/tax = ₱2,550,000; profit = ₱2,550,000 − ₱250,000 − ₱575,000 = ₱1,725,000.',
      },
      {
        id: 'far-cash-flows-indirect-operating',
        name: 'Operating cash flows under the indirect method (PAS 7)',
        formulas: [
          'Operating cash flow = Profit + Non-cash expenses − Non-cash income + Non-operating losses − Non-operating gains − Increase in operating CA + Decrease in operating CA + Increase in operating CL − Decrease in operating CL',
        ],
        steps: [
          'Start from profit under current PAS 7 (from Jan 1, 2027, PFRS 18 amends PAS 7 to start from operating profit).',
          'Add back depreciation, impairment, and asset-sale losses; deduct non-cash income and asset-sale gains.',
          'Adjust working capital tied to operations only (exclude cash, short-term debt, and dividends payable).',
        ],
        trap: 'Adding a gain on sale of equipment instead of subtracting it double-counts the gain because full proceeds appear in investing activities.',
        example:
          'Profit ₱1,500,000, depreciation ₱300,000, equipment sale gain ₱100,000, AR rose ₱120,000, inventory fell ₱70,000, AP fell ₱50,000. Operating cash flow = ₱1,500,000 + ₱300,000 − ₱100,000 − ₱120,000 + ₱70,000 − ₱50,000 = ₱1,600,000.',
      },
      {
        id: 'far-cash-flows-direct-operating',
        name: 'Operating cash flows under the direct method (PAS 7)',
        formulas: [
          'Cash from customers = Net sales + Beginning AR − Ending AR − Write-offs + Ending unearned − Beginning unearned',
          'Cash paid to suppliers = COGS + Ending inventory − Beginning inventory + Beginning AP − Ending AP',
          'Cash for operating expenses = Operating expenses − Non-cash expenses + Ending prepaid − Beginning prepaid + Beginning accrued − Ending accrued',
          'Cash for income taxes = Current tax expense + Beginning tax payable − Ending tax payable',
        ],
        trap: 'Using total income tax expense (including deferred tax) instead of current tax expense misstates cash taxes paid.',
        example:
          'COGS is ₱4,000,000, inventory rose ₱200,000, and AP rose ₱150,000. Purchases = ₱4,000,000 + ₱200,000 = ₱4,200,000; cash paid to suppliers = ₱4,200,000 − ₱150,000 = ₱4,050,000.',
      },
      {
        id: 'far-cash-flows-investing-financing',
        name: 'Investing and financing cash flows (PAS 7)',
        formulas: [
          'Cash proceeds from asset sale = Carrying amount sold + Gain on sale (or − Loss on sale)',
          'Cash paid for PPE additions = Ending PPE cost − Beginning PPE cost + Cost disposed − Non-cash acquisitions',
          'Cash dividends paid = Beginning dividends payable + Cash dividends declared − Ending dividends payable',
        ],
        steps: [
          'Reconstruct non-current assets for investing cash flows, and debt, equity, and dividends payable for financing.',
          'Exclude non-cash deals (such as buying assets by issuing shares) from the statement; disclose in notes only.',
          'Interest/dividends: consistent policy choices in 2026; from Jan 1, 2027 (PFRS 18), paid = financing, received = investing.',
        ],
        trap: 'Including equipment bought by issuing shares or signing a lease inside investing and financing cash flows violates PAS 7.',
        example:
          'Paid ₱1,200,000 cash for trucks, sold land carrying ₱900,000 at a ₱200,000 gain (proceeds ₱1,100,000), and acquired ₱500,000 equipment via shares (non-cash). Net investing cash flow = ₱1,100,000 − ₱1,200,000 = −₱100,000.',
      },
    ],
  },
  {
    id: 'far-cash-receivables-financial-assets',
    topic: 'Cash, Receivables & Financial Assets (PAS 7, PFRS 9, PAS 28)',
    items: [
      {
        id: 'far-cash-and-equivalents',
        name: 'Cash and cash equivalents (PAS 7)',
        formulas: [
          'Cash = Unrestricted cash on hand and in bank + Petty cash (cash items) + Undelivered or post-dated checks issued (if already deducted) − Customer post-dated or NSF checks',
          'Cash equivalents = Short-term, highly liquid investments maturing within 3 months from acquisition date',
        ],
        trap: 'Classifying a 1-year bond bought 10 months ago as a cash equivalent is wrong; the 3-month maturity test runs from acquisition date.',
        example:
          'Current account ₱1,500,000, payroll ₱400,000, cash on hand ₱250,000 (includes ₱50,000 customer post-dated check), restricted fund ₱800,000, and 3-month T-bill bought Dec 1 for ₱600,000. Cash and equivalents = ₱1,500,000 + ₱400,000 + ₱200,000 + ₱600,000 = ₱2,700,000.',
      },
      {
        id: 'far-petty-cash-fund',
        name: 'Imprest petty cash fund count and shortage',
        formulas: [
          'Items accounted for = Currency and coins + Current checks + Replenishment check + Unreplenished vouchers + IOUs + Post-dated or NSF checks',
          'Cash shortage or (overage) = Total accountability (imprest fund + unremitted collections) − Items accounted for',
          'Adjusted petty cash = Currency and coins + Current checks + Replenishment check (excluding unremitted collections)',
        ],
        steps: [
          'Count all physical items in the box (cash items, paid vouchers, IOUs, and post-dated or NSF checks).',
          'Compare total accountability (imprest fund plus unremitted collections in box) against items accounted for.',
          'At year-end if unreplenished, report only cash items as petty cash; reclassify vouchers to expenses and IOUs to receivables.',
        ],
        trap: 'Reporting the full imprest balance without removing unreplenished vouchers overstates cash and understates expenses.',
        example:
          'A ₱20,000 imprest fund (unreplenished at year-end) holds ₱6,200 currency/coins, ₱11,000 paid vouchers, ₱1,500 current check, and ₱800 IOU. Accounted for = ₱19,500; shortage = ₱20,000 − ₱19,500 = ₱500; adjusted petty cash = ₱6,200 + ₱1,500 = ₱7,700.',
      },
      {
        id: 'far-bank-reconciliation',
        name: 'Bank reconciliation (adjusted balance method)',
        formulas: [
          'Adjusted bank balance = Unadjusted bank balance + Deposits in transit − Outstanding checks (excluding certified checks) ± Bank errors',
          'Adjusted book balance = Unadjusted book balance + Credit memos − Debit memos (service charges, NSF checks) ± Book errors',
        ],
        steps: [
          'Adjust the bank balance for deposits in transit, outstanding checks (excluding certified checks), and bank errors.',
          'Adjust the book balance for credit memos, debit memos (service charges and NSF checks), and book errors.',
          'Confirm both sides match, then journalize only the book-side reconciling items.',
        ],
        trap: 'Including a certified check in outstanding checks deducts it twice because the bank already charged the account upon certification.',
        example:
          'Bank: ₱850,000 + ₱120,000 DIT − ₱90,000 OC = ₱880,000. Book: ₱840,000 + ₱60,000 note collection − ₱5,000 service charge − ₱15,000 NSF check = ₱880,000.',
      },
      {
        id: 'far-proof-of-cash',
        name: 'Proof of cash (four-column reconciliation)',
        formulas: [
          'Adjusted receipts = Bank credits − Beg DIT + End DIT ± Bank errors = Book receipts − Beg CM + End CM ± Book errors',
          'Adjusted disbursements = Bank debits − Beg OC + End OC ± Bank errors = Book disbursements − Beg DM + End DM ± Book errors',
          'End DIT = Beg DIT + (Book receipts − Beg CM ± Book errors) − (Bank credits − End CM ± Bank errors)',
          'End OC = Beg OC + (Book disbursements − Beg DM ± Book errors) − (Bank debits − End DM ± Book errors)',
        ],
        steps: [
          'Reconcile beginning and ending balances first using standard adjusted-balance rules.',
          'Subtract prior-month timing items (Beg DIT, Beg OC, Beg CM, Beg DM) from current-month columns and add current-month ones.',
          'When solving End DIT or End OC, strip Beg CM/DM from book totals and End CM/DM from bank totals first.',
        ],
        trap: 'Subtracting current-month service charges or NSF checks from bank disbursements double-deducts them; the bank already included them in debits.',
        example:
          'Oct bank debits ₱1,400,000; OC were ₱180,000 (Sep 30) and ₱230,000 (Oct 31); Sep DM booked in Oct ₱30,000; Oct unrecorded DM ₱45,000. Adjusted disbursements = ₱1,400,000 − ₱180,000 + ₱230,000 = ₱1,450,000; unadjusted book disbursements = ₱1,450,000 + ₱30,000 − ₱45,000 = ₱1,435,000.',
      },
      {
        id: 'far-receivables-aging-allowance',
        name: 'Receivables aging, allowance method, and simplified ECL (PFRS 9)',
        formulas: [
          'Required ending allowance = Sum of (Aging bucket balance × Lifetime ECL rate)',
          'Unadjusted allowance (credit) = Beginning credit allowance + Recoveries − Write-offs',
          'Impairment loss (bad debt expense) = Required ending allowance − Unadjusted credit allowance (or + Unadjusted debit balance)',
          'Net accounts receivable (amortized cost) = Gross AR − Required ending allowance',
        ],
        steps: [
          'For trade receivables without a significant financing component, apply PFRS 9\'s simplified lifetime ECL matrix.',
          'Roll the allowance before adjustment (beginning credit + recoveries − write-offs), then plug to required ending credit.',
        ],
        trap: 'Subtracting an unadjusted debit allowance from the required ending credit understates bad debt expense by twice the debit balance.',
        example:
          'Beginning credit allowance ₱20,000, write-offs ₱35,000, and recoveries ₱8,000 leave a ₱7,000 debit balance. For a ₱60,000 required ending credit on ₱1,000,000 gross AR: bad debt expense = ₱60,000 + ₱7,000 = ₱67,000; net AR = ₱940,000.',
      },
      {
        id: 'far-notes-receivable-amortized-cost',
        name: 'Amortized cost of notes receivable (PFRS 9)',
        formulas: [
          'Initial carrying amount = (Principal × PV of 1) + (Periodic nominal interest × PV of annuity), or Periodic installment × PV of annuity (at market rate)',
          'Interest income = Beginning carrying amount × Effective interest rate (EIR)',
          'Ending carrying amount = Beginning carrying amount + Interest income − Cash collected',
        ],
        trap: 'Recording a long-term non-interest-bearing note at face value instead of present value overstates both sales revenue and the receivable.',
        example:
          'A ₱3,000,000 non-interest-bearing note due in three ₱1,000,000 annual installments at 10% (PV annuity factor = 2.486852) has initial carrying amount ₱2,486,852. Year 1 interest = ₱248,685; ending carrying amount = ₱2,486,852 + ₱248,685 − ₱1,000,000 = ₱1,735,537.',
      },
      {
        id: 'far-receivable-factoring-assignment',
        name: 'Factoring and assignment of accounts receivable (PFRS 9)',
        formulas: [
          'Net cash from factoring = Factored receivables − Factoring fee − Factor\'s holdback − Interest charge (if any)',
          'Gain or (loss) on factoring without recourse = (Net cash received + Factor\'s holdback) − Carrying amount of factored receivables',
          'Equity in assigned AR = Remaining assigned receivables − Remaining bank loan payable',
        ],
        steps: [
          'Without recourse (outright sale): derecognize AR, book holdback as Receivable from Factor, and book any shortfall as loss.',
          'With recourse (risks and rewards retained): keep AR recognized and record a secured borrowing liability.',
          'For assignment: deduct collections, returns, and discounts from assigned AR, then subtract remaining loan principal.',
        ],
        trap: 'Expensing the factor\'s holdback as part of factoring loss is wrong; the holdback is a refundable receivable covering returns and discounts.',
        example:
          'Factored ₱1,000,000 AR without recourse (₱0 allowance) with 4% fee (₱40,000) and 6% holdback (₱60,000). Cash = ₱1,000,000 − ₱40,000 − ₱60,000 = ₱900,000; receivable from factor = ₱60,000; loss = (₱900,000 + ₱60,000) − ₱1,000,000 = −₱40,000.',
      },
      {
        id: 'far-note-receivable-discounting',
        name: 'Discounting of notes receivable',
        formulas: [
          'Maturity value = Principal + (Principal × Nominal rate × Full term)',
          'Bank discount = Maturity value × Bank discount rate × Remaining discount period',
          'Net cash proceeds = Maturity value − Bank discount',
          'Carrying amount on discounting date = Principal + Accrued interest up to discounting date',
          'Gain or (loss) without recourse = Net cash proceeds − Carrying amount on discounting date',
        ],
        steps: [
          'Compute maturity value over the full term, then compute bank discount on maturity value for the remaining period.',
          'Without recourse: recognize Proceeds − Carrying amount as gain or loss; with recourse (secured borrowing): record liability and interest expense.',
        ],
        trap: 'Computing bank discount on face principal instead of maturity value, or using elapsed months instead of remaining months, misstates cash proceeds.',
        example:
          'A ₱1,200,000, 10%, 6-month note is discounted without recourse after 2 months (4 months left) at 12%. MV = ₱1,260,000; discount = ₱1,260,000 × 12% × (4 ÷ 12) = ₱50,400; proceeds = ₱1,209,600; CA = ₱1,220,000; loss = ₱1,209,600 − ₱1,220,000 = −₱10,400.',
      },
      {
        id: 'far-ecl-and-loan-impairment',
        name: 'Expected credit loss (3-stage model) and loan impairment (PFRS 9)',
        formulas: [
          'Stage 1 allowance (12-month ECL) = Exposure at default × 12-month probability of default × Loss given default',
          'Stage 2 allowance (lifetime ECL) = Exposure at default × Lifetime probability of default × Loss given default',
          'Stage 3 required allowance = Gross carrying amount (amortized cost + accrued interest) − PV of expected cash flows at original EIR',
          'Impairment loss = Required ending allowance − Beginning allowance',
          'Stage 3 subsequent interest income = (Gross carrying amount − Loss allowance) × Original EIR',
        ],
        steps: [
          'Classify stage: Stage 1 uses 12-month ECL; Stage 2 (significant credit-risk increase) and Stage 3 (credit-impaired) use lifetime ECL.',
          'For Stage 3, discount revised expected cash flows at the original EIR (never the current market rate).',
          'Compute future interest income on gross carrying amount in Stages 1 and 2, but on net amortized cost in Stage 3.',
        ],
        trap: 'Discounting revised cash flows of an impaired loan at the current market rate instead of the original EIR violates PFRS 9.',
        example:
          'A ₱5,000,000 loan (10% original EIR, no prior allowance) has ₱500,000 accrued interest (gross CA ₱5,500,000) and becomes Stage 3; lender expects ₱4,400,000 in 1 year. PV = ₱4,400,000 ÷ 1.10 = ₱4,000,000; impairment = ₱1,500,000; next year\'s interest = ₱400,000.',
      },
      {
        id: 'far-debt-equity-investments',
        name: 'Investments in debt and equity: FVPL, FVOCI, and amortized cost (PFRS 9)',
        formulas: [
          'Initial carrying amount (FVPL) = Fair value (transaction costs expensed immediately)',
          'Initial carrying amount (FVOCI or amortized cost) = Fair value + Direct transaction costs (excluding accrued interest)',
          'Effective interest (debt): Interest income = Beginning amortized cost × EIR; Amortization = Interest income − Nominal interest',
          'Cumulative OCI reserve (FVOCI debt) = Ending fair value − Ending amortized cost (period OCI = Ending − Beginning reserve)',
        ],
        steps: [
          'Equity is FVPL unless irrevocably elected FVOCI (no recycling, no ECL); debt passing SPPI is amortized cost, FVOCI (recycled, with ECL), or FVPL.',
          'Capitalize transaction costs for FVOCI and amortized cost, expense them for FVPL, and separate accrued bond interest.',
          'For FVOCI debt, update amortized cost via effective interest first, then adjust to fair value through OCI.',
        ],
        trap: 'Recycling cumulative fair value gains from OCI to profit or loss when selling FVOCI equity shares is prohibited (only FVOCI debt recycles).',
        example:
          'Bought ₱1,000,000, 8% FVOCI bonds Jan 1 for ₱950,000 (including costs) to yield 10% (no ECL). Interest = ₱95,000; cash = ₱80,000; amortization = ₱15,000; ending amortized cost = ₱965,000. At year-end FV ₱990,000, OCI gain = ₱990,000 − ₱965,000 = ₱25,000.',
      },
      {
        id: 'far-equity-method-associates',
        name: 'Investments in associates: equity method and impairment (PAS 28)',
        formulas: [
          'Adjusted profit share = [Ownership % × (Associate profit − Preference dividends)] − Excess FV amortization ± Unrealized intercompany profit (investor\'s %)',
          'Ending investment = Beginning carrying amount + Adjusted profit share + Share in OCI − Cash dividends received − Impairment loss',
          'Impairment loss = Investment carrying amount (including implied goodwill) − Recoverable amount',
        ],
        steps: [
          'Record at cost (including transaction costs); include any share of net FV over cost (bargain purchase) in Year 1 profit share.',
          'Deduct cumulative preference dividends held by others (declared or not) and declared non-cumulative ones before taking profit share.',
          'Amortize depreciable FV excess (expense inventory excess when sold), eliminate investor\'s % of intercompany profit, and deduct cash dividends.',
          'Cap losses at total net investment, and test the entire investment as one asset under PAS 36 (impairment is reversible).',
        ],
        trap: 'Recording cash dividends from an associate as dividend income instead of reducing the investment carrying amount double-counts earnings.',
        example:
          'Paid ₱3,000,000 for 30% of an associate (net assets CA ₱8,000,000, FV ₱9,000,000; ₱1,000,000 excess on 5-year equipment); profit ₱1,200,000, dividends ₱400,000. Profit share = (30% × ₱1,200,000) − (30% × ₱200,000) = ₱300,000; ending investment = ₱3,000,000 + ₱300,000 − ₱120,000 = ₱3,180,000.',
      },
    ],
  },
  {
    id: 'far-inventories-cogs',
    topic: 'Inventories & Cost of Goods Sold (PAS 2)',
    items: [
      {
        id: 'far-goods-in-transit-consignment',
        name: 'Goods in transit and consigned goods',
        formulas: [
          'Adjusted ending inventory = Physical count + Purchases in transit FOB shipping point + Sales in transit FOB destination + Goods out on consignment (cost + freight to consignee) − Goods held on consignment − Goods already sold (e.g., bill-and-hold) included in count',
        ],
        steps: [
          'Add incoming purchases shipped FOB shipping point and outgoing sales shipped FOB destination (title is yours).',
          'Add goods out with consignees at cost plus freight to consignee (exclude commissions and delivery to end buyers).',
          'Deduct goods held on consignment for others and any segregated goods already sold to buyers.',
        ],
        trap: 'Using freight terms (freight prepaid vs. freight collect) instead of the FOB point (shipping point vs. destination) causes cutoff errors.',
        example:
          'Physical count ₱1,000,000 includes ₱120,000 held on consignment; excluded are ₱80,000 purchases in transit FOB shipping point and ₱150,000 own goods out on consignment plus ₱10,000 freight to consignee. Adjusted inventory = ₱1,000,000 − ₱120,000 + ₱80,000 + ₱150,000 + ₱10,000 = ₱1,120,000.',
      },
      {
        id: 'far-inventory-cost-manufacturing-cogs',
        name: 'Inventory cost and manufacturing cost of goods sold (PAS 2)',
        formulas: [
          'Net purchases = Invoice price (net of trade discounts) − Purchase returns and discounts + Freight-in + Non-refundable taxes',
          'Fixed overhead rate per unit = Total fixed production overhead ÷ Normal capacity (use actual units only when actual > normal)',
          'Cost of goods manufactured = Raw materials used + Direct labor + Applied factory overhead + Beginning WIP − Ending WIP',
          'Cost of goods sold = Beginning finished goods + Cost of goods manufactured − Ending finished goods',
        ],
        trap: 'Dividing fixed factory overhead by abnormally low actual output instead of normal capacity capitalizes idle-plant cost into inventory.',
        example:
          'Normal capacity is 100,000 units, actual output is 80,000 units, and fixed overhead is ₱1,000,000 (rate = ₱10/unit). Fixed overhead capitalized = 80,000 × ₱10 = ₱800,000; unallocated ₱200,000 is expensed immediately.',
      },
      {
        id: 'far-fifo-weighted-average',
        name: 'Inventory cost formulas: FIFO and weighted average (PAS 2)',
        formulas: [
          'Periodic weighted-average unit cost = Cost of goods available for sale ÷ Units available for sale',
          'Perpetual moving-average unit cost = (Prior inventory cost + New purchase cost) ÷ (Prior units + New purchase units)',
          'FIFO ending inventory = Units remaining × Latest unit purchase costs',
          'Cost of goods sold = Cost of goods available for sale − Ending inventory',
        ],
        steps: [
          'Use only PAS 2 formulas: specific identification, FIFO, or weighted average (LIFO is prohibited).',
          'FIFO gives the same result under periodic and perpetual; perpetual moving average recomputes unit cost only after purchases.',
        ],
        trap: 'Recomputing moving-average unit cost after a sale distorts unit cost because sales remove units at the existing average without changing it.',
        example:
          'Beginning 100 units at ₱50 (₱5,000), bought 300 at ₱70 (₱21,000), sold 250 (150 left). FIFO: ending = 150 × ₱70 = ₱10,500; COGS = ₱15,500. Periodic average: ₱26,000 ÷ 400 = ₱65; ending = 150 × ₱65 = ₱9,750; COGS = ₱16,250.',
      },
      {
        id: 'far-lcnrv-and-reversal',
        name: 'Lower of cost and net realizable value (LCNRV) and reversal (PAS 2)',
        formulas: [
          'Net realizable value (NRV) = Estimated selling price − Estimated costs to complete − Estimated costs to sell',
          'Inventory carrying amount = Lower of Cost and NRV (applied item by item)',
          'Maximum reversal gain = Cumulative prior write-down (carrying amount can never exceed original cost)',
        ],
        steps: [
          'Compute NRV item by item (use contract price for units under a firm sales contract).',
          'Do not write down raw materials if the finished product will sell at or above cost.',
          'Reverse later write-downs as a reduction of COGS, capped at original cost.',
        ],
        trap: 'Applying LCNRV to total inventory in aggregate lets gains on profitable items hide required write-downs on impaired items.',
        example:
          'Item A: cost ₱200,000, NRV ₱180,000. Item B: cost ₱300,000, NRV ₱350,000. Item-by-item total = ₱180,000 + ₱300,000 = ₱480,000 (write-down ₱20,000). If Item A\'s NRV rises to ₱215,000 next year, reverse only ₱20,000 back to ₱200,000.',
      },
      {
        id: 'far-gross-profit-method',
        name: 'Gross profit method for inventory estimation',
        formulas: [
          'COGAS = Beginning inventory + Net purchases (including freight-in)',
          'Estimated COGS (GP on sales) = Net sales × (1 − GP rate on sales)',
          'Estimated COGS (GP on cost) = Net sales ÷ (1 + GP rate on cost)',
          'Estimated ending inventory = COGAS − Estimated COGS',
          'Inventory loss = Estimated ending inventory − Undamaged salvaged goods (at cost) − Salvage value of damaged goods',
        ],
        steps: [
          'Compute net sales as gross sales minus sales returns only; ignore sales allowances and sales discounts (no goods returned).',
          'Match the GP base (on sales vs. on cost) to get estimated COGS, then subtract from COGAS for estimated ending inventory.',
        ],
        trap: 'Deducting sales allowances or cash discounts from gross sales, or treating a 25% markup on cost as 25% on sales, misstates COGS.',
        example:
          'COGAS ₱1,800,000, gross sales ₱2,050,000, sales returns ₱50,000 (net sales ₱2,000,000), GP 25% on cost, undamaged salvage ₱80,000 at cost. COGS = ₱2,000,000 ÷ 1.25 = ₱1,600,000; est. ending = ₱200,000; fire loss = ₱200,000 − ₱80,000 = ₱120,000.',
      },
      {
        id: 'far-retail-inventory-method',
        name: 'Retail inventory method (conventional, average, and FIFO)',
        formulas: [
          'Conventional cost ratio = COGAS at cost ÷ COGAS at retail before net markdowns',
          'Average cost ratio = COGAS at cost ÷ COGAS at retail after net markdowns',
          'FIFO cost ratio = Net purchases at cost ÷ (Net purchases at retail + Net markups − Net markdowns)',
          'Ending inventory at retail = COGAS at retail after net markdowns − Net sales − Employee discounts − Normal shrinkage',
          'Ending inventory at cost = Ending inventory at retail × Cost ratio',
        ],
        steps: [
          'Add freight-in to cost only; deduct purchase allowances/discounts from cost only, and purchase returns and abnormal spoilage from both columns.',
          'Exclude net markdowns from the conventional denominator; exclude beginning inventory from both FIFO numerator and denominator.',
          'In net sales at retail, deduct sales returns only (ignore sales allowances and cash discounts), then deduct employee discounts and normal shrinkage.',
        ],
        trap: 'Deducting sales allowances or cash discounts, or omitting employee discounts and normal shrinkage, misstates ending retail inventory.',
        example:
          'COGAS cost ₱1,170,000, retail before markdowns ₱1,800,000, net markdowns ₱80,000 (after markdowns ₱1,720,000), net sales ₱1,400,000, employee discounts ₱20,000, normal shrinkage ₱30,000. Conventional ratio = 65%; ending retail = ₱270,000; ending cost = ₱270,000 × 65% = ₱175,500.',
      },
      {
        id: 'far-purchase-commitments',
        name: 'Non-cancellable purchase commitments (PAS 37)',
        formulas: [
          'Onerous commitment loss = Contracted units × (Contract price − Year-end market price)',
          'Recovery gain on delivery = Contracted units × (Delivery market price − Prior year-end price), capped at prior loss',
          'Inventory on delivery = Lower of Contract price and Delivery market price',
        ],
        steps: [
          'At year-end, recognize a loss and provision if market price falls below the non-cancellable contract price.',
          'On delivery, cap any recovery gain at prior loss, record inventory at lower of contract and delivery price, and clear the liability.',
        ],
        trap: 'Recognizing a recovery gain on delivery above the previously recognized commitment loss violates PAS 37.',
        example:
          'Committed to 10,000 sacks at ₱100 (₱1,000,000); year-end price drops to ₱88, giving a ₱120,000 loss and provision. At delivery, price recovers to ₱92: record ₱40,000 recovery gain, inventory ₱920,000, clear ₱120,000 liability, and pay ₱1,000,000.',
      },
    ],
  },
  {
    id: 'far-ppe-borrowing-ip-biological',
    topic: 'PPE, Borrowing Costs, Investment Property & Biological Assets (PAS 16/20/23/40/41)',
    items: [
      {
        id: 'far-ppe-initial-cost',
        name: 'Initial cost of property, plant, and equipment (PAS 16)',
        formulas: [
          'Initial PPE cost = Invoice price − Trade and cash discounts + Non-refundable taxes + Site, delivery, installation, and testing costs + PV of decommissioning cost',
          'Basket purchase allocation = Lump-sum price × (Asset fair value ÷ Total fair value of all assets)',
        ],
        steps: [
          'Deduct trade discounts and available cash discounts (whether taken or not), and exclude recoverable VAT.',
          'Exclude training, start-up losses, and abnormal waste; put test-run sample sales proceeds and production costs in P&L.',
        ],
        trap: 'Deducting test-run sample proceeds from PPE cost uses the superseded pre-2022 rule; amended PAS 16 puts both proceeds and cost in P&L.',
        example:
          'Machine invoice ₱2,000,000 less 10% trade discount (₱1,800,000), plus import duty ₱100,000, installation ₱80,000, and testing ₱20,000 (exclude recoverable VAT ₱216,000, training ₱50,000, and ₱30,000 sample proceeds). Initial PPE cost = ₱2,000,000.',
      },
      {
        id: 'far-ppe-exchange',
        name: 'Exchange of property, plant, and equipment (PAS 16)',
        formulas: [
          'Commercial substance (FV given known): New asset = FV of asset given up + Cash paid (or − Cash received); Gain/(loss) = FV given − CA given',
          'Commercial substance (FV received clearer): New asset = FV of asset received (no cash adjustment); Gain/(loss) = FV received − CA given − Cash paid (or + Cash received)',
          'No commercial substance: New asset = CA of asset given up + Cash paid (or − Cash received); Gain/(loss) = ₱0',
        ],
        steps: [
          'Test commercial substance (cash flows\' risk, timing, or amount changes significantly) and reliable fair value.',
          'Use FV of asset given up first; use FV of asset received (with no cash adjustment) only if more clearly evident.',
        ],
        trap: 'Using the fair value of the asset received when the asset given up\'s fair value is clearly evident reverses the PAS 16 hierarchy.',
        example:
          'Exchanged old machine (CA ₱600,000, FV ₱520,000) plus ₱300,000 cash for a new machine with commercial substance. New cost = ₱520,000 + ₱300,000 = ₱820,000; loss = ₱520,000 − ₱600,000 = −₱80,000 (without commercial substance: cost ₱900,000, loss ₱0).',
      },
      {
        id: 'far-ppe-depreciation-methods',
        name: 'Depreciation methods and estimate changes (PAS 16)',
        formulas: [
          'Straight-line = (Cost − Residual value) ÷ Useful life',
          'Units of production = [(Cost − Residual value) ÷ Total estimated output] × Actual output',
          'Sum-of-the-years\'-digits (SYD) = (Cost − Residual value) × [Remaining life at start of year ÷ (n × (n + 1) ÷ 2)]',
          'Double-declining balance (DDB) = Beginning carrying amount × (2 ÷ Useful life)',
          'Composite rate = Total annual SL depreciation ÷ Total cost; Composite life = Total depreciable cost ÷ Total annual depreciation',
          'Prospective revised depreciation = (Carrying amount at change date − Revised residual value) ÷ Remaining useful life',
        ],
        trap: 'Subtracting residual value before applying DDB in Year 1 understates early depreciation; DDB ignores residual value until carrying amount reaches it.',
        example:
          'Equipment cost ₱1,000,000, residual ₱100,000, 4-year life (depreciable ₱900,000; SYD sum = 10). Year 1: SL = ₱900,000 ÷ 4 = ₱225,000; SYD = ₱900,000 × (4 ÷ 10) = ₱360,000; DDB = ₱1,000,000 × (2 ÷ 4) = ₱500,000.',
      },
      {
        id: 'far-ppe-revaluation',
        name: 'Revaluation model and piecemeal realization (PAS 16)',
        formulas: [
          'Revaluation surplus = Fair value − Carrying amount at revaluation date (after reversing any prior P&L decrease)',
          'Proportional restatement factor = Fair value ÷ Carrying amount (applied to both gross cost and accumulated depreciation)',
          'Annual piecemeal transfer to retained earnings = Revaluation surplus ÷ Remaining useful life',
          'Revaluation decrease = Debit existing revaluation surplus in OCI first, then expense any excess in P&L',
        ],
        steps: [
          'Update depreciation to the revaluation date, then restate cost and accumulated depreciation (proportional or elimination).',
          'Credit increases to OCI (reversing prior P&L decreases first); charge decreases to existing OCI surplus first, excess to P&L.',
          'Optionally transfer excess depreciation from Revaluation Surplus directly to Retained Earnings (never through P&L).',
        ],
        trap: 'Passing the annual piecemeal transfer of revaluation surplus through profit or loss instead of directly to retained earnings violates PAS 16.',
        example:
          'A ₱10,000,000 building (20-year life, ₱0 residual) has CA ₱8,000,000 after 4 years (16 years left) and is revalued to ₱11,200,000. Revaluation surplus = ₱3,200,000; new depreciation = ₱11,200,000 ÷ 16 = ₱700,000; piecemeal transfer = ₱3,200,000 ÷ 16 = ₱200,000.',
      },
      {
        id: 'far-government-grants',
        name: 'Government grants (PAS 20)',
        formulas: [
          'Deferred income approach: Annual grant income = Grant ÷ Useful life; Annual depreciation = (Cost − Residual) ÷ Useful life',
          'Cost deduction approach: Net asset cost = Asset cost − Grant; Annual depreciation = (Net cost − Residual) ÷ Useful life',
          'Repayment (cost deduction): Add repayment to carrying amount and immediately expense cumulative missed depreciation',
          'Repayment (deferred income): Debit unamortized deferred income first, and expense any excess in P&L',
        ],
        trap: 'Recognizing an asset-related grant in full upon receipt under PAS 20 is wrong; it must be matched systematically with depreciation.',
        example:
          'Machinery costs ₱5,000,000 (5-year life, ₱0 residual) with a ₱1,000,000 grant. Deferred income approach: ₱1,000,000 depreciation and ₱200,000 grant income (net ₱800,000). Cost deduction approach: ₱4,000,000 carrying amount and ₱800,000 depreciation.',
      },
      {
        id: 'far-borrowing-costs-capitalization',
        name: 'Capitalization of borrowing costs (PAS 23)',
        formulas: [
          'Specific borrowing cost capitalized = Actual interest on specific loan − Temporary investment income on unused specific funds',
          'General capitalization rate = Total general borrowing costs incurred ÷ Weighted-average general borrowings principal',
          'WAAE = Sum of (Expenditure × Months outstanding in capitalization period ÷ 12)',
          'General borrowing cost capitalized = Lower of [Max(WAAE − Specific loan, ₱0) × General rate] and Actual general borrowing costs',
        ],
        steps: [
          'Compute specific capitalized interest (actual interest minus idle-fund investment income; never deduct investment income on general loans).',
          'Compute the weighted-average general rate (excluding active specific loans) and apply it to excess WAAE, capped at actual general interest.',
          'Suspend capitalization during extended halts and stop once substantially ready for intended use or sale.',
        ],
        trap: 'Using a simple average of general loan rates or forgetting to deduct temporary investment income on specific loans misstates capitalized interest.',
        example:
          'Spent ₱4,000,000 Jan 1 (fully funded by ₱4,000,000, 10% specific loan) and ₱6,000,000 Jul 1. All-year general loans: ₱12,000,000 at 12% (₱1,440,000) and ₱8,000,000 at 9% (₱720,000). Rate = ₱2,160,000 ÷ ₱20,000,000 = 10.8%; general WAAE = ₱3,000,000. Capitalized = ₱400,000 + (₱3,000,000 × 10.8%) = ₱724,000.',
      },
      {
        id: 'far-investment-property-transfers',
        name: 'Investment property measurement and transfers (PAS 40)',
        formulas: [
          'Fair value model P&L gain/(loss) = Ending fair value − Beginning carrying amount (depreciation = ₱0)',
          'PPE (cost) to FV investment property: FV > CA goes to OCI revaluation surplus (reversing prior impairment in P&L first); FV < CA goes to P&L loss',
          'Inventory to FV investment property: FV − CA goes directly to profit or loss',
          'FV investment property to PPE or Inventory: Deemed cost = Fair value at date of change in use',
        ],
        steps: [
          'Include directly attributable transaction costs in initial cost under both the cost model and fair value model.',
          'Under the cost model, transfers between investment property, PPE, and inventory keep carrying amount unchanged.',
          'Under the fair value model, stop depreciation and recognize ongoing fair value changes in profit or loss.',
        ],
        trap: 'Crediting the fair value gain on transferring an owner-occupied building to fair-value investment property into P&L violates PAS 40 (it goes to OCI).',
        example:
          'Owner-occupied building (cost model, CA ₱8,000,000) becomes FV investment property Jul 1 at FV ₱9,500,000, rising to ₱9,800,000 at Dec 31. Transfer gain ₱1,500,000 goes to OCI revaluation surplus; subsequent ₱300,000 gain goes to P&L.',
      },
      {
        id: 'far-biological-assets',
        name: 'Biological assets, price vs. physical change, and bearer plants (PAS 41)',
        formulas: [
          'Biological asset carrying amount = Fair value − Costs to sell (FVLCTS)',
          'Total fair value gain/(loss) = Ending FVLCTS − Beginning FVLCTS − Purchases + Sales',
          'Price change = Quantity × (End FVLCTS of beginning age − Beginning FVLCTS of beginning age)',
          'Physical change = Quantity × (End FVLCTS of ending age − End FVLCTS of beginning age) + FVLCTS of newborns at birth',
        ],
        steps: [
          'Classify bearer plants (mango/rubber trees) as PPE under PAS 16; keep bearer animals, livestock, and produce on bearer plants in PAS 41.',
          'Measure harvested produce at FVLCTS at harvest, which becomes its initial PAS 2 inventory cost.',
          'Split total change by computing price change at beginning age first, then physical change at end-of-period prices.',
        ],
        trap: 'Deducting transport costs to market as costs to sell double-counts them; transport costs are already deducted in fair value.',
        example:
          'Ten 2-year-old cattle have Jan 1 FVLCTS ₱10,000 each (₱100,000). On Dec 31, FVLCTS is ₱10,500 (2-year-old) and ₱12,000 (3-year-old; ending ₱120,000). Price change = 10 × (₱10,500 − ₱10,000) = ₱5,000; physical change = 10 × (₱12,000 − ₱10,500) = ₱15,000; total gain = ₱20,000.',
      },
      {
        id: 'far-wasting-assets-depletion',
        name: 'Wasting assets, depletion, and maximum liquidating dividend',
        formulas: [
          'Depletable cost = Acquisition + Exploration and development + PV of restoration − Land residual value',
          'Depletion rate per unit = Remaining depletable cost ÷ Revised remaining recoverable units',
          'Period depletion = Depletion rate per unit × Units extracted',
          'Maximum legal dividend = Unappropriated RE + Accumulated depletion − Prior capital liquidated − Unrealized depletion in ending inventory',
        ],
        steps: [
          'Include depletion on extracted ore in inventory cost until the units are sold.',
          'Under the Philippine wasting asset doctrine, add accumulated depletion to unappropriated RE, then deduct prior liquidated capital and unrealized depletion.',
        ],
        trap: 'Expensing all depletion to COGS when ore remains unsold, or failing to deduct unrealized depletion from max dividends, misstates both profit and dividends.',
        example:
          'Mine cost ₱10,000,000, land residual ₱1,000,000, 900,000 tons (₱10/ton); 200,000 tons extracted to date (accumulated depletion ₱2,000,000) with 50,000 tons unsold (₱500,000 unrealized). With unappropriated RE ₱1,200,000 and prior liquidated capital ₱300,000: max dividend = ₱1,200,000 + ₱2,000,000 − ₱300,000 − ₱500,000 = ₱2,400,000.',
      },
    ],
  },
  {
    id: 'far-intangibles-impairment',
    topic: 'Intangible Assets & Impairment of Assets (PAS 38, PAS 36)',
    items: [
      {
        id: 'far-research-and-development',
        name: 'Research and development costs (PAS 38)',
        formulas: [
          'R&D expense = All research costs + Pre-feasibility development + Training and general overhead + Depreciation of alternative-use R&D PPE',
          'Capitalized development asset = Direct development costs incurred after all 6 PAS 38 criteria are met',
        ],
        steps: [
          'Expense all research costs and internally generated goodwill, brands, mastheads, titles, and customer lists.',
          'Capitalize development costs only from the date all six criteria are met (never retroactively).',
          'Expense R&D equipment immediately only if it has no alternative future use; otherwise depreciate as PPE into R&D expense.',
        ],
        trap: 'Retroactively capitalizing development costs expensed in an earlier period once feasibility is met is strictly prohibited under PAS 38.',
        example:
          'In 2026, spent ₱300,000 on research, ₱200,000 pre-feasibility development, ₱450,000 development after all 6 criteria were met, and ₱50,000 staff training. 2026 expense = ₱300,000 + ₱200,000 + ₱50,000 = ₱550,000; capitalized intangible = ₱450,000.',
      },
      {
        id: 'far-intangible-acquisition-amortization',
        name: 'Intangible asset acquisition and amortization (PAS 38)',
        formulas: [
          'Initial cost = Cash price (or PV of deferred payments) + Non-refundable taxes + Direct legal and registration fees',
          'Annual amortization (finite life) = (Cost − Residual value) ÷ Shorter of useful life and legal life',
          'Prospective revised amortization = (Remaining carrying amount − Revised residual value) ÷ Revised remaining useful life',
        ],
        trap: 'Amortizing an indefinite-life intangible (like a perpetually renewable trademark) or capitalizing patent defense legal fees violates PAS 38.',
        example:
          'Patent cost ₱1,800,000 + ₱200,000 registration = ₱2,000,000 (₱0 residual, 10-year useful life, 15-year legal life) gives ₱200,000/year. After 3 years (CA ₱1,400,000), if remaining life drops to 4 years, revised amortization = ₱1,400,000 ÷ 4 = ₱350,000.',
      },
      {
        id: 'far-recoverable-amount-impairment',
        name: 'Recoverable amount and individual asset impairment (PAS 36)',
        formulas: [
          'Recoverable amount = Higher of Fair value less costs of disposal (FVLCD) and Value in use (VIU)',
          'Value in use (VIU) = PV of estimated future pre-tax net operating cash flows discounted at a pre-tax rate',
          'Impairment loss = Carrying amount − Recoverable amount (only if CA > Recoverable amount)',
        ],
        steps: [
          'In VIU, exclude financing, income taxes, uncommitted restructurings, and future asset enhancements.',
          'Charge impairment to P&L (or debit existing OCI revaluation surplus first under the revaluation model), then depreciate prospectively.',
        ],
        trap: 'Choosing the lower of FVLCD and VIU instead of the higher overstates impairment; a rational entity uses or sells for whichever yields more.',
        example:
          'Machine CA ₱5,000,000, FV ₱4,300,000 minus ₱100,000 disposal costs (FVLCD ₱4,200,000), and VIU ₱4,500,000. Recoverable amount = higher of ₱4,200,000 and ₱4,500,000 = ₱4,500,000; impairment loss = ₱5,000,000 − ₱4,500,000 = ₱500,000.',
      },
      {
        id: 'far-cgu-impairment-allocation',
        name: 'Cash-generating unit (CGU) impairment loss allocation (PAS 36)',
        formulas: [
          'CGU impairment loss = Total CGU carrying amount (including goodwill) − CGU recoverable amount',
          'Individual asset floor = Highest of FVLCD, VIU, and ₱0',
          'Pro rata allocation = Remaining loss × (Asset CA ÷ Total CA of remaining non-goodwill PAS 36 assets)',
        ],
        steps: [
          'Write down allocated goodwill to ₱0 first.',
          'Allocate remaining loss pro rata to other PAS 36 assets (exclude cash, receivables, and inventory).',
          'Stop any asset at its floor (highest of FVLCD, VIU, or ₱0) and reallocate its excess pro rata to the rest.',
        ],
        trap: 'Allocating CGU impairment pro rata across goodwill and PPE together, or writing an asset below its known FVLCD, violates PAS 36.',
        example:
          'CGU has goodwill ₱500,000, building ₱4,000,000, equipment ₱2,000,000 (FVLCD ₱1,800,000), patent ₱1,000,000 (total ₱7,500,000); recoverable amount ₱5,900,000 (loss ₱1,600,000). Goodwill absorbs ₱500,000; remaining ₱1,100,000 splits 4:2:1, capping equipment at ₱200,000 and leaving ₱900,000 split 4:1: building ₱720,000, patent ₱180,000.',
      },
      {
        id: 'far-impairment-reversal-ceiling',
        name: 'Impairment loss reversal and reversal ceiling (PAS 36)',
        formulas: [
          'Depreciated historical ceiling = Original cost − Cumulative depreciation/amortization had no impairment occurred',
          'Revised carrying amount = Lower of New recoverable amount and Depreciated historical ceiling',
          'Reversal gain (in P&L) = Revised carrying amount − Current carrying amount before reversal',
        ],
        steps: [
          'Never reverse goodwill impairment (strictly prohibited by PAS 36).',
          'Compute the depreciated historical ceiling, cap the revised carrying amount at the lower of new recoverable amount and ceiling, and credit P&L.',
        ],
        trap: 'Writing an impaired asset all the way up to its new recoverable amount above its depreciated historical cost overstates the reversal gain.',
        example:
          'Equipment costing ₱1,000,000 (5-year life, ₱0 residual, ₱200,000/yr) was impaired at end of Year 2 from ₱600,000 to ₱450,000 (₱150,000/yr). End of Year 3: CA ₱300,000, recoverable amount ₱480,000. Ceiling = ₱1,000,000 − ₱600,000 = ₱400,000; reversal gain = ₱400,000 − ₱300,000 = ₱100,000.',
      },
      {
        id: 'far-noncurrent-assets-held-for-sale',
        name: 'Non-current assets held for sale (PFRS 5)',
        formulas: [
          'Held-for-sale carrying amount = Lower of Carrying amount at reclassification and FVLCTS',
          'Impairment loss on reclassification = Carrying amount − FVLCTS (when CA > FVLCTS)',
          'Subsequent reversal gain = Increase in FVLCTS, capped at cumulative prior impairment losses (PFRS 5 and PAS 36)',
        ],
        steps: [
          'Depreciate up to the reclassification date, then stop depreciation immediately.',
          'Remeasure to lower of CA and FVLCTS (write-down to P&L), and present separately as a current asset.',
        ],
        trap: 'Continuing depreciation after classifying an asset as held for sale, or reversing gains above cumulative prior impairments, violates PFRS 5.',
        example:
          'Machine CA ₱2,000,000 becomes held for sale Jul 1 at FVLCTS ₱1,750,000 (impairment loss ₱250,000; depreciation stops). At Dec 31, if FVLCTS rises to ₱2,100,000, reversal gain is capped at ₱250,000, restoring CA to ₱2,000,000.',
      },
    ],
  },
  {
    id: 'far-financial-liabilities-compound',
    topic: 'Financial Liabilities & Compound Instruments (PFRS 9, PAS 32)',
    items: [
      {
        id: 'far-bonds-issue-price',
        name: 'Bonds payable issue price and bond issue costs (PFRS 9)',
        formulas: [
          'Bond issue price = (Face value × PV of 1 at market yield) + (Periodic nominal interest × PV of ordinary annuity at market yield)',
          'Initial carrying amount = Bond issue price − Direct bond issue costs',
          'Cash received (between interest dates) = Bond issue price + Accrued interest to issue date − Bond issue costs',
        ],
        steps: [
          'Match rate and period count to payment frequency (semiannual: divide annual rates by 2, multiply years by 2).',
          'Deduct bond issue costs from carrying amount (raising EIR), and record accrued interest collected as Interest Payable.',
        ],
        trap: 'Expensing bond issue costs immediately or deferring them as a separate asset violates PFRS 9 (except for bonds designated at FVPL).',
        example:
          'Issued ₱5,000,000, 5-year, 10% annual bonds at 12% yield (PV of 1 = 0.56743; PV annuity = 3.60478), issue costs ₱39,540. Issue price = ₱2,837,150 + ₱1,802,390 = ₱4,639,540; initial CA = ₱4,639,540 − ₱39,540 = ₱4,600,000.',
      },
      {
        id: 'far-bonds-effective-interest-amortization',
        name: 'Effective interest amortization table for bonds and notes payable',
        formulas: [
          'Interest expense = Beginning carrying amount × Effective interest rate (EIR)',
          'Nominal interest paid = Face value × Stated nominal rate',
          'Discount amortization = Interest expense − Nominal interest; Ending CA = Beginning CA + Discount amortization',
          'Premium amortization = Nominal interest − Interest expense; Ending CA = Beginning CA − Premium amortization',
        ],
        trap: 'Multiplying face value instead of beginning carrying amount by the effective interest rate breaks every line of the amortization table.',
        example:
          'A ₱1,000,000, 10% annual bond issued at ₱927,880 yields 12%. Year 1 interest expense = ₱927,880 × 12% = ₱111,346; nominal = ₱100,000; discount amortization = ₱11,346; ending CA = ₱927,880 + ₱11,346 = ₱939,226.',
      },
      {
        id: 'far-bonds-early-retirement',
        name: 'Early retirement of bonds payable (PFRS 9)',
        formulas: [
          'Updated carrying amount = Last interest-date CA + Discount amortization (or − Premium amortization) to retirement date',
          'Retirement price (excluding accrued interest) = Total cash paid − Accrued interest to retirement date',
          'Gain or (loss) on retirement = Updated carrying amount − Retirement price (excluding accrued interest)',
        ],
        steps: [
          'Accrue interest and amortize discount or premium from the last interest date to retirement date.',
          'Strip accrued interest from total cash paid, then subtract retirement price from updated carrying amount.',
        ],
        trap: 'Comparing retirement price to face value instead of updated carrying amount, or including accrued interest in retirement price, misstates gain or loss.',
        example:
          '₱6,000,000 bonds (9% paid every Dec 31, 10% EIR) carried at ₱5,800,000 on Dec 31, 2025 are retired Jul 1, 2026 at 98 plus accrued interest. 6-month interest = ₱290,000 vs. nominal ₱270,000 (amortization ₱20,000; updated CA ₱5,820,000). Price = ₱5,880,000; loss = ₱5,820,000 − ₱5,880,000 = −₱60,000.',
      },
      {
        id: 'far-compound-instruments',
        name: 'Compound financial instruments: convertible bonds and warrants (PAS 32)',
        formulas: [
          'Liability component (before costs) = Fair value of similar standalone debt without conversion option or warrants',
          'Equity component (before costs) = Total issue proceeds − Liability component',
          'Allocated issue costs = Total issue costs × (Component allocated proceeds ÷ Total issue proceeds)',
          'Share premium on conversion = Liability CA at conversion + Original equity component − Par value of shares issued',
        ],
        steps: [
          'Measure the liability first at standalone debt fair value, then assign the residual proceeds to equity (never remeasured).',
          'Allocate transaction costs pro rata between liability and equity based on allocated proceeds.',
          'On conversion, transfer updated liability CA and original equity component to share capital and share premium (₱0 P&L gain/loss).',
        ],
        trap: 'Subtracting the liability from face value instead of total proceeds, or charging all issue costs to equity, violates PAS 32.',
        example:
          'Issued ₱10,000,000 convertible bonds at 110 (₱11,000,000) with ₱220,000 issue costs; similar straight debt sells at 96 (₱9,600,000). Equity before costs = ₱1,400,000; costs to equity = ₱220,000 × (₱1,400,000 ÷ ₱11,000,000) = ₱28,000 (net equity ₱1,372,000; net liability ₱9,408,000).',
      },
      {
        id: 'far-debt-restructuring-swaps',
        name: 'Debt restructuring: asset swap and equity swap (PFRS 9, IFRIC 19)',
        formulas: [
          'Debt carrying amount extinguished = Principal + Unpaid accrued interest (± Unamortized premium/discount)',
          'Asset swap (PFRS 9): Extinguishment gain/(loss) = Debt CA extinguished − Carrying amount of asset transferred',
          'Equity swap (IFRIC 19): Extinguishment gain/(loss) = Debt CA extinguished − Fair value of shares issued',
          'Equity swap share premium = Fair value of shares issued − Par value of shares issued',
        ],
        steps: [
          'Asset swap (PFRS 9 single-transaction rule): compare debt CA against the asset\'s carrying amount (ignore asset fair value).',
          'Equity swap (IFRIC 19): measure shares at share fair value first, else liability fair value, else carrying amount.',
        ],
        trap: 'Measuring shares in an equity swap at par value or debt carrying amount omits the extinguishment gain or loss required by IFRIC 19.',
        example:
          'Debt is ₱6,000,000 + ₱400,000 accrued interest (CA ₱6,400,000). Asset swap with land (CA ₱5,000,000, FV ₱5,800,000): PFRS 9 gain = ₱1,400,000. Equity swap of 200,000 shares (₱10 par, ₱27 FV = ₱5,400,000): gain = ₱1,000,000; share premium = ₱3,400,000.',
      },
      {
        id: 'far-debt-modification-10-percent-test',
        name: 'Debt modification and the 10% test (PFRS 9)',
        formulas: [
          '10% test = |Old CA − (PV of new cash flows at original EIR + Net fees paid to lender)| ÷ Old CA',
          'Substantial (≥ 10%): Extinguishment gain/(loss) = Old CA − PV of new cash flows at current market rate − Fees paid',
          'Non-substantial (< 10%): Modification gain/(loss) = Old CA − PV of new cash flows at original EIR',
        ],
        steps: [
          'Discount new cash flows plus net fees paid to the lender at the original EIR and compare with old CA.',
          'If ≥ 10% (substantial): derecognize old debt, book new debt at PV using current market rate, and expense fees in gain/loss.',
          'If < 10% (non-substantial): adjust debt to PV at original EIR (gain/loss to P&L), and adjust CA for fees (amortized over new EIR).',
        ],
        trap: 'Running the 10% test at the current market rate, or valuing new debt after a substantial modification at the original EIR, swaps the two rates.',
        example:
          '₱5,000,000 loan (10% original EIR) modified to ₱4,500,000 due in 3 years at 6% (₱270,000/yr), no fees, market rate 12% (PV factors: 10% = 0.75131, 2.48685; 12% = 0.71178, 2.40183). At 10%: ₱4,052,345 (an 18.95% drop, substantial). At 12%: ₱3,851,504; extinguishment gain = ₱1,148,496.',
      },
    ],
  },
  {
    id: 'far-nonfinancial-liabilities-provisions',
    topic: 'Non-Financial Liabilities, Provisions & Contingencies (PAS 37)',
    items: [
      {
        id: 'far-provisions-measurement',
        name: 'Provisions: expected value, most likely outcome, and discounting (PAS 37)',
        formulas: [
          'Expected value (large population) = Sum of (Outcome amount × Probability)',
          'Midpoint (continuous equally likely range) = (Minimum + Maximum) ÷ 2',
          'PV of long-term provision = Expected cash outflow × PV of 1 at pre-tax risk-specific rate',
          'Annual discount unwinding (finance cost) = Beginning provision CA × Pre-tax discount rate',
        ],
        steps: [
          'Check all 3 criteria: present legal/constructive obligation, probable outflow (> 50%), and reliable estimate.',
          'Use expected value for large populations, most likely outcome for a single obligation, or midpoint for an equally likely range.',
          'Record a virtually certain reimbursement as a separate asset capped at the provision (never offset on the balance sheet).',
        ],
        trap: 'Offsetting a virtually certain insurance reimbursement directly against a lawsuit provision on the balance sheet violates PAS 37.',
        example:
          'Large batch: 70% no defect (₱0), 20% minor (₱500,000), 10% major (₱2,000,000) gives expected value = ₱100,000 + ₱200,000 = ₱300,000. Single lawsuit with equally likely range ₱1,000,000 to ₱1,600,000 gives midpoint = ₱1,300,000.',
      },
      {
        id: 'far-onerous-contracts-restructuring',
        name: 'Onerous contracts and restructuring provisions (PAS 37)',
        formulas: [
          'Cost of fulfilling = Incremental fulfillment costs + Allocated directly related costs (excluding general admin overhead)',
          'Onerous contract provision = Lower of (Cost of fulfilling − Contract revenue) and Cancellation penalty',
          'Restructuring provision = Direct restructuring outlays only (excludes retraining, relocation, marketing, and future losses)',
        ],
        steps: [
          'Recognize impairment on assets dedicated to the contract first before setting up an onerous contract provision.',
          'Include both incremental costs and allocated directly related costs (like machine depreciation) under amended PAS 37.',
        ],
        trap: 'Using only incremental costs follows the superseded pre-2022 practice, while adding general administrative overhead overstates the provision.',
        example:
          'Contract: 10,000 units at ₱500 (₱5,000,000); direct costs ₱420/unit, directly related depreciation ₱130/unit, general overhead ₱40/unit, exit penalty ₱600,000. Cost to fulfill = 10,000 × ₱550 = ₱5,500,000; net cost = ₱500,000; provision = lower of ₱500,000 and ₱600,000 = ₱500,000.',
      },
      {
        id: 'far-warranties',
        name: 'Warranties: assurance-type vs. service-type',
        formulas: [
          'Assurance-type warranty expense (PAS 37) = Units sold × Estimated warranty cost per unit',
          'Ending warranty provision = Beginning provision + Warranty expense − Actual warranty costs incurred',
          'Service-type warranty (PFRS 15) = Allocated transaction price recognized as revenue over coverage period',
        ],
        steps: [
          'Split assurance-type (product works as promised: PAS 37 provision) from service-type (sold separately or extra service: PFRS 15).',
          'Expense full expected assurance warranty cost in the year of sale, then deduct actual repairs paid.',
        ],
        trap: 'Recording warranty expense only when customers return defective items uses the cash basis and understates expense and liabilities.',
        example:
          'In its first year (no prior provision), sold 5,000 appliances with a 2-year assurance warranty at ₱300/unit and paid ₱400,000 repairs. Warranty expense = 5,000 × ₱300 = ₱1,500,000; ending provision = ₱1,500,000 − ₱400,000 = ₱1,100,000.',
      },
      {
        id: 'far-premiums-liability',
        name: 'Premiums and promotional offers',
        formulas: [
          'Net cost per premium = Purchase cost + Mailing/distribution cost − Cash remittance from customer',
          'Expected premiums = (Coupons or box tops issued × Estimated redemption %) ÷ Coupons per premium',
          'Premium expense = Expected premiums × Net cost per premium',
          'Ending premium liability = Beginning liability + Premium expense − (Actual premiums redeemed × Net cost per premium)',
        ],
        trap: 'Forgetting to deduct the customer\'s cash remittance, or expensing all premiums purchased into stock instead of expected redemptions, misstates expense.',
        example:
          'First year (₱0 prior liability): sold 200,000 boxes; 5 tops + ₱20 get a lunchbox costing ₱90 + ₱10 mailing (net cost ₱80); 60% expected, 100,000 tops redeemed. Expected = 24,000; expense = ₱1,920,000; redeemed = 20,000 (₱1,600,000); ending liability = ₱320,000.',
      },
      {
        id: 'far-customer-loyalty-programs',
        name: 'Customer loyalty programs (PFRS 15)',
        formulas: [
          'SSP of points = Points granted × Value per point × Expected redemption %',
          'Allocated point price = Total transaction price × [SSP of points ÷ (SSP of goods + SSP of points)]',
          'Cumulative point revenue = Allocated point price × (Cumulative points redeemed ÷ Latest total expected redemptions)',
          'Ending contract liability = Allocated point price − Cumulative point revenue',
        ],
        trap: 'Dividing redeemed points by total points issued instead of total points expected to be redeemed delays revenue and overstates the liability.',
        example:
          'Sold goods for ₱5,000,000 (SSP ₱5,000,000) with 500,000 points at ₱1 each, 80% expected (400,000 points; SSP ₱400,000). Allocated to points = ₱5,000,000 × (₱400,000 ÷ ₱5,400,000) = ₱370,370. With 200,000 redeemed in Year 1: revenue = ₱185,185; ending liability = ₱185,185.',
      },
      {
        id: 'far-gift-certificates-breakage',
        name: 'Gift certificates and breakage revenue (PFRS 15)',
        formulas: [
          'Expected breakage = Total gift certificates sold × Expected unredeemed %',
          'Expected redemptions = Total gift certificates sold − Expected breakage',
          'Breakage revenue (proportionate) = Expected breakage × (Actual redemptions ÷ Expected redemptions)',
          'Ending contract liability = Total sold − Actual redemptions − Breakage revenue recognized',
        ],
        steps: [
          'Record gift certificate sales as a contract liability and recognize revenue at face value as certificates are redeemed.',
          'Recognize expected breakage proportionately to redemptions if reliably estimable; otherwise wait until redemption is remote.',
        ],
        trap: 'Recognizing all expected breakage on the sale date, or dividing redemptions by total sales instead of expected redemptions, violates PFRS 15.',
        example:
          'Sold ₱2,000,000 gift certificates with 5% expected breakage (₱100,000; expected redemptions ₱1,900,000); redeemed ₱950,000. Breakage = ₱100,000 × (₱950,000 ÷ ₱1,900,000) = ₱50,000; total revenue = ₱1,000,000; ending liability = ₱1,000,000.',
      },
      {
        id: 'far-bonus-computations',
        name: 'Employee and executive bonus computations',
        formulas: [
          'Before bonus, before tax: B = b × I',
          'After bonus, before tax: B = (b × I) ÷ (1 + b)',
          'Before bonus, after tax: B = [b × I × (1 − t)] ÷ [1 − (b × t)]',
          'After bonus, after tax: B = [b × I × (1 − t)] ÷ [1 + b − (b × t)]',
        ],
        steps: [
          'Set up the bonus rule using I (income before bonus and tax), b (bonus rate), and t (tax rate), with T = t × (I − B).',
          'Substitute T into the bonus formula, solve for B, and verify by plugging B and T back into the contract rule.',
        ],
        trap: 'Using B = b × I × (1 − t) for the before-bonus, after-tax case ignores that the bonus itself is tax-deductible.',
        example:
          'I = ₱1,000,000, b = 10%, t = 25%. Before/before = ₱100,000; after/before = ₱100,000 ÷ 1.10 = ₱90,909; before/after = ₱75,000 ÷ 0.975 = ₱76,923; after/after = ₱75,000 ÷ 1.075 = ₱69,767.',
      },
    ],
  },
  {
    id: 'far-shareholders-equity-bvps-eps',
    topic: "Shareholders' Equity, Book Value & Earnings Per Share (PAS 32, PAS 33)",
    items: [
      {
        id: 'far-share-issuance-subscriptions',
        name: 'Share issuance, lump-sum issue, and share issue costs (PAS 32)',
        formulas: [
          'Share premium (cash issue) = Gross proceeds − Total par or stated value − Direct share issue costs',
          'Lump-sum allocation (both FVs known) = Total proceeds × (Class FV ÷ Combined FV)',
          'Lump-sum allocation (one FV known) = Total proceeds − Known class FV',
        ],
        steps: [
          'Credit Share Capital at par and excess to Share Premium; for subscriptions, record full share premium on subscription date.',
          'Deduct direct share issue costs from Share Premium (expense abandoned offerings or listing existing shares in P&L).',
          'For non-cash issues (PFRS 2), use fair value of asset/service received first, else fair value of shares issued.',
        ],
        trap: 'Expensing direct underwriting and legal costs of a completed share issuance to profit or loss instead of deducting from share premium violates PAS 32.',
        example:
          'Issued 10,000 ordinary shares (₱100 par) at ₱150 cash (proceeds ₱1,500,000) with ₱60,000 direct issue costs. Ordinary share capital = ₱1,000,000; share premium = ₱1,500,000 − ₱1,000,000 − ₱60,000 = ₱440,000.',
      },
      {
        id: 'far-treasury-shares-retirement',
        name: 'Treasury shares and share retirement (PAS 32)',
        formulas: [
          'Reissue above cost: Share premium from treasury = Reissue proceeds − Treasury cost',
          'Reissue below cost: Shortfall = Treasury cost − Reissue proceeds (debit Share premium from treasury first, then RE)',
          'Retirement excess cost = Treasury cost − (Par value + Pro rata original share premium)',
        ],
        steps: [
          'Record buybacks in Treasury Shares at cost (contra-equity) and appropriate retained earnings for the same amount.',
          'On retirement, clear par and pro rata original share premium; route any excess to SP from Treasury then RE (₱0 P&L impact).',
        ],
        trap: 'Recognizing a gain or loss in profit or loss when reissuing or retiring treasury shares violates PAS 32.',
        example:
          'Bought 5,000 shares (₱10 par) at ₱20 (₱100,000). Reissued 2,000 at ₱25 (₱50,000 vs. ₱40,000 cost -> credit SP from Treasury ₱10,000). Reissued 2,000 at ₱12 (₱24,000 vs. ₱40,000 -> debit SP from Treasury ₱10,000 and RE ₱6,000).',
      },
      {
        id: 'far-dividends-cash-property-share',
        name: 'Cash, property, and share dividends (IFRIC 17)',
        formulas: [
          'Annual preference dividend = Preference shares outstanding × Par value × Preference rate',
          'Participating excess split = Remaining cash dividend × (Class total par ÷ Combined preference and ordinary par)',
          'Property dividend settlement gain/(loss) = Settlement-date FV of asset − Carrying amount distributed (in P&L)',
          'Small share dividend (< 20%) = Shares issued × Fair value; Large share dividend (≥ 20%) = Shares issued × Par value',
        ],
        steps: [
          'Pay cumulative preference arrears and current-year preference dividends first.',
          'For participating preference shares, give ordinary shares a matching basic dividend at the preference rate before splitting the remainder by par.',
          'For property dividends (IFRIC 17), remeasure Dividends Payable to FV through RE, then book settlement FV minus asset CA in P&L.',
        ],
        trap: 'Splitting excess dividends with participating preference shares before giving ordinary shares their matching basic rate overstates preference dividends.',
        example:
          '20,000 10% cumulative, fully participating pref (₱100 par = ₱2,000,000, 1 yr arrears) and 400,000 ordinary (₱10 par = ₱4,000,000) split ₱1,400,000. Pref arrears ₱200,000 + pref current ₱200,000 + ordinary 10% (₱400,000) = ₱800,000; remaining ₱600,000 splits 2:4 (₱200,000/₱400,000). Total: ₱600,000 pref, ₱800,000 ord.',
      },
      {
        id: 'far-book-value-per-share',
        name: 'Book value per share (BVPS)',
        formulas: [
          'Preference equity = (Preference shares outstanding × Liquidation value, or par if none) + Preference dividends + Participation share',
          'Ordinary equity = Total shareholders\' equity (without deducting subscription receivable) − Preference equity',
          'Ordinary shares outstanding = Issued shares + Subscribed shares − Treasury shares',
          'Book value per ordinary share = Ordinary equity ÷ Ordinary shares outstanding',
        ],
        steps: [
          'Do not deduct Subscription Receivable from equity for BVPS (add it back if deducted; unpaid subscriptions are collectible at liquidation).',
          'Use liquidation value (ignore call price; use par if no liquidation value is stated).',
          'Allocate all unpaid arrears plus current year for cumulative preference, or current year only for non-cumulative (if equity allows).',
        ],
        trap: 'Dividing by issued shares without deducting treasury shares, deducting subscription receivable, or using call price instead of liquidation value misstates BVPS.',
        example:
          'Total equity ₱8,100,000; 20,000 10% cumulative, non-participating pref (₱100 par, ₱105 liquidation value, 3 yrs unpaid incl. current); 200,000 ordinary issued less 20,000 treasury (180,000 outstanding). Pref = (20,000 × ₱105) + ₱600,000 = ₱2,700,000; ord = ₱5,400,000; BVPS = ₱5,400,000 ÷ 180,000 = ₱30.00.',
      },
      {
        id: 'far-basic-eps',
        name: 'Basic earnings per share and rights issue bonus factor (PAS 33)',
        formulas: [
          'Basic EPS = (Profit − Preference dividends) ÷ Weighted-average ordinary shares',
          'Weighted-average shares = Sum of (Shares × Retrospective adjustment factor × Months outstanding ÷ 12)',
          'Theoretical ex-rights FV = [(Pre-rights shares × FV before rights) + (New shares × Exercise price)] ÷ Total shares after rights',
          'Rights issue bonus factor = FV immediately before rights ÷ Theoretical ex-rights FV',
        ],
        steps: [
          'Deduct one current period\'s dividend for cumulative preference (declared or not, ignore arrears), or declared only for non-cumulative.',
          'Time-weight share issues and treasury buybacks by months outstanding.',
          'Apply share splits, share dividends, and rights bonus factors retrospectively to all pre-event shares (even if declared after year-end before authorization).',
        ],
        trap: 'Deducting multiple years of cumulative preference arrears in basic EPS instead of only the current year\'s dividend understates basic EPS.',
        example:
          'Profit ₱5,000,000, cumulative 10% pref (200,000 shares, ₱10 par -> ₱200,000 dividend), ordinary shares: 1,000,000 Jan 1 + 200,000 Apr 1 − 120,000 treasury Oct 1. WA shares = 1,000,000 + 150,000 − 30,000 = 1,120,000; basic EPS = (₱5,000,000 − ₱200,000) ÷ 1,120,000 = ₱4.29.',
      },
      {
        id: 'far-diluted-eps',
        name: 'Diluted earnings per share (PAS 33)',
        formulas: [
          'Option incremental shares (treasury share method) = Option shares − [(Option shares × Exercise price) ÷ Average market price]',
          'Convertible bond incremental earnings = Effective interest expense × (1 − Tax rate)',
          'Convertible preference incremental earnings = Preference dividends deducted in basic EPS',
          'Incremental EPS = Incremental earnings ÷ Incremental shares',
        ],
        steps: [
          'Use continuing operations profit after preference dividends as the control number; if a loss, diluted EPS equals basic EPS.',
          'Compute incremental EPS for each potential share (time-weighting mid-year issues) and rank lowest to highest.',
          'In-the-money options rank first (₱0 incremental earnings); add each ranked security only while incremental EPS < running diluted EPS.',
        ],
        trap: 'Adding back pre-tax bond interest or including an antidilutive convertible without ranking from most to least dilutive distorts diluted EPS.',
        example:
          'Profit ₱4,800,000, 1,000,000 shares (basic ₱4.80), tax 25%. Options (120,000 at ₱40, avg price ₱60) add 40,000 shares (running ₱4.62). Par 8% convertible bonds ₱5,000,000 (200,000 shares) add ₱300,000 (inc. EPS ₱1.50 < ₱4.62). Diluted EPS = ₱5,100,000 ÷ 1,240,000 = ₱4.11.',
      },
      {
        id: 'far-quasi-reorganization',
        name: 'Quasi-reorganization',
        formulas: [
          'Adjusted deficit = Beginning deficit + Asset write-downs + Unrecorded liabilities',
          'Available share premium = Existing share premium + Recapitalization surplus from par reduction (or SEC-approved revaluation surplus)',
          'Ending share premium = Available share premium − Adjusted deficit (Retained earnings resets to ₱0)',
        ],
        steps: [
          'Write down overstated assets to fair value and book unrecorded liabilities first, raising the deficit.',
          'Create share premium via par reduction (or SEC-approved revaluation surplus), wipe out the adjusted deficit, and date retained earnings.',
        ],
        trap: 'Eliminating only the unadjusted deficit before recording asset write-downs hides losses and overstates remaining share premium.',
        example:
          'Share capital ₱5,000,000 (100,000 shares, ₱50 par), share premium ₱800,000, deficit (₱2,400,000). SEC plan writes down inventory ₱300,000 and PPE ₱900,000, and cuts par to ₱20. Adjusted deficit = ₱3,600,000; available SP = ₱800,000 + ₱3,000,000 = ₱3,800,000; ending SP = ₱200,000 (RE = ₱0).',
      },
    ],
  },
  {
    id: 'far-leases-share-based-payments',
    topic: 'Leases & Share-Based Payments (PFRS 16, PFRS 2)',
    items: [
      {
        id: 'far-lessee-initial-measurement',
        name: 'Lessee accounting: initial lease liability and ROU asset (PFRS 16)',
        formulas: [
          'Lease liability = PV of (unpaid fixed payments − incentives receivable) + PV of index/rate variable payments + PV of expected RVG payout + PV of reasonably certain purchase option + PV of termination penalty',
          'ROU asset = Initial lease liability + Payments at/before commencement − Incentives received + Initial direct costs + PV of restoration cost',
        ],
        steps: [
          'Check exemptions first: short-term leases (≤ 12 months, no purchase option) and low-value assets may be expensed straight-line.',
          'Discount at implicit rate if determinable, else incremental borrowing rate; exclude sales-based variable rent.',
          'Include only expected payout under a residual value guarantee (RVG), not the full guaranteed amount.',
        ],
        trap: 'Including sales-based variable rent, full guaranteed residual value instead of expected payout, or initial direct costs inside the lease liability violates PFRS 16.',
        example:
          '5-year lease: ₱500,000 every Dec 31 at 10% implicit rate (PV annuity = 3.790787), ₱100,000 initial direct costs, ₱40,000 incentive received at commencement. Lease liability = ₱500,000 × 3.790787 = ₱1,895,394; ROU asset = ₱1,895,394 + ₱100,000 − ₱40,000 = ₱1,955,394.',
      },
      {
        id: 'far-lessee-subsequent-measurement',
        name: 'Lessee accounting: amortization and right-of-use (ROU) depreciation (PFRS 16)',
        formulas: [
          'Interest expense = Beginning lease liability × Discount rate',
          'Ending lease liability = Beginning lease liability + Interest expense − Lease payment',
          'Annual ROU depreciation = (ROU asset cost − Residual value if asset is kept) ÷ Depreciation period',
        ],
        steps: [
          'For payments in advance, deduct the Day 1 payment before multiplying by the discount rate.',
          'Depreciate over useful life (less residual value) if ownership transfers or purchase option is reasonably certain; else over shorter of useful life and lease term (₱0 residual).',
        ],
        trap: 'Depreciating the ROU asset over the lease term when ownership transfers or a purchase option is reasonably certain overstates depreciation.',
        example:
          'Beginning lease liability ₱2,000,000 (10%), payment ₱600,000 every Dec 31, ROU ₱2,100,000, 4-year term, 6-year life, no purchase option. Year 1 interest = ₱200,000; ending liability = ₱2,000,000 + ₱200,000 − ₱600,000 = ₱1,600,000; depreciation = ₱2,100,000 ÷ 4 = ₱525,000.',
      },
      {
        id: 'far-lessor-finance-lease',
        name: 'Lessor accounting: direct financing and sales-type leases (PFRS 16)',
        formulas: [
          'Gross investment = Sum of undiscounted lease payments (including full GRV) + Unguaranteed residual value (UGRV)',
          'Net investment (lease receivable) = PV of lease payments (including full GRV) + PV of UGRV (at implicit rate)',
          'Dealer sales revenue = Lower of Fair value and PV of lease payments (including GRV, excluding UGRV) at market rate',
          'Dealer cost of sale = Carrying amount of asset − PV of UGRV',
          'Selling gross profit = Sales revenue − Cost of sale',
        ],
        steps: [
          'Confirm finance lease (ownership transfer, bargain option, major part of life, PV substantially all of FV, or specialized asset).',
          'Direct financing lessor: add initial direct costs (IDC) to net investment (lowering implicit rate); no selling profit.',
          'Manufacturer/dealer lessor: exclude UGRV from sales revenue and deduct PV of UGRV from cost of sale; expense IDC immediately.',
        ],
        trap: 'Putting PV of UGRV into dealer sales revenue, or capitalizing a dealer lessor\'s initial direct costs into the receivable, violates PFRS 16.',
        example:
          'Dealer leases equipment (cost ₱3,000,000, FV ₱4,000,000, ₱0 residual) for 5 annual ₱1,000,000 payments every Dec 31, ownership transfers, market rate 10% (PV = ₱3,790,787). Sales = lower of ₱4,000,000 and ₱3,790,787 = ₱3,790,787; COS = ₱3,000,000; GP = ₱790,787; Year 1 interest = ₱379,079.',
      },
      {
        id: 'far-lessor-operating-lease',
        name: 'Lessor accounting: operating lease (PFRS 16)',
        formulas: [
          'Annual straight-line lease income = (Total fixed lease payments − Lease incentives granted) ÷ Lease term',
          'Annual IDC expense = Lessor\'s initial direct costs ÷ Lease term',
          'Net operating lease income = Straight-line lease income − Asset depreciation − IDC amortization − Lessor executory costs',
        ],
        steps: [
          'Keep the asset on the books and depreciate it under PAS 16 (unless investment property at fair value).',
          'Spread total fixed rent (including rent-free periods and escalations) minus incentives straight-line; capitalize IDC into asset CA and amortize over the term.',
        ],
        trap: 'Recognizing zero lease income during a rent-free first year instead of spreading total fixed payments straight-line violates PFRS 16.',
        example:
          '4-year operating lease: Year 1 rent-free, Years 2 to 4 at ₱800,000/yr (total ₱2,400,000), IDC ₱120,000, depreciation ₱300,000/yr. Annual income = ₱2,400,000 ÷ 4 = ₱600,000; IDC expense = ₱30,000; net annual income = ₱600,000 − ₱300,000 − ₱30,000 = ₱270,000.',
      },
      {
        id: 'far-sale-and-leaseback',
        name: 'Sale and leaseback transactions (PFRS 16)',
        formulas: [
          'Above FV: Additional financing = Sale price − FV; Effective lease PV = PV of total payments − Additional financing',
          'Below FV: Lease prepayment = FV − Sale price; Effective lease PV = PV of contractual payments + Lease prepayment',
          'ROU asset = Previous carrying amount × (Effective lease PV ÷ Fair value)',
          'Gain or (loss) recognized = (Fair value − Previous CA) × [(Fair value − Effective lease PV) ÷ Fair value]',
        ],
        steps: [
          'Verify the transfer is a sale under PFRS 15; if not, keep the asset and record proceeds as a financial liability.',
          'Adjust off-market sale prices (above FV = additional financing; below FV = prepayment) to isolate effective lease PV.',
          'Measure ROU at the retained share of old CA, and recognize gain or loss only on the share transferred to the buyer.',
        ],
        trap: 'Recognizing the full gain ignores retained rights, and failing to strip additional financing when selling above FV overstates the ROU asset.',
        example:
          'Sold building (CA ₱6,000,000, FV ₱10,000,000) for ₱10,000,000 (qualifies as sale) and leased back 5 years with PV ₱4,000,000. Retained share = 40%; ROU asset = ₱6,000,000 × 40% = ₱2,400,000; gain recognized = (₱10,000,000 − ₱6,000,000) × 60% = ₱2,400,000.',
      },
      {
        id: 'far-share-options-equity-settled',
        name: 'Equity-settled share options (PFRS 2)',
        formulas: [
          'Cumulative expense = Expected vesting employees × Options per employee × Grant-date FV × (Elapsed period ÷ Total vesting period)',
          'Current-period expense = Ending cumulative expense − Prior cumulative expense',
        ],
        steps: [
          'Lock grant-date fair value for employee awards (ignore later FV changes); for non-employees, use FV of goods/services received.',
          'Update expected vesting count for service and non-market conditions each year; never reverse expense if a market condition fails.',
        ],
        trap: 'Remeasuring equity-settled employee options to year-end fair value, or reversing expense when vested options expire unexercised, violates PFRS 2.',
        example:
          'Granted 100 options to 500 employees Jan 1, 2025, 3-year vesting, grant-date FV ₱30 (ignore Dec 31, 2026 FV ₱36). End 2025: 440 expected -> 440 × 100 × ₱30 × (1 ÷ 3) = ₱440,000. End 2026: 450 expected -> ₱900,000 cumulative; 2026 expense = ₱900,000 − ₱440,000 = ₱460,000.',
      },
      {
        id: 'far-share-appreciation-rights',
        name: 'Cash-settled share appreciation rights (SARs) (PFRS 2)',
        formulas: [
          'Year-end SAR liability = Expected vesting employees × SARs per employee × Reporting-date FV per SAR × (Elapsed ÷ Total vesting period)',
          'Annual compensation expense = Ending SAR liability − Beginning SAR liability + Cash paid on settled SARs',
        ],
        steps: [
          'Remeasure the SAR liability to current reporting-date fair value every period until final cash settlement.',
          'Once vested, multiply unexercised vested SARs by reporting-date FV, and add cash paid on exercises to find expense.',
        ],
        trap: 'Locking cash-settled SARs at grant-date fair value confuses cash-settled liabilities with equity-settled options.',
        example:
          'Granted 200 SARs to 100 executives Jan 1, 2025, 3-year vesting. End 2025: 90 expected at FV ₱45 -> liability = 90 × 200 × ₱45 × (1 ÷ 3) = ₱270,000. End 2026: 85 expected at FV ₱60 -> liability = 85 × 200 × ₱60 × (2 ÷ 3) = ₱680,000; 2026 expense = ₱410,000.',
      },
    ],
  },
  {
    id: 'far-taxes-benefits-interim-segments',
    topic: 'Income Taxes, Employee Benefits, Interim & Segments (PAS 12/19/34, PFRS 8)',
    items: [
      {
        id: 'far-current-income-tax',
        name: 'Current income tax and taxable profit reconciliation (PAS 12)',
        formulas: [
          'Taxable profit = Accounting profit + Non-deductible expenses − Non-taxable income + Originating DTD − Reversing DTD − Originating TTD + Reversing TTD',
          'Current tax expense = Taxable profit × Current enacted tax rate',
          'Current tax payable = Current tax expense − Quarterly tax payments and creditable withholding taxes',
        ],
        steps: [
          'Adjust accounting profit for permanent differences (add non-deductible fines; subtract final-taxed or exempt income).',
          'Add originating deductible temporary differences (DTD) and subtract originating taxable temporary differences (TTD).',
        ],
        trap: 'Recognizing a deferred tax asset or liability on permanent differences like fines or final-taxed bank interest violates PAS 12.',
        example:
          'Accounting profit ₱5,000,000, fines +₱200,000, final-taxed interest −₱300,000, accrued warranty +₱400,000, excess tax depreciation −₱500,000, tax rate 25%. Taxable profit = ₱4,800,000; current tax expense = ₱4,800,000 × 25% = ₱1,200,000.',
      },
      {
        id: 'far-deferred-tax-assets-liabilities',
        name: 'Deferred tax assets, liabilities, and total tax expense (PAS 12)',
        formulas: [
          'Deferred tax liability (DTL) = Taxable temporary difference × Future enacted tax rate',
          'Deferred tax asset (DTA) = Probable (Deductible temporary difference + Unused tax losses/credits) × Future enacted tax rate',
          'Total P&L tax expense = Current tax + Increase in P&L DTL (or − Decrease) − Increase in P&L DTA (or + Decrease)',
        ],
        steps: [
          'Compare carrying amount and tax base at year-end (for single transactions like leases, book both DTL and DTA under amended PAS 12).',
          'Use enacted/substantively enacted future reversal rates, never discount deferred taxes, and present all DTA/DTL as non-current.',
          'Route deferred tax on OCI items (like revaluation surplus) to OCI, not to P&L tax expense.',
        ],
        trap: 'Discounting deferred taxes, using the current rate when a different future rate is enacted, or routing OCI deferred tax to P&L violates PAS 12.',
        example:
          'Beg DTL ₱150,000, DTA ₱0, current tax ₱1,200,000, future rate 25%. Year-end equipment TTD ₱800,000 (end DTL ₱200,000) and warranty DTD ₱400,000 (end DTA ₱100,000). Net deferred tax = +₱50,000 − ₱100,000 = −₱50,000; total P&L tax = ₱1,200,000 − ₱50,000 = ₱1,150,000.',
      },
      {
        id: 'far-defined-benefit-cost-pl',
        name: 'Defined benefit cost in profit or loss (PAS 19)',
        formulas: [
          'Service cost = Current service cost + Past service cost + Loss (or − Gain) on settlement',
          'Net interest = (Beginning DBO − Beginning plan assets + Beginning effect of asset ceiling) × Discount rate',
          'Defined benefit cost in P&L = Service cost + Net interest expense (or − Net interest income)',
        ],
        steps: [
          'Recognize full past service cost immediately on plan amendment (whether vested or unvested).',
          'Compute net interest at the discount rate on beginning net liability (including any Jan 1 amendment or beginning asset ceiling effect).',
        ],
        trap: 'Using actual return on plan assets in P&L instead of interest income at the discount rate pulls an OCI remeasurement into profit or loss.',
        example:
          'Beg DBO ₱10,000,000, beg plan assets ₱8,000,000, current service cost ₱900,000, year-end past service cost ₱200,000, discount rate 10%, actual return ₱700,000. Service cost = ₱1,100,000; net interest = (₱10,000,000 − ₱8,000,000) × 10% = ₱200,000; P&L cost = ₱1,300,000.',
      },
      {
        id: 'far-defined-benefit-oci-net-liability',
        name: 'Defined benefit remeasurements (OCI) and closing net liability (PAS 19)',
        formulas: [
          'Expected ending DBO = Beginning DBO + Current and past service cost + Interest cost − Benefits paid (− DBO settled)',
          'Actuarial loss/(gain) on DBO = Actual ending DBO − Expected ending DBO',
          'Plan asset remeasurement loss/(gain) = Interest income on plan assets − Actual return on plan assets',
          'Asset ceiling remeasurement loss/(gain) = (Ending ceiling effect − Beginning effect) − (Beginning effect × Discount rate)',
          'Closing net liability = Ending DBO − Ending plan assets (for a surplus, net asset is lower of surplus and asset ceiling)',
        ],
        steps: [
          'Roll forward DBO and compare with actual ending DBO for actuarial gain/loss; compare interest income vs. actual return for asset gain/loss.',
          'Recognize all remeasurements in OCI (never recycled) and verify: Beg net liability + P&L cost + OCI loss − Contributions = Closing net liability.',
        ],
        trap: 'Recycling defined benefit remeasurements from OCI to P&L, or recognizing a surplus above the asset ceiling, violates PAS 19.',
        example:
          'Beg DBO ₱10,000,000, PA ₱8,000,000, service ₱900,000, 10% rate (interest ₱1,000,000 / ₱800,000), actual return ₱700,000, benefits ₱600,000, contributions ₱1,000,000, actual DBO ₱11,500,000. Expected DBO ₱11,300,000 (actuarial loss ₱200,000); asset loss ₱100,000 (OCI loss ₱300,000); end PA ₱9,100,000; closing net liability ₱2,400,000.',
      },
      {
        id: 'far-interim-reporting',
        name: 'Interim financial reporting and interim income tax (PAS 34)',
        formulas: [
          'Year-to-date interim tax = YTD pre-tax profit × Estimated weighted-average annual effective tax rate',
          'Current-quarter tax = YTD interim tax − Tax recognized in earlier quarters',
          'Allocated annual period cost = Annual cost × (Interim months ÷ 12)',
        ],
        steps: [
          'Spread prepaid/accrued annual costs (insurance, property tax) across quarters; expense irregular costs (major repairs, advertising) in full when incurred.',
          'Apply the latest estimated annual effective tax rate to YTD profit and deduct earlier quarters\' tax without restating Q1.',
        ],
        trap: 'Deferring a major repair or advertising campaign across quarters, or restating Q1 tax when the annual rate changes in Q2, violates PAS 34.',
        example:
          'Pre-tax profit: Q1 ₱2,000,000 (est. annual rate 22%), Q2 ₱2,500,000 (revised rate 24%). Q1 tax = ₱440,000; YTD Q2 tax = ₱4,500,000 × 24% = ₱1,080,000; Q2 tax expense = ₱1,080,000 − ₱440,000 = ₱640,000.',
      },
      {
        id: 'far-operating-segments-thresholds',
        name: 'Operating segments: 10% and 75% quantitative thresholds (PFRS 8)',
        formulas: [
          'Revenue threshold = 10% × Combined revenue of all operating segments (external + intersegment)',
          'Profit or loss threshold = 10% × Greater of |Combined profits of profitable segments| and |Combined losses of loss segments|',
          'Assets threshold = 10% × Combined assets of all operating segments',
          '75% overall test = External revenue of reportable segments ÷ Total entity external revenue (must be ≥ 75%)',
        ],
        steps: [
          'Mark every segment meeting at least one 10% test (revenue, profit/loss, or assets) as reportable.',
          'Check if reportable segments\' external revenue reaches 75% of entity external revenue; if not, add segments until it does.',
        ],
        trap: 'Netting profitable and loss segments for the 10% profit test, or including intersegment sales in the 75% external test, violates PFRS 8.',
        example:
          'Segment results: A +₱600,000, B +₱400,000, C −₱150,000, D +₱80,000. Combined profits = ₱1,080,000 vs. losses = ₱150,000; 10% threshold = ₱108,000. A, B, and C (|−₱150,000| ≥ ₱108,000) pass; D fails.',
      },
    ],
  },
  {
    id: 'far-other-reporting-frameworks',
    topic: 'Other Reporting Frameworks (PFRS for SMEs, Small Entities & Micro)',
    items: [
      {
        id: 'far-src-rule-68-tiers',
        name: 'Philippine reporting tiers and SEC audit threshold (Revised SRC Rule 68)',
        formulas: [
          'Large or publicly accountable (Full PFRS) = Total assets > ₱350,000,000 OR Total liabilities > ₱250,000,000 (or publicly accountable)',
          'Medium-sized (PFRS for SMEs) = Assets > ₱100,000,000 to ₱350,000,000 OR Liabilities > ₱100,000,000 to ₱250,000,000',
          'Small entity (PFRS for Small Entities) = Assets > ₱3,000,000 to ₱100,000,000 OR Liabilities > ₱3,000,000 to ₱100,000,000',
          'Micro entity (Income tax basis or PFRS for Small Entities) = Assets ≤ ₱3,000,000 AND Liabilities ≤ ₱3,000,000',
        ],
        steps: [
          'Check public accountability first (listed, public securities, or SEC secondary license): Full PFRS and audit always apply.',
          'Compare both assets and liabilities; breaching either threshold moves the entity to the higher tier.',
          'SEC MC 4 s. 2026: non-publicly accountable stock and non-stock corporations at or below ₱3,000,000 (both) are audit-exempt (file sworn SMR).',
        ],
        trap: 'Treating a firm with ₱2,500,000 assets and ₱3,500,000 liabilities as micro misses the "OR" rule; exceeding ₱3,000,000 in either makes it a Small Entity requiring an audit.',
        example:
          'A non-publicly accountable firm has ₱80,000,000 assets and ₱120,000,000 liabilities. Because liabilities exceed ₱100,000,000 (within ₱100M to ₱250M), it is Medium-sized: use PFRS for SMEs and submit audited financial statements.',
      },
      {
        id: 'far-smes-borrowing-rd-goodwill',
        name: 'PFRS for SMEs: borrowing costs, R&D, and goodwill amortization',
        formulas: [
          'Borrowing costs expense (Section 25) = 100% incurred (₱0 capitalized)',
          'R&D expense (Section 18) = 100% of research + 100% of internal development costs (₱0 capitalized)',
          'Goodwill and intangible amortization (Sections 18 and 19) = Cost ÷ Useful life (max 10 years if not reliably estimable)',
        ],
        steps: [
          'Expense all borrowing costs and all internal research and development costs immediately.',
          'Amortize goodwill and all intangibles over useful life (10-year max if unreliable); unchanged in FSRSC-adopted Third Edition (Jan 1, 2027).',
        ],
        trap: 'Capitalizing post-feasibility development costs or leaving goodwill unamortized applies Full PFRS instead of PFRS for SMEs.',
        example:
          'An SME incurs ₱300,000 construction loan interest (qualifying asset), ₱200,000 research, ₱400,000 post-feasibility development, and ₱1,000,000 goodwill (no reliable life, 10-year max, no impairment). SME expense = ₱300,000 + ₱200,000 + ₱400,000 + ₱100,000 = ₱1,000,000 (vs. ₱200,000 Full PFRS).',
      },
      {
        id: 'far-smes-ip-associates-investments-grants',
        name: 'PFRS for SMEs: investment property, associates, shares, and grants',
        formulas: [
          'Investment property P&L gain/(loss) (Section 16) = Ending FV − Carrying amount (mandatory if measurable without undue cost/effort)',
          'Listed non-puttable shares P&L effect (Section 11) = (Ending FV − Purchase price) − Transaction costs expensed',
          'Associate income (Section 14) = Dividends (cost model, if unquoted), Profit share (equity method), or FV change + Dividends (FV model)',
          'Government grant income (Section 24) = 100% when receivable (no conditions) or 100% when performance conditions are met',
        ],
        trap: 'Spreading an unconditional asset grant over useful life (PAS 20) or electing FVOCI for listed shares (PFRS 9) is not permitted under PFRS for SMEs.',
        example:
          'An SME gets an unconditional ₱2,000,000 grant for 5-year machinery and buys listed shares for ₱1,000,000 + ₱20,000 broker fee (year-end FV ₱1,150,000). SME P&L: ₱2,000,000 grant (vs. ₱400,000 Full PFRS) + net share gain (₱150,000 − ₱20,000) = ₱130,000.',
      },
      {
        id: 'far-smes-leases-defined-benefit',
        name: 'PFRS for SMEs: operating leases and defined benefit plans',
        formulas: [
          'SME lessee operating lease expense (Section 20) = Total lease payments ÷ Lease term (₱0 ROU asset and ₱0 lease liability)',
          'SME defined benefit actuarial gains/losses (Section 28) = Recognized in full in either P&L or OCI (consistent policy choice)',
        ],
        trap: 'Booking an ROU asset and lease liability for an SME\'s operating lease applies PFRS 16; PFRS for SMEs keeps the finance/operating split (even in Third Edition, Jan 1, 2027).',
        example:
          'An SME signs a 4-year operating lease: Year 1 rent-free, Years 2 to 4 at ₱600,000/yr (total ₱1,800,000). Annual rent expense = ₱1,800,000 ÷ 4 = ₱450,000, with ₱0 ROU asset, ₱0 lease liability, and ₱450,000 accrued rent payable at end of Year 1.',
      },
      {
        id: 'far-small-entities-computations',
        name: 'PFRS for Small Entities: leases, taxes, inventory, and biological assets',
        formulas: [
          'Small entity lessee expense (Section 15) = Total lease payments ÷ Lease term (all leases expensed; no capitalization)',
          'Small entity income tax (taxes payable option) = Taxable income × Tax rate (₱0 DTA or DTL)',
          'Small entity inventory (Section 8) = Lower of Cost and Market value',
          'Small entity biological assets (Section 27) = Current market price (changes in P&L, no costs to sell) OR Cost less depreciation/impairment',
        ],
        steps: [
          'Expense all lease payments straight-line (no finance leases or ROU assets), and expense all borrowing and R&D costs.',
          'Under the taxes payable option, book current tax only; amortize goodwill and intangibles over useful life (10-year max if unreliable).',
        ],
        trap: 'Recording deferred taxes under the taxes payable option, or capitalizing an equipment lease, ignores PFRS for Small Entities simplifications.',
        example:
          'A small entity leases equipment 5 years at ₱400,000/yr, pays ₱150,000 construction interest, has ₱2,000,000 taxable income (25%) plus ₱300,000 warranty accrual, and elects taxes payable. Lease expense = ₱400,000 (₱0 ROU); interest = ₱150,000; tax expense = ₱500,000 (₱0 DTA).',
      },
    ],
  },
];
