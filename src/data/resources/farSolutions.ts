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
          'Accrual credit sales = Collections on account + Ending accounts receivable − Beginning accounts receivable + Sales returns and discounts + Accounts written off − Recoveries (if included in collections)',
          'Total accrual sales = Cash sales + Accrual credit sales + Beginning unearned revenue − Ending unearned revenue',
        ],
        trap: 'Adding recoveries of previously written-off accounts to credit sales double-counts cash inflows if those recoveries are already inside total collections.',
        example:
          'Cash collections on account are ₱900,000, accounts receivable rose from ₱120,000 to ₱150,000, write-offs were ₱20,000, sales returns were ₱10,000, and unearned revenue fell from ₱40,000 to ₱30,000. Accrual sales = ₱900,000 + ₱150,000 − ₱120,000 + ₱20,000 + ₱10,000 + ₱40,000 − ₱30,000 = ₱970,000.',
      },
      {
        id: 'far-cash-to-accrual-purchases-expenses',
        name: 'Cash to accrual purchases and operating expenses',
        formulas: [
          'Accrual purchases = Cash paid to suppliers + Ending accounts payable − Beginning accounts payable + Purchase returns and discounts',
          'Cost of goods sold = Beginning inventory + Net accrual purchases − Ending inventory',
          'Accrual operating expense = Cash paid + Beginning prepaid expense − Ending prepaid expense + Ending accrued expense − Beginning accrued expense',
        ],
        steps: [
          'Convert cash paid to suppliers into accrual purchases using accounts payable changes.',
          'Adjust net accrual purchases for beginning and ending inventory to get cost of goods sold.',
          'Convert cash paid for operating expenses by adjusting for changes in prepaid assets and accrued liabilities.',
        ],
        trap: 'Reversing the sign on prepaid expenses is a common slip because an increase in a prepaid asset reduces current-period expense, while an increase in an accrued liability raises it.',
        example:
          'Cash paid for operating expenses is ₱500,000, prepaid expenses rose from ₱30,000 to ₱50,000, and accrued expenses rose from ₱40,000 to ₱75,000. Accrual operating expense = ₱500,000 + ₱30,000 − ₱50,000 + ₱75,000 − ₱40,000 = ₱515,000.',
      },
      {
        id: 'far-capital-maintenance-profit',
        name: 'Accounting equation and profit by capital changes',
        formulas: [
          'Equity = Total assets − Total liabilities',
          'Profit or (loss) = Ending equity − Beginning equity + Dividends or withdrawals − Additional owner investments',
        ],
        steps: [
          'Compute beginning equity and ending equity from total assets minus total liabilities on each date.',
          'Find the net change in equity by subtracting beginning equity from ending equity.',
          'Add back dividends or withdrawals and subtract additional owner investments (and remove any other comprehensive income if isolating profit).',
        ],
        trap: 'Subtracting owner withdrawals instead of adding them back understates profit because withdrawals reduced ending equity without being an expense.',
        example:
          'Beginning assets ₱1,200,000 and liabilities ₱500,000 give beginning equity ₱700,000; ending assets ₱1,800,000 and liabilities ₱600,000 give ending equity ₱1,200,000; the owner invested ₱200,000 and withdrew ₱150,000. Profit = ₱1,200,000 − ₱700,000 + ₱150,000 − ₱200,000 = ₱450,000.',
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
        trap: 'Adjusting for the expired portion when the cash payment was originally debited to expense leaves the unexpired balance stuck in expense instead of moving it to a prepaid asset.',
        example:
          'On April 1, 2026, a company paid ₱240,000 for a 24-month insurance policy (₱10,000 per month), so 9 months expired in 2026 (₱90,000) and 15 months remain unexpired (₱150,000). Under the asset method, debit Insurance Expense ₱90,000; under the expense method, debit Prepaid Insurance ₱150,000.',
      },
      {
        id: 'far-counterbalancing-errors',
        name: 'Counterbalancing error correction',
        formulas: [
          'Year 1 profit misstatement + Year 2 profit misstatement = ₱0',
          'Corrected profit = Reported profit ± Opposite sign of that year\'s misstatement',
        ],
        steps: [
          'Confirm the error self-corrects over two consecutive years (ending inventory, accrued expenses or income, prepaid expenses, unearned revenue, or cutoff errors).',
          'Determine the Year 1 profit direction (for example, understated ending inventory understates Year 1 profit).',
          'Reverse that exact direction for Year 2 profit (understated Year 2 beginning inventory overstates Year 2 profit).',
          'Adjust opening retained earnings only if discovered in Year 2; if discovered in Year 3 or later, ending retained earnings is already correct.',
        ],
        trap: 'Adjusting Year 3 opening retained earnings for a Year 1 ending inventory error double-corrects a balance that already fixed itself at the end of Year 2.',
        example:
          'Ending inventory for 2025 was understated by ₱80,000, and reported profits were ₱500,000 in 2025 and ₱600,000 in 2026. Corrected 2025 profit = ₱500,000 + ₱80,000 = ₱580,000, corrected 2026 profit = ₱600,000 − ₱80,000 = ₱520,000, and December 31, 2026 retained earnings needs ₱0 adjustment.',
      },
      {
        id: 'far-non-counterbalancing-errors',
        name: 'Non-counterbalancing errors and retrospective restatement (PAS 8)',
        formulas: [
          'Restated opening retained earnings = Reported opening retained earnings ± Prior-period cumulative error (net of tax)',
          'Cumulative retained earnings error = Sum of uncorrected annual profit effects across all affected years',
        ],
        steps: [
          'Identify errors that do not self-correct over two years (omitted depreciation, expensing a depreciable asset, or capitalizing a repair).',
          'Compute the annual profit effect for every prior year before the current year and sum them net of tax.',
          'Adjust opening retained earnings retrospectively under Philippine Accounting Standard (PAS) 8 for the prior-year cumulative effect, and adjust current-year profit only for the current year\'s portion.',
        ],
        trap: 'Running a material prior-period error correction through current-year profit instead of restating opening retained earnings violates PAS 8.',
        example:
          'On January 1, 2025, equipment costing ₱400,000 (4-year life, no residual value) was wrongly expensed as repairs, and the error is found in 2026 (ignore tax). 2025 profit was understated by ₱400,000 − ₱100,000 depreciation = ₱300,000, so opening 2026 retained earnings increases by ₱300,000 and 2026 depreciation expense increases by ₱100,000.',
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
          'Total current liabilities = Trade payables + Accrued expenses + Unearned revenue + Current tax payable + Short-term loans + Currently maturing long-term debt (unless right to defer exists at reporting date)',
        ],
        steps: [
          'Include all obligations due within 12 months of the reporting date or within the normal operating cycle.',
          'Classify maturing long-term debt as non-current only if the entity already has an existing contractual right at the reporting date to defer settlement for at least 12 months.',
          'For a covenant breached on or before year-end, classify the entire loan as current even if the lender signs a waiver after year-end (non-adjusting event under PAS 10).',
        ],
        trap: 'Reclassifying a breached long-term loan as non-current because the bank granted a grace-period waiver before financial statements were authorized violates amended PAS 1.',
        example:
          'At December 31, 2026, liabilities are accounts payable ₱600,000, accrued expenses ₱150,000, a ₱1,000,000 loan maturing March 2027 with an existing right to roll over to 2029, and an ₱800,000 loan due in 2029 whose covenant was breached on December 31 (waiver received January 20, 2027). Current liabilities = ₱600,000 + ₱150,000 + ₱800,000 = ₱1,550,000.',
      },
      {
        id: 'far-total-comprehensive-income-oci',
        name: 'Total comprehensive income and OCI recycling (PAS 1)',
        formulas: [
          'Total comprehensive income = Profit or loss + Net other comprehensive income (OCI)',
          'Recyclable OCI = Fair value changes on debt at fair value through OCI (FVOCI) + Effective portion of cash flow hedges + Foreign operation translation adjustments',
          'Non-recyclable OCI = Revaluation surplus changes + Fair value changes on equity at FVOCI + Defined benefit remeasurements + Own credit risk on fair value through profit or loss (FVPL) liabilities',
        ],
        trap: 'Including dividends declared, share issuance premiums, or treasury share transactions inside other comprehensive income mistakes owner equity transactions for comprehensive income.',
        example:
          'Profit is ₱2,000,000; net-of-tax OCI items are revaluation surplus gain ₱300,000, unrealized loss on FVOCI debt bonds ₱80,000, and defined benefit actuarial loss ₱120,000 (₱500,000 dividends declared are excluded). Net OCI = ₱300,000 − ₱80,000 − ₱120,000 = ₱100,000; total comprehensive income = ₱2,000,000 + ₱100,000 = ₱2,100,000.',
      },
      {
        id: 'far-pfrs18-profit-loss-subtotals',
        name: 'Statement of profit or loss subtotals under PFRS 18 (effective January 1, 2027)',
        formulas: [
          'Operating profit or loss = Operating income − Operating expenses',
          'Profit or loss before financing and income taxes = Operating profit or loss + Investing income − Investing expenses',
          'Profit or loss = Profit or loss before financing and income taxes − Net financing expenses − Income taxes ± Discontinued operations',
        ],
        steps: [
          'Note local effectivity: PAS 1 remains in force as of December 8, 2026; Philippine Financial Reporting Standard (PFRS) 18 replaces PAS 1 for annual periods beginning on or after January 1, 2027 (early application permitted).',
          'For a typical entity without specified main business activities, keep trade-receivable impairments and operating foreign exchange differences inside the operating category.',
          'Place share in profit of associates, returns on cash and cash equivalents, and standalone investment income into the investing category, and place borrowing and lease interest expense into the financing category.',
          'Compute the two required subtotals: operating profit or loss, then profit or loss before financing and income taxes.',
        ],
        trap: 'Putting share in profit of an associate or interest income on cash equivalents inside operating profit breaks PFRS 18\'s investing category rule for non-financial entities.',
        example:
          'Revenue ₱10,000,000, cost of sales ₱6,000,000, operating expenses ₱1,800,000, share in associate profit ₱300,000, interest income on cash ₱50,000, bank loan interest expense ₱250,000, and income tax ₱575,000. Operating profit = ₱10,000,000 − ₱6,000,000 − ₱1,800,000 = ₱2,200,000; profit before financing and income taxes = ₱2,200,000 + ₱300,000 + ₱50,000 = ₱2,550,000; profit = ₱2,550,000 − ₱250,000 − ₱575,000 = ₱1,725,000.',
      },
      {
        id: 'far-cash-flows-indirect-operating',
        name: 'Operating cash flows under the indirect method (PAS 7)',
        formulas: [
          'Operating cash flow = Profit + Non-cash expenses − Non-cash income + Investing or financing losses − Investing or financing gains − Increase in operating current assets + Decrease in operating current assets + Increase in operating current liabilities − Decrease in operating current liabilities',
        ],
        steps: [
          'Start with profit or loss under current PAS 7 (from January 1, 2027, PFRS 18 amends PAS 7 to start from operating profit or loss).',
          'Add back non-cash expenses (depreciation, amortization, impairment) and investing or financing losses; subtract non-cash income and gains on asset sales.',
          'Adjust for working capital changes tied to operations: subtract increases in operating current assets and add increases in operating current liabilities, excluding cash, short-term debt, and dividends payable.',
        ],
        trap: 'Adding a gain on sale of equipment instead of subtracting it double-counts the gain because full sale proceeds already appear in investing activities.',
        example:
          'Profit is ₱1,500,000, depreciation is ₱300,000, gain on equipment sale is ₱100,000, accounts receivable rose ₱120,000, inventory fell ₱70,000, and accounts payable fell ₱50,000. Operating cash flow = ₱1,500,000 + ₱300,000 − ₱100,000 − ₱120,000 + ₱70,000 − ₱50,000 = ₱1,600,000.',
      },
      {
        id: 'far-cash-flows-direct-operating',
        name: 'Operating cash flows under the direct method (PAS 7)',
        formulas: [
          'Cash collected from customers = Net sales + Beginning accounts receivable − Ending accounts receivable − Write-offs + Ending unearned revenue − Beginning unearned revenue',
          'Cash paid to suppliers = Cost of goods sold + Ending inventory − Beginning inventory + Beginning accounts payable − Ending accounts payable',
          'Cash paid for operating expenses = Operating expenses − Non-cash expenses + Ending prepaid expenses − Beginning prepaid expenses + Beginning accrued expenses − Ending accrued expenses',
          'Cash paid for income taxes = Current income tax expense + Beginning income tax payable − Ending income tax payable',
        ],
        steps: [
          'Convert accrual sales to cash collected from customers using receivables, write-offs, and unearned revenue.',
          'Convert cost of goods sold to purchases using inventory changes, then to cash paid to suppliers using accounts payable changes.',
          'Remove depreciation and other non-cash items from operating expenses, adjust for prepaids and accruals, and compute cash taxes paid separately.',
          'Sum all operating cash inflows minus operating cash outflows.',
        ],
        trap: 'Using total income tax expense (including deferred tax) instead of current tax expense when solving cash paid for taxes misstates operating cash outflows.',
        example:
          'Cost of goods sold is ₱4,000,000, inventory increased by ₱200,000, and accounts payable increased by ₱150,000. Purchases = ₱4,000,000 + ₱200,000 = ₱4,200,000; cash paid to suppliers = ₱4,200,000 − ₱150,000 = ₱4,050,000.',
      },
      {
        id: 'far-cash-flows-investing-financing',
        name: 'Investing and financing cash flows (PAS 7)',
        formulas: [
          'Cash proceeds from asset sale = Carrying amount of asset sold + Gain on sale (or − Loss on sale)',
          'Cash paid for PPE additions = Ending PPE cost − Beginning PPE cost + Cost of PPE disposed − Non-cash PPE acquisitions',
          'Cash dividends paid = Beginning dividends payable + Cash dividends declared − Ending dividends payable',
        ],
        steps: [
          'Reconstruct non-current asset accounts (property, plant, and equipment and investments) to isolate cash purchases and cash sale proceeds as investing activities.',
          'Reconstruct debt, share capital, treasury shares, and dividends payable to isolate borrowings, repayments, share issues, buybacks, and cash dividends paid as financing activities.',
          'Exclude non-cash investing and financing deals (such as buying land by issuing shares) from the statement and disclose them only in the notes.',
          'Apply PAS 7 interest and dividend rules: as of 2026, consistent policy choices apply; from January 1, 2027 (PFRS 18 amendment), typical entities report interest and dividends paid as financing and received as investing.',
        ],
        trap: 'Including equipment acquired by issuing shares or signing a lease inside investing and financing cash flows violates PAS 7\'s exclusion of non-cash transactions.',
        example:
          'A firm paid ₱1,200,000 cash for trucks, sold land carrying ₱900,000 at a ₱200,000 gain (cash proceeds ₱1,100,000), and acquired ₱500,000 of equipment by issuing shares (non-cash). Net investing cash flow = ₱1,100,000 − ₱1,200,000 = −₱100,000.',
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
          'Cash = Unrestricted cash on hand + Unrestricted cash in bank + Petty cash (currency and current checks) + Undelivered or post-dated checks issued',
          'Cash equivalents = Short-term, highly liquid investments maturing in 3 months or less from the date of acquisition',
        ],
        trap: 'Classifying a 1-year treasury bond bought 10 months ago as a cash equivalent because only 2 months remain at year-end is wrong; the 3-month maturity test is counted from the acquisition date.',
        example:
          'Current account ₱1,500,000, payroll account ₱400,000, cash on hand ₱250,000 (including a ₱50,000 customer post-dated check), restricted plant fund ₱800,000, and a 3-month treasury bill acquired December 1 for ₱600,000. Cash and cash equivalents = ₱1,500,000 + ₱400,000 + (₱250,000 − ₱50,000) + ₱600,000 = ₱2,700,000.',
      },
      {
        id: 'far-petty-cash-fund',
        name: 'Imprest petty cash fund count and shortage',
        formulas: [
          'Total items accounted for = Currency and coins + Current-dated checks + Unreplenished expense vouchers + Employee IOUs + Replenishment check',
          'Cash shortage or (overage) = Imprest fund balance − Total items accounted for',
          'Adjusted petty cash balance = Currency and coins + Current-dated checks + Replenishment check',
        ],
        steps: [
          'Sum all physical items inside the petty cash box: currency, coins, current-dated checks, paid vouchers, and employee IOUs.',
          'Subtract total items accounted for from the imprest fund accountability (plus any unremitted collections kept in the box) to compute cash shortage or overage.',
          'Report only actual cash items (currency, coins, and valid current checks) as petty cash at year-end if unreplenished; reclassify vouchers to expenses and IOUs to receivables.',
        ],
        trap: 'Reporting the full imprest balance on the statement of financial position without removing unreplenished expense vouchers overstates cash and understates expenses.',
        example:
          'A ₱20,000 imprest fund counted at year-end (not replenished) holds currency and coins ₱6,200, paid office vouchers ₱11,000, a current employee check ₱1,500, and an employee IOU ₱800. Accounted for = ₱6,200 + ₱11,000 + ₱1,500 + ₱800 = ₱19,500; cash shortage = ₱20,000 − ₱19,500 = ₱500; adjusted petty cash = ₱6,200 + ₱1,500 = ₱7,700.',
      },
      {
        id: 'far-bank-reconciliation',
        name: 'Bank reconciliation (adjusted balance method)',
        formulas: [
          'Adjusted bank balance = Unadjusted bank balance + Deposits in transit − Outstanding checks (excluding certified checks) ± Bank errors',
          'Adjusted book balance = Unadjusted book balance + Credit memos − Debit memos (service charges, NSF checks) ± Book errors',
        ],
        steps: [
          'Adjust the bank statement balance by adding deposits in transit, subtracting outstanding checks (excluding certified checks), and correcting bank errors.',
          'Adjust the book balance by adding bank credit memos (bank collections and interest), subtracting debit memos (service charges and not-sufficient-funds checks), and correcting book errors.',
          'Verify that both sides match, then record journal entries only for the book-side reconciling items.',
        ],
        trap: 'Including a certified check in outstanding checks deducts it twice because the bank already charged the depositor\'s account upon certification.',
        example:
          'Bank balance ₱850,000 + deposits in transit ₱120,000 − outstanding checks ₱90,000 = ₱880,000. Book balance ₱840,000 + bank note collection ₱60,000 − service charge ₱5,000 − NSF check ₱15,000 = ₱880,000.',
      },
      {
        id: 'far-proof-of-cash',
        name: 'Proof of cash (four-column reconciliation)',
        formulas: [
          'Adjusted receipts = Bank credits − Beginning deposits in transit + Ending deposits in transit ± Bank receipt errors',
          'Adjusted disbursements = Bank debits − Beginning outstanding checks + Ending outstanding checks ± Bank disbursement errors',
          'Ending deposits in transit = Beginning deposits in transit + Book receipts − (Bank credits − Current credit memos ± Bank errors)',
          'Ending outstanding checks = Beginning outstanding checks + Book disbursements − (Bank debits − Current debit memos ± Bank errors)',
        ],
        steps: [
          'Reconcile beginning and ending cash balances using standard bank reconciliation rules.',
          'Adjust bank receipts by subtracting beginning deposits in transit (prior month) and adding ending deposits in transit (current month).',
          'Adjust bank disbursements by subtracting beginning outstanding checks and adding ending outstanding checks.',
          'Adjust book receipts and disbursements by subtracting prior-month credit or debit memos recorded this month and adding current-month unrecorded memos.',
        ],
        trap: 'Subtracting current-month service charges or not-sufficient-funds (NSF) checks from the bank disbursements column double-deducts them because the bank already included them in this month\'s debits.',
        example:
          'October bank disbursements are ₱1,400,000, outstanding checks were ₱180,000 on September 30 and ₱230,000 on October 31, September debit memos recorded in October were ₱30,000, and October unrecorded debit memos are ₱45,000. Adjusted disbursements = ₱1,400,000 − ₱180,000 + ₱230,000 = ₱1,450,000; unadjusted book disbursements = ₱1,450,000 + ₱30,000 − ₱45,000 = ₱1,435,000.',
      },
      {
        id: 'far-receivables-aging-allowance',
        name: 'Receivables aging, allowance method, and simplified ECL (PFRS 9)',
        formulas: [
          'Required ending allowance = Sum of (Aging bucket balance × Lifetime expected credit loss rate)',
          'Unadjusted allowance (credit) = Beginning credit allowance + Recoveries − Write-offs',
          'Impairment loss (bad debt expense) = Required ending allowance − Unadjusted credit allowance (or + Unadjusted debit balance)',
          'Net accounts receivable (amortized cost) = Gross accounts receivable − Required ending allowance',
        ],
        steps: [
          'Under PFRS 9\'s simplified approach for trade receivables without a significant financing component, multiply each aging bracket by its lifetime expected credit loss (ECL) rate and sum them.',
          'Update the allowance account before adjustment: beginning credit balance plus recoveries minus write-offs.',
          'Compute bad debt expense as the amount needed to bring the unadjusted allowance to the required ending credit balance.',
        ],
        trap: 'Subtracting an unadjusted debit balance in the allowance account from the required ending credit balance understates bad debt expense by twice the debit amount.',
        example:
          'Beginning credit allowance ₱20,000, write-offs ₱35,000, and recoveries ₱8,000 leave a ₱7,000 debit balance. If the aging provision matrix requires a ₱60,000 ending credit allowance on ₱1,000,000 gross receivables, bad debt expense = ₱60,000 + ₱7,000 = ₱67,000 and net receivables = ₱940,000.',
      },
      {
        id: 'far-notes-receivable-amortized-cost',
        name: 'Amortized cost of notes receivable (PFRS 9)',
        formulas: [
          'Initial carrying amount = (Principal × PV of 1 at market rate) + (Periodic nominal interest × PV of annuity at market rate)',
          'Interest income = Beginning carrying amount × Effective interest rate (EIR)',
          'Ending carrying amount = Beginning carrying amount + Interest income − Cash collected',
        ],
        steps: [
          'Discount all contractual principal and interest cash flows using the prevailing market rate for similar notes on the issue date.',
          'Multiply the beginning carrying amount by the effective interest rate each period to compute interest income.',
          'Add interest income and subtract cash collected (interest and principal) to roll forward the ending amortized cost.',
        ],
        trap: 'Recording a long-term non-interest-bearing note at its face value instead of present value overstates both initial sales revenue and the note receivable.',
        example:
          'A ₱3,000,000 non-interest-bearing note payable in three annual installments of ₱1,000,000 at a 10% market rate (present value of ordinary annuity of 1 for 3 periods = 2.486852) has initial carrying amount ₱2,486,852. Year 1 interest income = ₱2,486,852 × 10% = ₱248,685; Year 1 ending carrying amount = ₱2,486,852 + ₱248,685 − ₱1,000,000 = ₱1,735,537.',
      },
      {
        id: 'far-receivable-factoring-assignment',
        name: 'Factoring and assignment of accounts receivable (PFRS 9)',
        formulas: [
          'Net cash from factoring = Factored receivables − Factoring fee − Factor\'s holdback − Interest charge (if any)',
          'Gain or (loss) on factoring without recourse = (Net cash received + Factor\'s holdback) − Carrying amount of factored receivables',
          'Equity in assigned accounts receivable = Remaining assigned receivables − Remaining bank loan payable',
        ],
        steps: [
          'For factoring without recourse (outright sale), derecognize the receivables, record the factor\'s holdback as a current asset (Receivable from Factor), and recognize the fee and any carrying-amount gap as a loss.',
          'For factoring with recourse where risks and rewards remain with the seller, keep the receivables recognized and record a secured borrowing liability.',
          'For assignment, deduct customer collections, sales returns, and sales discounts from assigned receivables, then subtract remaining loan principal to find equity in assigned accounts.',
        ],
        trap: 'Expensing the factor\'s holdback as part of the loss on factoring is wrong because the holdback is a refundable receivable covering sales returns and discounts.',
        example:
          'Factored ₱1,000,000 of receivables without recourse (no allowance) with a 4% fee (₱40,000) and a 6% holdback (₱60,000). Cash received = ₱1,000,000 − ₱40,000 − ₱60,000 = ₱900,000, receivable from factor = ₱60,000, and loss on factoring = ₱40,000.',
      },
      {
        id: 'far-note-receivable-discounting',
        name: 'Discounting of notes receivable',
        formulas: [
          'Maturity value = Principal + (Principal × Nominal rate × Full term)',
          'Bank discount = Maturity value × Bank discount rate × Remaining discount period',
          'Net cash proceeds = Maturity value − Bank discount',
          'Carrying amount on discounting date = Principal + Accrued interest up to discounting date',
          'Gain or (loss) on discounting without recourse = Net cash proceeds − Carrying amount on discounting date',
        ],
        steps: [
          'Calculate maturity value using the note\'s nominal interest rate over its full term.',
          'Compute the bank discount on the maturity value (never just principal) for the remaining time to maturity, then subtract it from maturity value to get net proceeds.',
          'Compute the carrying amount (principal plus accrued interest earned to date) and compare proceeds with carrying amount to get gain or loss (or record a liability if discounted with recourse).',
        ],
        trap: 'Computing the bank discount on the face principal instead of maturity value, or using the elapsed months instead of the remaining months, produces the wrong cash proceeds.',
        example:
          'A ₱1,200,000, 10%, 6-month note is discounted without recourse after 2 months (4 months left) at 12%. Maturity value = ₱1,200,000 + ₱60,000 = ₱1,260,000; discount = ₱1,260,000 × 12% × (4 ÷ 12) = ₱50,400; proceeds = ₱1,209,600; carrying amount = ₱1,200,000 + ₱20,000 = ₱1,220,000; loss = ₱1,209,600 − ₱1,220,000 = −₱10,400.',
      },
      {
        id: 'far-ecl-and-loan-impairment',
        name: 'Expected credit loss (3-stage model) and loan impairment (PFRS 9)',
        formulas: [
          'Stage 1 allowance (12-month expected credit loss, ECL) = Exposure at default × 12-month probability of default × Loss given default',
          'Stage 2 allowance (lifetime ECL) = Exposure at default × Lifetime probability of default × Loss given default',
          'Stage 3 loan impairment loss = Gross carrying amount (principal + accrued interest) − Present value of expected cash flows discounted at the original effective interest rate (EIR)',
          'Stage 3 subsequent interest income = (Gross carrying amount − Loss allowance) × Original EIR',
        ],
        steps: [
          'Identify the impairment stage: Stage 1 (no significant credit-risk increase) uses 12-month ECL; Stage 2 (significant increase) and Stage 3 (credit-impaired) use lifetime ECL.',
          'For a Stage 3 impaired loan, sum principal and unpaid accrued interest to get the gross carrying amount.',
          'Discount revised expected cash flows at the original effective interest rate (not the current market rate) and recognize the shortfall as impairment loss.',
          'Compute future interest income on gross carrying amount in Stages 1 and 2, but on net amortized cost in Stage 3.',
        ],
        trap: 'Discounting revised cash flows of an impaired loan at the current prevailing market rate instead of the loan\'s original effective interest rate violates PFRS 9.',
        example:
          'A ₱5,000,000 loan at 10% original EIR has ₱500,000 accrued interest (gross carrying amount ₱5,500,000) and becomes Stage 3; the lender expects to collect only ₱4,400,000 one year later. PV at 10% = ₱4,400,000 ÷ 1.10 = ₱4,000,000; impairment loss = ₱5,500,000 − ₱4,000,000 = ₱1,500,000; next year\'s interest income = ₱4,000,000 × 10% = ₱400,000.',
      },
      {
        id: 'far-debt-equity-investments',
        name: 'Investments in debt and equity: FVPL, FVOCI, and amortized cost (PFRS 9)',
        formulas: [
          'Initial carrying amount (fair value through profit or loss, FVPL) = Fair value (transaction costs expensed immediately)',
          'Initial carrying amount (fair value through OCI, FVOCI, or amortized cost) = Fair value + Directly attributable transaction costs (excluding accrued interest)',
          'Effective interest table (debt): Interest income = Beginning amortized cost × Effective interest rate (EIR); Amortization = Interest income − Nominal cash interest',
          'Ending amortized cost = Beginning amortized cost + Discount amortization (or − Premium amortization)',
          'Unrealized gain or (loss) in OCI (FVOCI debt) = Ending fair value − Ending amortized cost',
        ],
        steps: [
          'Classify the asset: equity is FVPL unless irrevocably elected as FVOCI; debt passing the solely-payments-of-principal-and-interest test is amortized cost (hold to collect), FVOCI (hold to collect and sell), or FVPL.',
          'Capitalize transaction costs for FVOCI and amortized cost, expense them for FVPL, and separate accrued interest on bond purchases as Interest Receivable.',
          'For debt at amortized cost or FVOCI, run the effective interest table first, then for FVOCI debt adjust ending amortized cost to year-end fair value through OCI.',
        ],
        trap: 'Recycling cumulative fair value gains from OCI to profit or loss when selling FVOCI equity shares is prohibited under PFRS 9 (only FVOCI debt recycles to profit or loss).',
        example:
          'Bought ₱1,000,000, 8% FVOCI debt bonds on January 1 for ₱950,000 (including transaction costs) to yield 10%. Interest income = ₱950,000 × 10% = ₱95,000; cash interest = ₱80,000; discount amortization = ₱15,000; ending amortized cost = ₱965,000. At year-end fair value ₱990,000, unrealized OCI gain = ₱990,000 − ₱965,000 = ₱25,000.',
      },
      {
        id: 'far-equity-method-associates',
        name: 'Investments in associates: equity method and impairment (PAS 28)',
        formulas: [
          'Adjusted share in profit = [Ownership % × (Associate profit − Cumulative preference dividends)] − Excess fair value depreciation or amortization ± Unrealized intercompany profit adjustments',
          'Ending investment carrying amount = Beginning carrying amount + Adjusted share in profit + Share in associate OCI − Cash dividends received − Impairment loss',
          'Impairment loss = Investment carrying amount (including implied goodwill) − Recoverable amount',
        ],
        steps: [
          'Record the investment at cost (including transaction costs) and allocate any excess over carrying amount of identifiable net assets to depreciable asset fair value differences, with the residual as implied goodwill.',
          'Deduct current-year cumulative preference dividends held by other parties (whether declared or not) before taking the investor\'s share of profit, then deduct amortization of depreciable fair value differences and unrealized intercompany profits.',
          'Deduct cash dividends received from carrying amount, cap losses at total net investment (equity carrying amount plus long-term loans forming part of net investment), and test the entire investment as one asset for impairment under PAS 36.',
        ],
        trap: 'Recording cash dividends from an associate as dividend income instead of a reduction of the investment carrying amount double-counts the associate\'s earnings.',
        example:
          'Paid ₱3,000,000 for 30% of an associate whose net assets had carrying amount ₱8,000,000 and fair value ₱9,000,000 (₱1,000,000 excess on 5-year equipment); associate earned ₱1,200,000 and paid ₱400,000 dividends. Adjusted profit share = (30% × ₱1,200,000) − (30% × ₱1,000,000 ÷ 5) = ₱360,000 − ₱60,000 = ₱300,000; ending investment = ₱3,000,000 + ₱300,000 − (30% × ₱400,000) = ₱3,180,000.',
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
          'Adjusted ending inventory = Physical count + Purchases in transit FOB shipping point + Sales in transit FOB destination + Goods out on consignment (cost + freight to consignee) − Goods held on consignment − Goods sold FOB shipping point still in warehouse',
        ],
        steps: [
          'Begin with the year-end physical warehouse count.',
          'Add incoming purchases shipped free on board (FOB) shipping point and outgoing sales shipped FOB destination because legal title belongs to the entity.',
          'Add goods out with consignees at cost plus freight to the consignee (exclude commissions and delivery to end customers), and subtract goods held on consignment for others.',
        ],
        trap: 'Using freight terms (freight prepaid vs. freight collect) instead of the FOB point (shipping point vs. destination) to decide who owns goods in transit leads to cutoff errors.',
        example:
          'Physical count is ₱1,000,000, which includes ₱120,000 held on consignment for a supplier; excluded are ₱80,000 of purchases in transit FOB shipping point and ₱150,000 of own goods out on consignment plus ₱10,000 freight to the consignee. Adjusted ending inventory = ₱1,000,000 − ₱120,000 + ₱80,000 + ₱150,000 + ₱10,000 = ₱1,120,000.',
      },
      {
        id: 'far-inventory-cost-manufacturing-cogs',
        name: 'Inventory cost and manufacturing cost of goods sold (PAS 2)',
        formulas: [
          'Net purchases = Gross purchases − Trade discounts − Purchase returns and allowances − Purchase discounts + Freight-in + Non-refundable taxes',
          'Fixed overhead rate per unit = Total fixed production overhead ÷ Normal capacity (use actual units only when actual exceeds normal)',
          'Cost of goods manufactured = Raw materials used + Direct labor + Applied factory overhead + Beginning work in process − Ending work in process',
          'Cost of goods sold = Beginning finished goods + Cost of goods manufactured − Ending finished goods',
        ],
        trap: 'Dividing fixed factory overhead by abnormally low actual output instead of normal capacity improperly capitalizes idle-plant cost into ending inventory.',
        example:
          'Normal capacity is 100,000 units, actual output is 80,000 units, and fixed production overhead is ₱1,000,000 (rate = ₱1,000,000 ÷ 100,000 = ₱10 per unit). Fixed overhead capitalized into inventory = 80,000 × ₱10 = ₱800,000; the ₱200,000 unallocated fixed overhead is expensed immediately.',
      },
      {
        id: 'far-fifo-weighted-average',
        name: 'Inventory cost formulas: FIFO and weighted average (PAS 2)',
        formulas: [
          'Periodic weighted-average unit cost = Total cost of goods available for sale ÷ Total units available for sale',
          'Perpetual moving-average unit cost = (Prior inventory cost + New purchase cost) ÷ (Prior units + New purchase units)',
          'FIFO ending inventory = Units remaining × Latest unit purchase costs',
          'Cost of goods sold = Cost of goods available for sale − Ending inventory',
        ],
        steps: [
          'Apply only PAS 2 permitted formulas: specific identification, first-in, first-out (FIFO), or weighted average (last-in, first-out is prohibited).',
          'Under FIFO (identical under periodic and perpetual), cost ending inventory from the newest layers and cost of goods sold from the oldest layers.',
          'Under periodic weighted average, compute one average rate for the whole period; under perpetual moving average, recompute the unit cost only after each new purchase (never after a sale).',
        ],
        trap: 'Recomputing the moving-average unit cost after a sale instead of only after a purchase distorts unit cost because sales remove units at the existing average without changing it.',
        example:
          'Beginning stock is 100 units at ₱50 (₱5,000), purchases are 300 units at ₱70 (₱21,000), and 250 units are sold (150 units left). Under FIFO, ending inventory = 150 × ₱70 = ₱10,500 and COGS = ₱26,000 − ₱10,500 = ₱15,500. Under periodic weighted average, unit cost = ₱26,000 ÷ 400 = ₱65, ending inventory = 150 × ₱65 = ₱9,750, and COGS = ₱16,250.',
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
          'Compute NRV for each item individually (use the contract price for units committed under a firm sales contract).',
          'Write down any item whose NRV is below cost; do not write down raw materials if the finished product will sell at or above cost.',
          'When NRV rises in a later period, reverse the write-down as a reduction of cost of goods sold, capped at the original cost.',
        ],
        trap: 'Applying lower of cost and net realizable value to total inventory in aggregate lets gains on profitable lines hide required write-downs on impaired items.',
        example:
          'Item A has cost ₱200,000 and NRV ₱180,000; Item B has cost ₱300,000 and NRV ₱350,000. Item-by-item valuation = ₱180,000 + ₱300,000 = ₱480,000 (write-down ₱20,000). If Item A\'s NRV rises to ₱215,000 next year, reverse only ₱20,000 back to original cost ₱200,000.',
      },
      {
        id: 'far-gross-profit-method',
        name: 'Gross profit method for inventory estimation',
        formulas: [
          'Cost of goods available for sale (COGAS) = Beginning inventory + Net purchases + Freight-in',
          'Estimated COGS (gross profit on sales) = Net sales × (1 − Gross profit rate on sales)',
          'Estimated COGS (gross profit on cost) = Net sales ÷ (1 + Gross profit rate on cost)',
          'Estimated ending inventory = COGAS − Estimated COGS',
          'Inventory fire or theft loss = Estimated ending inventory − Undamaged salvaged goods (at cost) − Salvage value of damaged goods',
        ],
        steps: [
          'Compute net sales as gross sales minus sales returns and allowances (do not deduct cash sales discounts because they do not reduce physical units sold).',
          'Convert net sales to estimated COGS using the right gross profit base (sales vs. cost).',
          'Subtract estimated COGS from COGAS to find estimated ending inventory, then deduct undamaged goods at cost and net realizable value of damaged salvage to get the loss.',
        ],
        trap: 'Deducting cash sales discounts from net sales or treating a 25% markup on cost as a 25% margin on sales misstates estimated cost of goods sold.',
        example:
          'COGAS is ₱1,800,000, gross sales are ₱2,050,000, sales returns are ₱50,000 (net sales ₱2,000,000), gross profit is 25% on cost, and undamaged goods costing ₱80,000 were salvaged. Estimated COGS = ₱2,000,000 ÷ 1.25 = ₱1,600,000; estimated ending inventory = ₱1,800,000 − ₱1,600,000 = ₱200,000; fire loss = ₱200,000 − ₱80,000 = ₱120,000.',
      },
      {
        id: 'far-retail-inventory-method',
        name: 'Retail inventory method (conventional, average, and FIFO)',
        formulas: [
          'Conventional (conservative) cost ratio = Cost of goods available for sale (COGAS) at cost ÷ COGAS at retail before net markdowns',
          'Average cost ratio = COGAS at cost ÷ COGAS at retail after net markdowns',
          'FIFO cost ratio = Net purchases at cost ÷ (Net purchases at retail + Net markups − Net markdowns)',
          'Ending inventory at retail = COGAS at retail after net markdowns − Net sales − Employee discounts − Normal shrinkage',
          'Ending inventory at cost = Ending inventory at retail × Cost ratio',
        ],
        steps: [
          'Build cost and retail columns: add freight-in to cost only, deduct purchase returns from both columns, and deduct abnormal spoilage from both columns before the cost ratio.',
          'Compute the cost ratio: conventional excludes net markdowns from the denominator (approximating lower of cost and net realizable value), average includes both markups and markdowns, and FIFO excludes beginning inventory from both numerator and denominator.',
          'Deduct net sales (ignoring cash sales discounts), employee discounts, and normal shrinkage from retail goods available after net markdowns, then multiply by the cost ratio.',
        ],
        trap: 'Deducting cash sales discounts from retail or forgetting to deduct employee discounts and normal shrinkage overstates ending inventory at retail.',
        example:
          'COGAS at cost is ₱1,170,000, retail before net markdowns is ₱1,800,000, net markdowns are ₱80,000 (retail after markdowns ₱1,720,000), net sales are ₱1,400,000, employee discounts are ₱20,000, and normal shrinkage is ₱30,000. Conventional cost ratio = ₱1,170,000 ÷ ₱1,800,000 = 65%; ending retail = ₱1,720,000 − ₱1,400,000 − ₱20,000 − ₱30,000 = ₱270,000; ending cost = ₱270,000 × 65% = ₱175,500.',
      },
      {
        id: 'far-purchase-commitments',
        name: 'Non-cancellable purchase commitments (PAS 37)',
        formulas: [
          'Onerous commitment loss = Contracted units × (Contract price − Year-end market price)',
          'Recovery gain on delivery = Contracted units × (Delivery market price − Prior year-end market price), capped at prior loss recognized',
          'Inventory recorded on delivery = Contract payment − Remaining purchase commitment liability',
        ],
        steps: [
          'At year-end, recognize a loss and a provision if a non-cancellable purchase commitment is onerous (unavoidable costs exceed expected economic benefits).',
          'At delivery next year, if market price recovered, recognize a recovery gain limited to the loss previously recognized.',
          'Record delivered inventory at the lower of original contract price and delivery-date market price, clear the liability, and credit cash or payables for the full contract price.',
        ],
        trap: 'Recognizing a gain on delivery that exceeds the previously recorded purchase commitment loss violates the PAS 37 reversal ceiling.',
        example:
          'Committed to buy 10,000 sacks at ₱100 (₱1,000,000); year-end market price drops to ₱88, creating an onerous loss and provision of 10,000 × (₱100 − ₱88) = ₱120,000. On delivery, market price recovers to ₱92: record recovery gain of 10,000 × (₱92 − ₱88) = ₱40,000, inventory at ₱920,000, clear the ₱120,000 liability, and pay ₱1,000,000.',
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
          'Initial PPE cost = Invoice price − Trade and cash discounts + Non-refundable taxes and import duties + Directly attributable site, delivery, installation, and testing costs + Present value of decommissioning obligation',
          'Basket purchase allocation = Lump-sum price × (Asset fair value ÷ Total fair value of all assets acquired)',
        ],
        steps: [
          'Deduct trade discounts and available cash discounts (whether taken or not) from invoice price, and exclude recoverable value-added tax (VAT).',
          'Add directly attributable costs to bring the asset to location and condition for intended use, plus the present value of any legal dismantling obligation.',
          'Under amended PAS 16, recognize proceeds from selling samples made while testing and their PAS 2 production cost in profit or loss (never deduct them from PPE cost), and exclude training, start-up losses, and abnormal waste.',
        ],
        trap: 'Deducting proceeds from selling test-run samples from PPE cost follows the superseded pre-2022 rule; amended PAS 16 requires putting both proceeds and production cost in profit or loss.',
        example:
          'Machine invoice ₱2,000,000 less 10% trade discount (₱1,800,000), plus non-refundable import duty ₱100,000, installation ₱80,000, and testing ₱20,000 (exclude recoverable VAT ₱216,000, staff training ₱50,000, and ₱30,000 sample sales proceeds). Initial PPE cost = ₱1,800,000 + ₱100,000 + ₱80,000 + ₱20,000 = ₱2,000,000.',
      },
      {
        id: 'far-ppe-exchange',
        name: 'Exchange of property, plant, and equipment (PAS 16)',
        formulas: [
          'With commercial substance: Cost of asset received = Fair value of asset given up + Cash paid (or − Cash received)',
          'With commercial substance: Gain or (loss) = Fair value of asset given up − Carrying amount of asset given up',
          'Without commercial substance: Cost of asset received = Carrying amount of asset given up + Cash paid (or − Cash received)',
        ],
        steps: [
          'Assess whether the exchange has commercial substance (future cash flows\' risk, timing, or amount changes significantly) and reliable fair value.',
          'If commercial substance exists, measure the new asset at fair value of the asset given up adjusted for cash (use fair value of the asset received only if more clearly evident), and recognize gain or loss in profit or loss.',
          'If commercial substance is lacking or fair value is unreliable, measure the new asset at carrying amount of the asset given up adjusted for cash, with ₱0 gain or loss.',
        ],
        trap: 'Using the fair value of the new asset received when the fair value of the asset given up is clearly evident reverses the PAS 16 measurement hierarchy.',
        example:
          'Exchanged an old machine (carrying amount ₱600,000, fair value ₱520,000) plus ₱300,000 cash for a new machine with commercial substance. Cost of new machine = ₱520,000 + ₱300,000 = ₱820,000 and loss on exchange = ₱520,000 − ₱600,000 = −₱80,000 (without commercial substance, cost = ₱900,000 and loss = ₱0).',
      },
      {
        id: 'far-ppe-depreciation-methods',
        name: 'Depreciation methods and estimate changes (PAS 16)',
        formulas: [
          'Straight-line = (Cost − Residual value) ÷ Useful life',
          'Units of production = [(Cost − Residual value) ÷ Total estimated output] × Actual output',
          'Sum-of-the-years\'-digits (SYD) = (Cost − Residual value) × [Remaining life at start of year ÷ (n × (n + 1) ÷ 2)]',
          'Double-declining balance (DDB) = Beginning carrying amount × (2 ÷ Useful life)',
          'Composite rate = Total annual straight-line depreciation ÷ Total cost; Composite life = Total depreciable cost ÷ Total annual depreciation',
          'Prospective revised depreciation = (Carrying amount at change date − Revised residual value) ÷ Remaining useful life',
        ],
        trap: 'Subtracting residual value before applying the double-declining balance rate in Year 1 understates early depreciation; DDB ignores residual value until carrying amount reaches it.',
        example:
          'Equipment costs ₱1,000,000 with ₱100,000 residual value and a 4-year life (depreciable cost ₱900,000; SYD denominator = 4 × 5 ÷ 2 = 10). Year 1 depreciation: Straight-line = ₱900,000 ÷ 4 = ₱225,000; SYD = ₱900,000 × (4 ÷ 10) = ₱360,000; DDB = ₱1,000,000 × (2 ÷ 4) = ₱500,000.',
      },
      {
        id: 'far-ppe-revaluation',
        name: 'Revaluation model and piecemeal realization (PAS 16)',
        formulas: [
          'Revaluation surplus = Fair value − Carrying amount at revaluation date',
          'Proportional restatement factor = Fair value ÷ Carrying amount (applied to both gross cost and accumulated depreciation)',
          'Annual piecemeal transfer to retained earnings = Revaluation surplus ÷ Remaining useful life',
          'Revaluation decrease = Debit existing revaluation surplus in OCI first, then expense any excess in profit or loss',
        ],
        steps: [
          'Update depreciation up to the revaluation date to get the current carrying amount.',
          'Credit an upward revaluation to Revaluation Surplus in OCI (except to the extent it reverses a prior P&L revaluation decrease); charge a decrease to that asset\'s existing surplus first and put any excess in P&L.',
          'Restate cost and accumulated depreciation using either the proportional method or the elimination method.',
          'Depreciate the revalued carrying amount over the remaining useful life, and optionally transfer excess depreciation from Revaluation Surplus directly to Retained Earnings (never through P&L).',
        ],
        trap: 'Passing the annual piecemeal transfer of revaluation surplus through profit or loss instead of transferring it directly to retained earnings violates PAS 16.',
        example:
          'A ₱10,000,000 building (20-year life, no residual value) has carrying amount ₱8,000,000 after 4 years (16 years left) and is revalued to ₱11,200,000. Revaluation surplus = ₱11,200,000 − ₱8,000,000 = ₱3,200,000; new annual depreciation = ₱11,200,000 ÷ 16 = ₱700,000; annual piecemeal transfer = ₱3,200,000 ÷ 16 = ₱200,000.',
      },
      {
        id: 'far-government-grants',
        name: 'Government grants (PAS 20)',
        formulas: [
          'Deferred income approach: Annual grant income = Grant amount ÷ Asset useful life; Annual depreciation = Full asset cost ÷ Useful life',
          'Cost deduction approach: Net asset cost = Asset cost − Grant amount; Annual depreciation = Net asset cost ÷ Useful life',
          'Grant repayment (cost deduction) = Add repayment to carrying amount and immediately expense cumulative missed depreciation',
        ],
        trap: 'Recognizing an asset-related government grant in full as income upon receipt under PAS 20 is wrong because it must be matched systematically with the asset\'s depreciation.',
        example:
          'Machinery costs ₱5,000,000 (5-year life, no residual value) with a ₱1,000,000 government grant. Deferred income approach records ₱1,000,000 depreciation and ₱200,000 grant income (net P&L expense ₱800,000); cost deduction approach records carrying amount ₱4,000,000 and ₱800,000 depreciation (same net expense).',
      },
      {
        id: 'far-borrowing-costs-capitalization',
        name: 'Capitalization of borrowing costs (PAS 23)',
        formulas: [
          'Specific borrowing cost capitalized = Actual interest on specific loan − Temporary investment income on unused specific funds',
          'General capitalization rate = Total annual interest on general borrowings ÷ Total general borrowings principal',
          'Weighted-average accumulated expenditures (WAAE) = Sum of (Expenditure × Months outstanding in capitalization period ÷ 12)',
          'General borrowing cost capitalized = Lower of [(WAAE − Specific loan used) × General capitalization rate] and Actual general borrowing costs incurred',
        ],
        steps: [
          'Compute specific capitalizable interest as actual interest during active construction minus temporary investment income earned on idle specific loan proceeds.',
          'Compute the weighted-average capitalization rate across all general borrowings (excluding specific borrowings).',
          'Compute WAAE funded by general borrowings, multiply by the capitalization rate, and cap at actual general interest incurred.',
          'Add specific and general capitalized borrowing costs; suspend capitalization during extended construction halts and stop once substantially complete.',
        ],
        trap: 'Using a simple average of general borrowing interest rates instead of a weighted average, or forgetting to deduct temporary investment income on specific borrowings, misstates capitalized interest.',
        example:
          'Spent ₱4,000,000 on Jan 1 (funded by a ₱4,000,000, 10% specific loan, fully used) and ₱6,000,000 on July 1. General loans all year: ₱12,000,000 at 12% (₱1,440,000) and ₱8,000,000 at 9% (₱720,000). General rate = ₱2,160,000 ÷ ₱20,000,000 = 10.8%; general WAAE = ₱6,000,000 × (6 ÷ 12) = ₱3,000,000. Total capitalized = (₱4,000,000 × 10%) + (₱3,000,000 × 10.8%) = ₱400,000 + ₱324,000 = ₱724,000.',
      },
      {
        id: 'far-investment-property-transfers',
        name: 'Investment property measurement and transfers (PAS 40)',
        formulas: [
          'Fair value model P&L gain or (loss) = Ending fair value − Beginning carrying amount (initial cost includes transaction costs; depreciation = ₱0)',
          'Transfer PPE (cost) to investment property (fair value): Fair value > Carrying amount goes to OCI revaluation surplus; Fair value < Carrying amount goes to P&L loss',
          'Transfer Inventory to investment property (fair value): Fair value − Carrying amount goes to profit or loss',
          'Transfer investment property (fair value) to PPE or Inventory: Deemed cost = Fair value at date of change in use',
        ],
        steps: [
          'Include purchase transaction costs (transfer taxes and legal fees) in initial cost under both the cost model and fair value model.',
          'Under the fair value model, stop recording depreciation and recognize year-end fair value changes in profit or loss.',
          'When transferring owner-occupied PPE to fair-value investment property, treat any excess of fair value over carrying amount as a PAS 16 revaluation in OCI; when transferring inventory, recognize the difference in P&L.',
        ],
        trap: 'Crediting the fair value gain on transferring an owner-occupied building to fair-value investment property into profit or loss violates PAS 40, which requires OCI revaluation treatment.',
        example:
          'An owner-occupied building (cost model, carrying amount ₱8,000,000) becomes fair-value investment property on July 1 at fair value ₱9,500,000, rising to ₱9,800,000 at December 31. The ₱1,500,000 transfer increase goes to OCI revaluation surplus, and only the subsequent ₱300,000 gain goes to profit or loss.',
      },
      {
        id: 'far-biological-assets',
        name: 'Biological assets, price vs. physical change, and bearer plants (PAS 41)',
        formulas: [
          'Biological asset carrying amount = Fair value − Costs to sell (fair value less costs to sell, FVLCTS)',
          'Total fair value gain or (loss) = Ending FVLCTS − Beginning FVLCTS − Purchases + Sales',
          'Price change = Quantity × (End-of-period FVLCTS of beginning age − Beginning FVLCTS of beginning age)',
          'Physical change = Quantity × (End-of-period FVLCTS of ending age − End-of-period FVLCTS of beginning age) + FVLCTS of newborns at birth',
        ],
        steps: [
          'Classify bearer plants (like mango or rubber trees) as PPE under PAS 16; measure consumable biological assets, livestock, and produce on bearer plants at FVLCTS under PAS 41.',
          'Measure agricultural produce at harvest at FVLCTS, which becomes its initial PAS 2 inventory cost.',
          'To split total FVLCTS change into price and physical components, compute price change using beginning age first, then compute physical change using end-of-period prices.',
        ],
        trap: 'Deducting transport costs to market as costs to sell double-counts them because transport costs are already deducted in determining fair value.',
        example:
          'Ten 2-year-old cattle have FVLCTS of ₱10,000 each on Jan 1 (₱100,000). On Dec 31, FVLCTS is ₱10,500 for a 2-year-old and ₱12,000 for a 3-year-old (ending herd ₱120,000). Price change = 10 × (₱10,500 − ₱10,000) = ₱5,000; physical change = 10 × (₱12,000 − ₱10,500) = ₱15,000; total P&L gain = ₱20,000.',
      },
      {
        id: 'far-wasting-assets-depletion',
        name: 'Wasting assets, depletion, and maximum liquidating dividend',
        formulas: [
          'Depletable cost = Acquisition cost + Exploration and development costs + PV of restoration cost − Residual value of land',
          'Depletion rate per unit = Remaining depletable cost ÷ Revised remaining recoverable units',
          'Period depletion = Depletion rate per unit × Units extracted',
          'Maximum legal dividend (wasting asset doctrine) = Unappropriated retained earnings + Accumulated depletion − Prior capital liquidated − Unrealized depletion in ending inventory',
        ],
        steps: [
          'Sum acquisition, exploration, intangible development, and PV of restoration costs, then subtract land residual value to get depletable cost.',
          'Divide remaining depletable cost by revised recoverable units at the start of the year and multiply by units extracted (include depletion in inventory cost until units are sold).',
          'For maximum dividends under the Philippine wasting asset doctrine, add accumulated depletion to unappropriated retained earnings, then deduct prior capital liquidated and unrealized depletion in ending inventory.',
        ],
        trap: 'Expensing total depletion directly to cost of sales when extracted ore remains unsold, or forgetting to deduct unrealized depletion in ending inventory from the maximum dividend, distorts both profit and legal dividends.',
        example:
          'Mine cost ₱10,000,000, land residual value ₱1,000,000, estimated 900,000 tons (rate = ₱9,000,000 ÷ 900,000 = ₱10 per ton); extracted 200,000 tons (depletion ₱2,000,000) and sold 150,000 tons (50,000 tons unsold = ₱500,000 unrealized depletion). With unappropriated retained earnings ₱1,200,000 and prior capital liquidated ₱300,000, maximum dividend = ₱1,200,000 + ₱2,000,000 − ₱300,000 − ₱500,000 = ₱2,400,000.',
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
          'Research and development (R&D) expense = All research costs + Pre-feasibility development costs + Staff training and general overhead + Depreciation of alternative-use R&D equipment',
          'Capitalized development asset = Directly attributable development costs incurred after all 6 PAS 38 criteria are met',
        ],
        steps: [
          'Expense all research phase costs and all internally generated goodwill, brands, mastheads, publishing titles, and customer lists.',
          'Capitalize development costs only starting from the date all six feasibility, intent, resource, and measurement criteria are met (never retroactively capitalize earlier expenses).',
          'Expense R&D equipment immediately only if it has no alternative future use; otherwise capitalize it as PPE and charge its periodic depreciation to R&D expense.',
        ],
        trap: 'Retroactively capitalizing development costs that were expensed in an earlier period once technical feasibility is achieved is strictly prohibited under PAS 38.',
        example:
          'In 2026, a tech firm spent ₱300,000 on research, ₱200,000 on development before technical feasibility, ₱450,000 on development after all six criteria were met, and ₱50,000 on staff training. Total 2026 expense = ₱300,000 + ₱200,000 + ₱50,000 = ₱550,000; capitalized development intangible = ₱450,000.',
      },
      {
        id: 'far-intangible-acquisition-amortization',
        name: 'Intangible asset acquisition and amortization (PAS 38)',
        formulas: [
          'Initial cost = Cash purchase price (or PV of deferred payments) + Non-refundable taxes + Directly attributable legal and registration fees',
          'Annual amortization (finite life) = (Cost − Residual value) ÷ Shorter of useful life and legal life',
          'Prospective revised amortization = Remaining carrying amount ÷ Revised remaining useful life',
        ],
        trap: 'Amortizing an indefinite-life intangible (such as a perpetually renewable trademark) or capitalizing legal fees spent to defend a patent in court violates PAS 38.',
        example:
          'Bought a patent for ₱1,800,000 plus ₱200,000 registration fees (cost ₱2,000,000, zero residual value, 10-year useful life, 15-year legal life), giving annual amortization ₱2,000,000 ÷ 10 = ₱200,000. After 3 years (carrying amount ₱1,400,000), if remaining useful life drops to 4 years, revised annual amortization = ₱1,400,000 ÷ 4 = ₱350,000.',
      },
      {
        id: 'far-recoverable-amount-impairment',
        name: 'Recoverable amount and individual asset impairment (PAS 36)',
        formulas: [
          'Recoverable amount = Higher of Fair value less costs of disposal (FVLCD) and Value in use (VIU)',
          'Value in use (VIU) = Present value of estimated future pre-tax operating cash inflows discounted at a pre-tax rate',
          'Impairment loss = Carrying amount − Recoverable amount (recognized only if Carrying amount > Recoverable amount)',
        ],
        steps: [
          'Compute FVLCD (fair value minus direct disposal costs) and VIU (present value of future pre-tax operating cash flows, excluding financing, income taxes, uncommitted restructurings, and future enhancements).',
          'Select the higher of FVLCD and VIU as the recoverable amount.',
          'If carrying amount exceeds recoverable amount, write down the asset to recoverable amount (to P&L under cost model, or to existing revaluation surplus in OCI first under revaluation model) and depreciate prospectively.',
        ],
        trap: 'Choosing the lower of FVLCD and value in use instead of the higher overstates the impairment loss because a rational entity will either use or sell the asset for whichever yields more.',
        example:
          'A machine has carrying amount ₱5,000,000, fair value ₱4,300,000 with ₱100,000 disposal costs (FVLCD ₱4,200,000), and VIU ₱4,500,000. Recoverable amount = higher of ₱4,200,000 and ₱4,500,000 = ₱4,500,000; impairment loss = ₱5,000,000 − ₱4,500,000 = ₱500,000.',
      },
      {
        id: 'far-cgu-impairment-allocation',
        name: 'Cash-generating unit (CGU) impairment loss allocation (PAS 36)',
        formulas: [
          'CGU impairment loss = Total CGU carrying amount (including goodwill) − CGU recoverable amount',
          'Individual asset floor = Highest of Fair value less costs of disposal (FVLCD), Value in use (VIU), and ₱0',
          'Pro rata allocation = Remaining loss × (Asset carrying amount ÷ Total carrying amount of remaining non-goodwill assets)',
        ],
        steps: [
          'Subtract the CGU\'s recoverable amount from its total carrying amount (including allocated goodwill) to get the total impairment loss.',
          'Write down goodwill to zero first.',
          'Allocate the remaining loss pro rata across the other assets in the CGU based on carrying amounts.',
          'Check every asset against its floor (highest of FVLCD, VIU, or zero) and reallocate any excess pro rata to the remaining assets.',
        ],
        trap: 'Allocating CGU impairment pro rata across goodwill and PPE at the same time, or writing an asset below its known FVLCD, violates PAS 36.',
        example:
          'A CGU holds goodwill ₱500,000, building ₱4,000,000, equipment ₱2,000,000 (FVLCD ₱1,800,000), and patent ₱1,000,000 (total ₱7,500,000) with recoverable amount ₱5,900,000 (loss ₱1,600,000). Goodwill takes ₱500,000, leaving ₱1,100,000 split 4:2:1 (building ₱628,571, equipment ₱314,286, patent ₱157,143); equipment stops at ₱200,000 (₱2,000,000 − ₱1,800,000), and its ₱114,286 excess splits 4:1 to building (+₱91,429, total ₱720,000) and patent (+₱22,857, total ₱180,000).',
      },
      {
        id: 'far-impairment-reversal-ceiling',
        name: 'Impairment loss reversal and reversal ceiling (PAS 36)',
        formulas: [
          'Depreciated historical ceiling = Original cost − Cumulative depreciation or amortization had no impairment been recognized',
          'Revised carrying amount = Lower of New recoverable amount and Depreciated historical ceiling',
          'Reversal gain (in P&L) = Revised carrying amount − Current carrying amount before reversal',
        ],
        steps: [
          'Confirm the asset is not goodwill because goodwill impairment can never be reversed under PAS 36.',
          'Compute the carrying amount that would have existed today had no prior impairment occurred (the reversal ceiling).',
          'Set the new carrying amount at the lower of new recoverable amount and the ceiling, recognizing the increase in profit or loss.',
        ],
        trap: 'Writing an impaired asset all the way up to its new recoverable amount when that exceeds its depreciated historical cost overstates the reversal gain.',
        example:
          'Equipment costing ₱1,000,000 (5-year life, no residual value, ₱200,000 per year) was impaired at end of Year 2 from ₱600,000 to ₱450,000 (new depreciation ₱150,000 per year). At end of Year 3 (carrying amount ₱300,000), recoverable amount rises to ₱480,000. Historical ceiling = ₱1,000,000 − (3 × ₱200,000) = ₱400,000; revised carrying amount = lower of ₱480,000 and ₱400,000 = ₱400,000; reversal gain = ₱400,000 − ₱300,000 = ₱100,000.',
      },
      {
        id: 'far-noncurrent-assets-held-for-sale',
        name: 'Non-current assets held for sale (PFRS 5)',
        formulas: [
          'Held-for-sale carrying amount = Lower of Carrying amount at reclassification and Fair value less costs to sell (FVLCTS)',
          'Impairment loss on reclassification = Carrying amount − FVLCTS (when Carrying amount > FVLCTS)',
          'Subsequent reversal gain = Increase in FVLCTS, capped at cumulative impairment losses previously recognized',
        ],
        steps: [
          'Depreciate the asset up to the reclassification date, then stop depreciation immediately.',
          'Remeasure the asset to the lower of carrying amount and FVLCTS, charge any write-down to profit or loss, and present it separately as a current asset.',
          'Recognize any subsequent increase in FVLCTS as a gain up to cumulative prior impairment losses under PFRS 5 and PAS 36.',
        ],
        trap: 'Continuing to record depreciation after classifying an asset as held for sale, or recognizing a gain above cumulative prior impairment losses, violates PFRS 5.',
        example:
          'A machine with carrying amount ₱2,000,000 is reclassified as held for sale on July 1 when FVLCTS is ₱1,750,000, creating a ₱250,000 impairment loss and stopping depreciation. At December 31, if FVLCTS rises to ₱2,100,000, recognize a gain capped at ₱250,000, bringing carrying amount to ₱2,000,000.',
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
          'Initial carrying amount = Bond issue price − Directly attributable bond issue costs',
          'Cash received (between interest dates) = Bond issue price + Accrued interest from last interest date to issue date − Bond issue costs',
        ],
        steps: [
          'Align the interest rate and period count to the payment frequency (for semiannual bonds, divide annual rates by 2 and multiply years by 2).',
          'Add the present value of principal and the present value of nominal interest payments at the market yield to get the issue price.',
          'Subtract bond issue costs from the issue price to get initial carrying amount (which raises the effective interest rate), and record any accrued interest collected separately as Interest Payable.',
        ],
        trap: 'Expensing bond issue costs immediately or deferring them as a separate asset instead of deducting them from the bond carrying amount violates PFRS 9 (except for bonds designated at fair value through profit or loss).',
        example:
          'Issued ₱5,000,000, 5-year, 10% annual bonds to yield 12% (PV of 1 = 0.56743; PV of ordinary annuity = 3.60478) and paid ₱39,540 bond issue costs. Issue price = (₱5,000,000 × 0.56743) + (₱500,000 × 3.60478) = ₱2,837,150 + ₱1,802,390 = ₱4,639,540; initial carrying amount = ₱4,639,540 − ₱39,540 = ₱4,600,000.',
      },
      {
        id: 'far-bonds-effective-interest-amortization',
        name: 'Effective interest amortization table for bonds and notes payable',
        formulas: [
          'Interest expense = Beginning carrying amount × Effective interest rate (EIR)',
          'Nominal interest paid = Face value × Stated nominal rate',
          'Discount amortization = Interest expense − Nominal interest paid; Ending carrying amount = Beginning carrying amount + Discount amortization',
          'Premium amortization = Nominal interest paid − Interest expense; Ending carrying amount = Beginning carrying amount − Premium amortization',
        ],
        steps: [
          'Start each period with the prior ending carrying amount (net of unamortized discount and issue costs, or plus unamortized premium).',
          'Multiply beginning carrying amount by the effective rate per compounding period to compute interest expense.',
          'Take the difference between interest expense and cash interest paid as discount or premium amortization, moving carrying amount steadily toward face value.',
        ],
        trap: 'Multiplying face value instead of beginning carrying amount by the effective interest rate breaks every line of the amortization schedule.',
        example:
          'A ₱1,000,000, 10% annual bond issued at ₱927,880 yields 12%. Year 1 interest expense = ₱927,880 × 12% = ₱111,346; nominal interest = ₱100,000; discount amortization = ₱111,346 − ₱100,000 = ₱11,346; ending Year 1 carrying amount = ₱927,880 + ₱11,346 = ₱939,226.',
      },
      {
        id: 'far-bonds-early-retirement',
        name: 'Early retirement of bonds payable (PFRS 9)',
        formulas: [
          'Updated carrying amount = Last interest-date carrying amount + Discount amortization (or − Premium amortization) to retirement date',
          'Retirement price (excluding accrued interest) = Total cash paid − Accrued interest to retirement date',
          'Gain or (loss) on retirement = Updated carrying amount − Retirement price (excluding accrued interest)',
        ],
        steps: [
          'Accrue interest expense and amortize discount or premium from the last interest date up to the retirement date to get the updated carrying amount.',
          'Exclude accrued interest from the cash paid so retirement price reflects only the bond principal payoff.',
          'Subtract retirement price from updated carrying amount; recognize a positive difference as a gain and a negative difference as a loss in profit or loss.',
        ],
        trap: 'Comparing the retirement price against face value instead of updated carrying amount, or including accrued interest inside the retirement price, misstates the retirement gain or loss.',
        example:
          'Bonds of ₱6,000,000 (9% annual, 10% effective interest rate) carried at ₱5,800,000 on Dec 31, 2025 are retired on July 1, 2026 at 98 plus accrued interest. Six-month interest expense = ₱5,800,000 × 10% × (6 ÷ 12) = ₱290,000; nominal interest = ₱6,000,000 × 9% × (6 ÷ 12) = ₱270,000; amortization = ₱20,000; updated carrying amount = ₱5,820,000. Retirement price = ₱6,000,000 × 98% = ₱5,880,000; loss = ₱5,820,000 − ₱5,880,000 = −₱60,000.',
      },
      {
        id: 'far-compound-instruments',
        name: 'Compound financial instruments: convertible bonds and warrants (PAS 32)',
        formulas: [
          'Liability component (before costs) = Fair value of similar standalone debt without conversion option or share warrants',
          'Equity component (before costs) = Total issue proceeds − Liability component',
          'Allocated transaction costs = Total issue costs × (Component allocated proceeds ÷ Total issue proceeds)',
          'Share premium on conversion = Liability carrying amount at conversion + Original equity component − Par value of shares issued',
        ],
        steps: [
          'Measure the liability component first at the fair value of similar non-convertible debt (PV of cash flows at the market rate without the equity feature).',
          'Assign the residual issue proceeds to the equity component (never remeasured later).',
          'Allocate transaction costs proportionally between liability and equity based on their allocated proceeds.',
          'Upon conversion, transfer the updated liability carrying amount and original equity component to share capital and share premium with ₱0 gain or loss.',
        ],
        trap: 'Subtracting the liability component from face value instead of total issue proceeds, or charging all transaction costs to equity, violates PAS 32.',
        example:
          'Issued ₱10,000,000 convertible bonds at 110 (proceeds ₱11,000,000) with ₱220,000 issue costs; similar debt without conversion sells at 96 (₱9,600,000). Equity before costs = ₱11,000,000 − ₱9,600,000 = ₱1,400,000; costs to equity = ₱220,000 × (₱1,400,000 ÷ ₱11,000,000) = ₱28,000 (net equity ₱1,372,000); costs to liability = ₱192,000 (net liability ₱9,408,000).',
      },
      {
        id: 'far-debt-restructuring-swaps',
        name: 'Debt restructuring: asset swap and equity swap (PFRS 9, IFRIC 19)',
        formulas: [
          'Carrying amount of debt extinguished = Principal balance + Unpaid accrued interest (adjusted for unamortized discount or premium)',
          'Asset swap (PFRS 9): Gain or (loss) on extinguishment = Carrying amount of debt extinguished − Carrying amount of non-cash asset transferred',
          'Equity swap (IFRIC 19): Gain or (loss) on extinguishment = Carrying amount of debt extinguished − Fair value of equity shares issued',
          'Equity swap share premium = Fair value of shares issued − Par value of shares issued',
        ],
        steps: [
          'Total the carrying amount of the extinguished liability, including unpaid accrued interest.',
          'For an asset swap under PFRS 9 (single-transaction rule), subtract the carrying amount of the non-cash asset transferred from the debt carrying amount (ignore asset fair value unless US GAAP is specified).',
          'For an equity swap under IFRIC 19, measure shares issued at fair value of the shares first (or fair value of the liability if share fair value is unreliable, or carrying amount if neither is reliable), credit share capital at par and excess to share premium, and recognize the difference from debt carrying amount in profit or loss.',
        ],
        trap: 'Measuring shares issued in an equity swap at par value or at the debt\'s carrying amount omits the extinguishment gain or loss required by IFRIC 19.',
        example:
          'A debtor owes a ₱6,000,000 note plus ₱400,000 accrued interest (carrying amount ₱6,400,000). In an asset swap transferring land carrying ₱5,000,000 (fair value ₱5,800,000), PFRS 9 extinguishment gain = ₱6,400,000 − ₱5,000,000 = ₱1,400,000. In an equity swap issuing 200,000 shares (₱10 par, ₱27 fair value = ₱5,400,000), gain = ₱6,400,000 − ₱5,400,000 = ₱1,000,000 and share premium = ₱5,400,000 − ₱2,000,000 = ₱3,400,000.',
      },
      {
        id: 'far-debt-modification-10-percent-test',
        name: 'Debt modification and the 10% test (PFRS 9)',
        formulas: [
          '10% test percentage = |Old carrying amount − (PV of new cash flows at original effective interest rate (EIR) + Net fees paid to lender)| ÷ Old carrying amount',
          'Substantial modification (≥ 10%): Extinguishment gain or (loss) = Old carrying amount − PV of new cash flows at current market rate − Fees paid',
          'Non-substantial modification (< 10%): Modification gain or (loss) = Old carrying amount − PV of new cash flows at original EIR',
        ],
        steps: [
          'Discount the modified principal and interest cash flows (plus net fees paid to the lender) using the original effective interest rate.',
          'Compare that present value with the old carrying amount (principal plus accrued interest): an absolute difference of at least 10% is a substantial modification (extinguishment).',
          'If substantial (≥ 10%), derecognize the old debt, record the new debt at fair value using the current market rate, expense fees, and recognize the extinguishment gain or loss in P&L.',
          'If non-substantial (< 10%), adjust the existing debt to the PV of modified cash flows at the original EIR (recognizing modification gain or loss in P&L) and adjust carrying amount for any fees paid.',
        ],
        trap: 'Running the 10% test with the current market rate instead of the original EIR, or valuing the new liability after a substantial modification at the original EIR, swaps the two rates.',
        example:
          'A ₱5,000,000 loan (10% original EIR) is modified to ₱4,500,000 due in 3 years at 6% (₱270,000 annual interest), no fees, current market rate 12% (3-period PV factors: at 10%, 0.75131 and 2.48685; at 12%, 0.71178 and 2.40183). At 10%: (₱4,500,000 × 0.75131) + (₱270,000 × 2.48685) = ₱4,052,345, a 18.95% drop (≥ 10%, substantial). New debt at 12% = (₱4,500,000 × 0.71178) + (₱270,000 × 2.40183) = ₱3,851,504; extinguishment gain = ₱5,000,000 − ₱3,851,504 = ₱1,148,496.',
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
          'Midpoint (continuous equally likely range) = (Minimum estimate + Maximum estimate) ÷ 2',
          'Present value of long-term provision = Expected cash outflow × PV of 1 at pre-tax risk-specific rate',
          'Annual discount unwinding (finance cost) = Beginning provision carrying amount × Pre-tax discount rate',
        ],
        steps: [
          'Verify all three criteria: present legal or constructive obligation, probable outflow (> 50%), and reliable estimate (disclose only if possible; ignore if remote).',
          'Measure a large population using expected value, a single obligation using the individual most likely outcome, or a continuous equally likely range using the midpoint.',
          'Discount material long-term provisions at a pre-tax rate, and record any virtually certain reimbursement as a separate asset capped at the provision (never offset on the statement of financial position).',
        ],
        trap: 'Offsetting a virtually certain insurance reimbursement directly against a lawsuit provision on the statement of financial position violates PAS 37.',
        example:
          'In a large product batch, 70% have no defects (₱0), 20% have minor defects (₱500,000), and 10% have major defects (₱2,000,000), giving expected value = (70% × ₱0) + (20% × ₱500,000) + (10% × ₱2,000,000) = ₱300,000. For a single lawsuit with an equally likely continuous range of ₱1,000,000 to ₱1,600,000, midpoint provision = (₱1,000,000 + ₱1,600,000) ÷ 2 = ₱1,300,000.',
      },
      {
        id: 'far-onerous-contracts-restructuring',
        name: 'Onerous contracts and restructuring provisions (PAS 37)',
        formulas: [
          'Cost of fulfilling a contract = Incremental fulfillment costs + Allocation of other directly related costs (excluding general administrative overhead)',
          'Onerous contract provision = Lower of (Cost of fulfilling − Contract revenue) and Contract cancellation penalty',
          'Restructuring provision = Direct restructuring outlays only (excludes staff retraining, relocation, marketing, and future operating losses)',
        ],
        steps: [
          'For an onerous contract, recognize any impairment on assets dedicated to fulfilling the contract first.',
          'Calculate net cost of fulfilling using both incremental costs (direct materials and labor) and allocated directly related costs (such as machine depreciation) under amended PAS 37.',
          'Recognize a provision at the lower of net fulfillment cost and the exit penalty.',
        ],
        trap: 'Including only incremental costs in an onerous contract test follows the superseded pre-2022 practice, while adding general administrative overhead overstates the provision.',
        example:
          'Contract to deliver 10,000 units at ₱500 (₱5,000,000 revenue); direct materials and labor are ₱420 per unit, directly related machine depreciation is ₱130 per unit, general overhead is ₱40 per unit, and exit penalty is ₱600,000. Cost of fulfilling = 10,000 × (₱420 + ₱130) = ₱5,500,000; net cost = ₱5,500,000 − ₱5,000,000 = ₱500,000; provision = lower of ₱500,000 and ₱600,000 = ₱500,000.',
      },
      {
        id: 'far-warranties',
        name: 'Warranties: assurance-type vs. service-type',
        formulas: [
          'Assurance-type warranty expense (PAS 37) = Units sold × Estimated warranty cost per unit',
          'Ending warranty provision = Beginning warranty provision + Warranty expense − Actual warranty costs incurred',
          'Service-type warranty (PFRS 15) = Transaction price allocated to extended warranty recognized as revenue over coverage period',
        ],
        steps: [
          'Determine whether the warranty only assures the product works as promised (assurance-type: PAS 37 provision) or is sold separately or adds extra service (service-type: PFRS 15 contract liability).',
          'For an assurance-type warranty, expense total expected warranty costs in the year of sale and credit Warranty Provision.',
          'Subtract actual repair or replacement costs paid to find the ending warranty provision.',
        ],
        trap: 'Recording warranty expense only when customers return defective items uses the cash basis and understates both expense and liabilities in the year of sale.',
        example:
          'Sold 5,000 appliances in 2026 with a 2-year assurance warranty estimated at ₱300 per unit, and paid ₱400,000 for 2026 repairs. Warranty expense = 5,000 × ₱300 = ₱1,500,000; ending warranty provision = ₱1,500,000 − ₱400,000 = ₱1,100,000.',
      },
      {
        id: 'far-premiums-liability',
        name: 'Premiums and promotional offers',
        formulas: [
          'Net cost per premium = Purchase cost + Mailing or distribution cost − Cash remittance from customer',
          'Expected premiums to be distributed = (Coupons or box tops issued × Estimated redemption %) ÷ Coupons required per premium',
          'Premium expense = Expected premiums to be distributed × Net cost per premium',
          'Ending premium liability = (Expected premiums − Actual premiums redeemed) × Net cost per premium',
        ],
        steps: [
          'Compute net cost per premium by adding purchase and mailing costs and subtracting any customer cash remittance.',
          'Compute total premiums expected to be claimed from current-year sales and multiply by net cost per premium to get current-year premium expense.',
          'Subtract actual premiums distributed during the year to find the ending estimated premium liability.',
        ],
        trap: 'Forgetting to subtract the customer\'s cash remittance from the premium cost, or expensing all premiums bought into stock instead of expected redemptions, misstates premium expense.',
        example:
          'Sold 200,000 cereal boxes; 5 box tops plus ₱20 cash get one lunchbox costing ₱90 plus ₱10 mailing (net cost = ₱90 + ₱10 − ₱20 = ₱80); 60% redemption expected and 100,000 box tops redeemed in 2026. Expected lunchboxes = (200,000 × 60%) ÷ 5 = 24,000; expense = 24,000 × ₱80 = ₱1,920,000; redeemed = 100,000 ÷ 5 = 20,000; ending liability = (24,000 − 20,000) × ₱80 = ₱320,000.',
      },
      {
        id: 'far-customer-loyalty-programs',
        name: 'Customer loyalty programs (PFRS 15)',
        formulas: [
          'Stand-alone selling price (SSP) of points = Points granted × Value per point × Expected redemption %',
          'Transaction price allocated to points = Total cash received × [SSP of points ÷ (SSP of goods + SSP of points)]',
          'Cumulative point revenue = Allocated point price × (Cumulative points redeemed ÷ Total points expected to be redeemed)',
          'Ending contract liability = Allocated point price − Cumulative point revenue',
        ],
        steps: [
          'Compute the stand-alone selling price of the loyalty points by multiplying points granted, peso value per point, and expected redemption rate.',
          'Allocate the total transaction price between the goods delivered and the loyalty points using relative stand-alone selling prices.',
          'Recognize point revenue as points are redeemed by dividing cumulative points redeemed by the latest estimate of total expected redemptions.',
        ],
        trap: 'Using total points issued instead of total points expected to be redeemed in the redemption ratio delays revenue and overstates the ending contract liability.',
        example:
          'Sold goods for ₱5,000,000 (SSP ₱5,000,000) and awarded 500,000 points worth ₱1 each with 80% expected redemption (400,000 expected points; SSP ₱400,000). Allocated to points = ₱5,000,000 × (₱400,000 ÷ ₱5,400,000) = ₱370,370. With 200,000 points redeemed in Year 1, point revenue = ₱370,370 × (200,000 ÷ 400,000) = ₱185,185, leaving a ₱185,185 contract liability.',
      },
      {
        id: 'far-gift-certificates-breakage',
        name: 'Gift certificates and breakage revenue (PFRS 15)',
        formulas: [
          'Expected breakage = Total gift certificates sold × Expected unredeemed %',
          'Expected redemptions = Total gift certificates sold − Expected breakage',
          'Breakage revenue (proportionate) = Expected breakage × (Actual redemptions ÷ Expected redemptions)',
          'Ending contract liability = Total gift certificates sold − Actual redemptions − Breakage revenue recognized',
        ],
        steps: [
          'Record the cash received from selling gift certificates as a contract liability (deferred revenue).',
          'Recognize sales revenue equal to the face value of gift certificates redeemed by customers.',
          'If breakage can be estimated reliably without high risk of reversal, recognize expected breakage proportionately to actual redemptions; otherwise wait until redemption becomes remote.',
        ],
        trap: 'Recognizing all expected breakage immediately on the date gift certificates are sold, or dividing actual redemptions by total sales instead of expected redemptions, violates PFRS 15.',
        example:
          'Sold ₱2,000,000 in gift certificates with 5% expected breakage (₱100,000), leaving ₱1,900,000 expected redemptions; customers redeemed ₱950,000 this year. Breakage revenue = ₱100,000 × (₱950,000 ÷ ₱1,900,000) = ₱50,000; total revenue = ₱950,000 + ₱50,000 = ₱1,000,000; ending contract liability = ₱2,000,000 − ₱1,000,000 = ₱1,000,000.',
      },
      {
        id: 'far-bonus-computations',
        name: 'Employee and executive bonus computations',
        formulas: [
          'Before bonus and before tax: B = b × I',
          'After bonus and before tax: B = (b × I) ÷ (1 + b)',
          'Before bonus and after tax: B = [b × I × (1 − t)] ÷ [1 − (b × t)]',
          'After bonus and after tax: B = [b × I × (1 − t)] ÷ [1 + b − (b × t)]',
        ],
        steps: [
          'Write the bonus equation directly from the contract terms using I (income before bonus and tax), b (bonus rate), and t (tax rate).',
          'Write the tax equation reflecting the tax-deductible bonus: T = t × (I − B).',
          'Substitute T into the bonus equation, solve for B, and verify your answer by plugging B and T back into the contract rule.',
        ],
        trap: 'Ignoring that the bonus reduces taxable income in the before-bonus, after-tax case (using B = b × I × (1 − t)) misses the simultaneous tax savings.',
        example:
          'Income before bonus and tax is ₱1,000,000, bonus rate is 10%, and tax rate is 25%. Before bonus, before tax = ₱100,000; after bonus, before tax = ₱100,000 ÷ 1.10 = ₱90,909; before bonus, after tax = (0.10 × ₱1,000,000 × 0.75) ÷ (1 − 0.025) = ₱75,000 ÷ 0.975 = ₱76,923; after bonus, after tax = ₱75,000 ÷ (1 + 0.10 − 0.025) = ₱75,000 ÷ 1.075 = ₱69,767.',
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
          'Share premium (cash issue) = Gross issue proceeds − Total par or stated value − Direct share issue costs',
          'Lump-sum allocation (both fair values known) = Total proceeds × (Class fair value ÷ Combined fair value)',
          'Lump-sum allocation (one fair value known) = Total proceeds − Known class fair value',
        ],
        steps: [
          'Credit Share Capital at par (or stated value) and credit the excess to Share Premium; for subscriptions, recognize full share premium immediately on the subscription date.',
          'Deduct directly attributable share issue costs from Share Premium (expense costs of an abandoned offering or listing existing shares in P&L).',
          'For non-cash issuances under PFRS 2, measure shares at the fair value of the asset or service received first, and use share fair value only if that cannot be reliably measured.',
        ],
        trap: 'Expensing direct underwriting and legal costs of a completed share issuance to profit or loss instead of deducting them from share premium violates PAS 32.',
        example:
          'Issued 10,000 ordinary shares (₱100 par) for ₱150 cash per share (proceeds ₱1,500,000) and paid ₱60,000 direct share issue costs. Ordinary share capital = ₱1,000,000; share premium = ₱1,500,000 − ₱1,000,000 − ₱60,000 = ₱440,000.',
      },
      {
        id: 'far-treasury-shares-retirement',
        name: 'Treasury shares and share retirement (PAS 32)',
        formulas: [
          'Reissuance above cost: Share premium from treasury = Reissue proceeds − Treasury cost',
          'Reissuance below cost: Shortfall = Treasury cost − Reissue proceeds (debit Share premium from treasury first, then Retained earnings)',
          'Retirement excess cost = Treasury cost − (Par value + Pro rata original share premium)',
        ],
        steps: [
          'Record reacquired shares in Treasury Shares at full cost (contra-equity) and restrict unrestricted retained earnings by the same amount under the Revised Corporation Code.',
          'On reissuance above cost, credit Share Premium from Treasury; on reissuance below cost, debit Share Premium from Treasury first and charge any remaining shortfall to Retained Earnings.',
          'On retirement, remove par value and original share premium pro rata; credit any gain to Share Premium from Retirement, or debit any loss to Share Premium from Treasury then Retained Earnings, with ₱0 P&L impact.',
        ],
        trap: 'Recognizing a gain or loss in profit or loss when reissuing or retiring treasury shares violates PAS 32.',
        example:
          'Reacquired 5,000 shares (₱10 par) at ₱20 each (cost ₱100,000). Reissued 2,000 shares at ₱25 (proceeds ₱50,000 vs. cost ₱40,000 gives ₱10,000 credit to Share Premium from Treasury). Reissued 2,000 more at ₱12 (proceeds ₱24,000 vs. cost ₱40,000 gives ₱16,000 shortfall: debit Share Premium from Treasury ₱10,000 and Retained Earnings ₱6,000).',
      },
      {
        id: 'far-dividends-cash-property-share',
        name: 'Cash, property, and share dividends (IFRIC 17)',
        formulas: [
          'Annual preference dividend = Preference shares outstanding × Par value × Preference rate',
          'Participating excess split = Remaining cash dividend × (Class total par ÷ Combined preference and ordinary total par)',
          'Property dividend settlement gain or (loss) = Settlement-date fair value of asset − Carrying amount of asset distributed (in P&L)',
          'Small share dividend (< 20%) = Shares issued × Fair value; Large share dividend (≥ 20%) = Shares issued × Par value',
        ],
        steps: [
          'Allocate cash dividends to preference arrears (if cumulative) and current-year preference dividends first.',
          'If preference shares are participating, give ordinary shares a matching basic dividend at the preference rate, then split any remainder pro rata by total par value (subject to any partial cap).',
          'For property dividends under IFRIC 17, measure Dividends Payable at fair value (remeasuring at year-end and settlement through Retained Earnings), then recognize settlement fair value minus asset carrying amount in P&L.',
        ],
        trap: 'Splitting excess cash dividends with participating preference shares before giving ordinary shares their matching current-year dividend rate overstates the preference allocation.',
        example:
          '20,000 shares of 10% cumulative, fully participating preference shares (₱100 par, ₱2,000,000 total, 1 year in arrears) and 400,000 ordinary shares (₱10 par, ₱4,000,000 total) share a ₱1,400,000 cash dividend. Preference arrears ₱200,000 + preference current ₱200,000 + ordinary matching 10% (₱400,000) = ₱800,000; remaining ₱600,000 splits 2:4 (₱200,000 preference, ₱400,000 ordinary), totaling ₱600,000 preference and ₱800,000 ordinary.',
      },
      {
        id: 'far-book-value-per-share',
        name: 'Book value per share (BVPS)',
        formulas: [
          'Preference equity = (Preference shares outstanding × Liquidation value, or par if none) + Cumulative dividends in arrears and current year (or declared only if non-cumulative) + Participation share',
          'Ordinary equity = Total shareholders\' equity − Preference equity',
          'Ordinary shares outstanding = Issued shares + Subscribed shares − Treasury shares',
          'Book value per ordinary share = Ordinary equity ÷ Ordinary shares outstanding',
        ],
        steps: [
          'Compute total shareholders\' equity (including subscribed share capital, and noting whether subscription receivable is deducted as presented).',
          'Assign preference equity using liquidation value (or par if none), applicable preference dividends (including all arrears for cumulative shares), and any participation share.',
          'Subtract preference equity from total equity and divide by ordinary shares outstanding (issued plus subscribed minus treasury).',
        ],
        trap: 'Dividing ordinary equity by issued shares without deducting treasury shares, or using par value when a higher liquidation value is stated, misstates book value per share.',
        example:
          'Total equity is ₱8,100,000; 20,000 shares of 10% cumulative, non-participating preference shares (₱100 par, ₱105 liquidation value, 3 years unpaid including current year); 200,000 ordinary shares issued and 20,000 treasury shares (180,000 outstanding). Preference equity = (20,000 × ₱105) + (20,000 × ₱100 × 10% × 3) = ₱2,700,000; ordinary equity = ₱8,100,000 − ₱2,700,000 = ₱5,400,000; BVPS = ₱5,400,000 ÷ 180,000 = ₱30.00.',
      },
      {
        id: 'far-basic-eps',
        name: 'Basic earnings per share and rights issue bonus factor (PAS 33)',
        formulas: [
          'Basic EPS = (Profit attributable to ordinary shareholders − Preference dividends) ÷ Weighted-average ordinary shares',
          'Weighted-average shares = Sum of (Shares × Retrospective adjustment factor × Months outstanding ÷ 12)',
          'Theoretical ex-rights fair value = [(Pre-rights shares × Fair value before rights) + (New shares × Exercise price)] ÷ Total shares after rights',
          'Rights issue bonus factor = Fair value immediately before rights ÷ Theoretical ex-rights fair value',
        ],
        steps: [
          'Deduct preference dividends from profit: one current year\'s required dividend for cumulative preference shares (declared or not, ignoring prior arrears), or declared dividends only for non-cumulative shares.',
          'Time-weight share issuances and treasury share buybacks by months outstanding.',
          'Apply share splits, share dividends, and rights-issue bonus factors retrospectively to all shares outstanding before the event (including splits or share dividends declared after year-end before authorization).',
        ],
        trap: 'Deducting multiple years of cumulative preference dividend arrears in basic EPS instead of only the current year\'s dividend understates basic EPS.',
        example:
          'Profit is ₱5,000,000, cumulative 10% preference shares (200,000 shares, ₱10 par) require ₱200,000 dividend, and ordinary shares were 1,000,000 on Jan 1, plus 200,000 issued Apr 1, minus 120,000 treasury bought Oct 1. Weighted-average shares = 1,000,000 + (200,000 × 9 ÷ 12) − (120,000 × 3 ÷ 12) = 1,120,000; basic EPS = (₱5,000,000 − ₱200,000) ÷ 1,120,000 = ₱4.29.',
      },
      {
        id: 'far-diluted-eps',
        name: 'Diluted earnings per share (PAS 33)',
        formulas: [
          'Option incremental shares (treasury share method) = Option shares − [(Option shares × Exercise price) ÷ Average market price]',
          'Convertible bond incremental earnings = Bond interest expense × (1 − Tax rate)',
          'Convertible preference incremental earnings = Preference dividends deducted in basic EPS',
          'Incremental EPS = Incremental earnings ÷ Incremental shares',
        ],
        steps: [
          'Use profit or loss from continuing operations as the control number; if continuing operations show a loss, all potential shares are antidilutive and diluted EPS equals basic EPS.',
          'Compute incremental earnings and incremental shares for each potential ordinary share (time-weighting instruments issued mid-year), then compute each incremental EPS.',
          'Rank potential shares from lowest incremental EPS (most dilutive) to highest; in-the-money options always rank first with ₱0 incremental earnings.',
          'Add each security to the running numerator and denominator in ranked order, stopping once the next security\'s incremental EPS exceeds the running diluted EPS.',
        ],
        trap: 'Adding back pre-tax bond interest instead of after-tax interest, or including an antidilutive convertible security without ranking from most to least dilutive, distorts diluted EPS.',
        example:
          'Profit ₱4,800,000, 1,000,000 shares (basic EPS ₱4.80), tax 25%. Options for 120,000 shares at ₱40 (average price ₱60) add 120,000 − (₱4,800,000 ÷ ₱60) = 40,000 shares (running EPS = ₱4,800,000 ÷ 1,040,000 = ₱4.62). Convertible 8% bonds of ₱5,000,000 (200,000 shares) add ₱5,000,000 × 8% × 75% = ₱300,000 (incremental EPS ₱1.50 < ₱4.62, dilutive). Diluted EPS = (₱4,800,000 + ₱300,000) ÷ (1,000,000 + 40,000 + 200,000) = ₱5,100,000 ÷ 1,240,000 = ₱4.11.',
      },
      {
        id: 'far-quasi-reorganization',
        name: 'Quasi-reorganization',
        formulas: [
          'Adjusted deficit = Beginning deficit + Asset write-downs + Unrecorded liabilities',
          'Available share premium = Existing share premium + Recapitalization surplus from par reduction (or approved revaluation surplus)',
          'Ending share premium = Available share premium − Adjusted deficit (Retained earnings resets to ₱0)',
        ],
        steps: [
          'Write down overstated assets (inventory, PPE, receivables) to fair value and record unrecorded liabilities, increasing the deficit first.',
          'Generate additional share premium through par value reduction (recapitalization) or approved revaluation surplus.',
          'Eliminate the entire adjusted deficit against available share premium so retained earnings becomes ₱0, and date retained earnings going forward.',
        ],
        trap: 'Eliminating only the unadjusted beginning deficit before recording required asset write-downs leaves hidden losses on the balance sheet and overstates remaining share premium.',
        example:
          'Ordinary share capital ₱5,000,000 (100,000 shares, ₱50 par), share premium ₱800,000, and deficit (₱2,400,000). Under an SEC-approved plan, inventory is written down ₱300,000, PPE is written down ₱900,000, and par is reduced to ₱20. Adjusted deficit = ₱2,400,000 + ₱300,000 + ₱900,000 = ₱3,600,000; available share premium = ₱800,000 + (100,000 × ₱30) = ₱3,800,000; ending share premium = ₱3,800,000 − ₱3,600,000 = ₱200,000 (retained earnings = ₱0).',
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
          'Lease liability = PV of unpaid fixed payments − Incentives receivable + PV of index or rate variable payments + PV of expected residual value guarantee payout + PV of reasonably certain purchase option + PV of termination penalty',
          'Right-of-use (ROU) asset = Initial lease liability + Lease payments made at or before commencement − Lease incentives received + Initial direct costs + PV of restoration obligation',
        ],
        steps: [
          'Check optional exemptions first: short-term leases (12 months or less with no purchase option) and low-value assets (assessed when new) may be expensed straight-line.',
          'Discount unpaid lease payments at the rate implicit in the lease if readily determinable, otherwise at the lessee\'s incremental borrowing rate (exclude sales-based variable rent).',
          'Add commencement prepayments (net of incentives received), initial direct costs, and PV of dismantling costs to the lease liability to get the ROU asset.',
        ],
        trap: 'Including variable rent based on future store sales in the lease liability, or adding lessee initial direct costs to the lease liability instead of only the ROU asset, violates PFRS 16.',
        example:
          'A 5-year lease requires ₱500,000 every Dec 31 at a 10% implicit rate (PV of ordinary annuity = 3.790787), plus ₱100,000 initial direct costs and a ₱40,000 lease incentive received. Lease liability = ₱500,000 × 3.790787 = ₱1,895,394; ROU asset = ₱1,895,394 + ₱100,000 − ₱40,000 = ₱1,955,394.',
      },
      {
        id: 'far-lessee-subsequent-measurement',
        name: 'Lessee accounting: amortization and right-of-use (ROU) depreciation (PFRS 16)',
        formulas: [
          'Interest expense = Beginning lease liability × Discount rate',
          'Ending lease liability = Beginning lease liability + Interest expense − Lease payment',
          'Annual ROU depreciation = (ROU asset cost − Residual value if ownership transfers) ÷ Depreciation period',
        ],
        steps: [
          'Multiply the beginning lease liability by the discount rate to get interest expense (for payments in advance, deduct the Day 1 payment first).',
          'Subtract the lease payment to get the ending lease liability, and classify the next 12 months\' principal reduction as current.',
          'Depreciate the ROU asset over the underlying asset\'s useful life if ownership transfers or a purchase option is reasonably certain; otherwise depreciate over the shorter of useful life and lease term.',
        ],
        trap: 'Depreciating the ROU asset over the lease term when ownership transfers or a purchase option is reasonably certain overstates annual depreciation expense.',
        example:
          'Beginning lease liability is ₱2,000,000 (10% rate), annual payment is ₱600,000 every Dec 31, ROU asset is ₱2,100,000, lease term is 4 years, asset useful life is 6 years, and there is no purchase option. Year 1 interest expense = ₱2,000,000 × 10% = ₱200,000; ending liability = ₱2,000,000 + ₱200,000 − ₱600,000 = ₱1,600,000; depreciation = ₱2,100,000 ÷ 4 = ₱525,000.',
      },
      {
        id: 'far-lessor-finance-lease',
        name: 'Lessor accounting: direct financing and sales-type leases (PFRS 16)',
        formulas: [
          'Gross investment = Sum of undiscounted lease payments + Unguaranteed residual value (UGRV)',
          'Net investment (lease receivable) = PV of lease payments + PV of UGRV (at implicit rate)',
          'Manufacturer or dealer sales revenue = Lower of Fair value and PV of lease payments at market rate',
          'Manufacturer or dealer cost of sale = Carrying amount of asset − PV of UGRV',
          'Selling gross profit = Sales revenue − Cost of sale',
        ],
        steps: [
          'Confirm finance lease classification (ownership transfer, bargain purchase option, major part of economic life, PV substantially all of fair value, or specialized asset).',
          'For a direct financing lessor, add initial direct costs to net investment (recomputing a lower implicit rate) and earn interest income over the term.',
          'For a manufacturer or dealer lessor, recognize sales revenue at the lower of fair value and PV of lease payments (excluding UGRV), deduct asset cost minus PV of UGRV to get gross profit, and expense initial direct costs immediately.',
        ],
        trap: 'Including the present value of an unguaranteed residual value in dealer sales revenue, or capitalizing a dealer lessor\'s initial direct costs into the receivable, violates PFRS 16.',
        example:
          'A dealer leases equipment (cost ₱3,000,000, fair value ₱4,000,000) for 5 annual payments of ₱1,000,000 every Dec 31 (PV at 10% market rate = ₱3,790,787), with ownership transfer and no UGRV. Sales revenue = lower of ₱4,000,000 and ₱3,790,787 = ₱3,790,787; cost of sale = ₱3,000,000; gross profit = ₱3,790,787 − ₱3,000,000 = ₱790,787; Year 1 interest income = ₱3,790,787 × 10% = ₱379,079.',
      },
      {
        id: 'far-lessor-operating-lease',
        name: 'Lessor accounting: operating lease (PFRS 16)',
        formulas: [
          'Annual straight-line lease income = (Total fixed lease payments over term − Lease incentives granted) ÷ Lease term',
          'Annual initial direct cost (IDC) expense = Lessor\'s initial direct costs ÷ Lease term',
          'Net operating lease income = Straight-line lease income − Asset depreciation − IDC amortization − Lessor executory costs',
        ],
        steps: [
          'Keep the underlying asset on the lessor\'s books and continue depreciating it under PAS 16 (unless investment property at fair value).',
          'Sum all fixed rent over the lease term (including rent-free periods and escalations), subtract incentives paid to the lessee, and divide evenly over the lease term.',
          'Add initial direct costs to the asset\'s carrying amount and amortize them on the same basis as lease income; record refundable security deposits as liabilities.',
        ],
        trap: 'Recognizing zero lease income during a rent-free first year instead of spreading total lease payments straight-line over the lease term violates PFRS 16.',
        example:
          'A lessor signs a 4-year operating lease with Year 1 rent-free and Years 2 to 4 at ₱800,000 per year (total ₱2,400,000), pays ₱120,000 initial direct costs, and records ₱300,000 annual building depreciation. Annual lease income = ₱2,400,000 ÷ 4 = ₱600,000; annual IDC expense = ₱120,000 ÷ 4 = ₱30,000; net annual income = ₱600,000 − ₱300,000 − ₱30,000 = ₱270,000.',
      },
      {
        id: 'far-sale-and-leaseback',
        name: 'Sale and leaseback transactions (PFRS 16)',
        formulas: [
          'Above fair value: Additional financing = Sale price − Fair value; Effective lease PV = PV of total leaseback payments − Additional financing',
          'Below fair value: Lease prepayment = Fair value − Sale price; Effective lease PV = PV of contractual leaseback payments + Lease prepayment',
          'Right-of-use (ROU) asset = Previous carrying amount × (Effective lease PV ÷ Fair value)',
          'Gain or (loss) recognized = (Fair value − Previous carrying amount) × [(Fair value − Effective lease PV) ÷ Fair value]',
        ],
        steps: [
          'Check whether the asset transfer qualifies as a sale under PFRS 15; if not, keep the asset on the books and record the proceeds as a financial liability.',
          'Adjust off-market prices: excess above fair value is additional financing (deducted from PV of total payments to isolate lease liability), and shortfall below fair value is a lease prepayment (added to PV of contractual payments).',
          'Measure the ROU asset at the retained proportion of the old carrying amount, and recognize only the gain or loss on the proportion of rights transferred to the buyer-lessor.',
        ],
        trap: 'Recognizing the full gain between selling price and carrying amount ignores the rights retained by the seller-lessee, and failing to remove additional financing when selling above fair value overstates the ROU asset.',
        example:
          'Sold a building (carrying amount ₱6,000,000, fair value ₱10,000,000) for ₱10,000,000 and leased it back for 5 years with PV of lease payments ₱4,000,000 (qualifies as a sale). Retained proportion = ₱4,000,000 ÷ ₱10,000,000 = 40%; ROU asset = ₱6,000,000 × 40% = ₱2,400,000; total gain = ₱4,000,000; gain recognized = ₱4,000,000 × (1 − 0.40) = ₱2,400,000.',
      },
      {
        id: 'far-share-options-equity-settled',
        name: 'Equity-settled share options (PFRS 2)',
        formulas: [
          'Cumulative compensation expense = Expected vesting employees × Options per employee × Grant-date fair value per option × (Elapsed vesting period ÷ Total vesting period)',
          'Current-period compensation expense = Cumulative compensation expense at period end − Cumulative expense recognized in prior periods',
        ],
        steps: [
          'Lock in the grant-date fair value per option for employee awards and ignore later fair value fluctuations (for non-employees, use fair value of goods or services received).',
          'Update the estimated number of employees expected to satisfy service and non-market performance conditions at each reporting date.',
          'Compute cumulative expense to date, subtract prior cumulative expense, and credit Share Options Outstanding in equity (never reverse expense if a market price condition is missed after service is completed).',
        ],
        trap: 'Remeasuring equity-settled employee share options to year-end fair value, or reversing expense when vested options lapse unexercised, violates PFRS 2.',
        example:
          'Granted 100 options to 500 employees on Jan 1, 2025, 3-year vesting, grant-date fair value ₱30 (ignore Dec 31, 2026 fair value ₱36). End of 2025: 440 expected to vest gives cumulative expense = 440 × 100 × ₱30 × (1 ÷ 3) = ₱440,000. End of 2026: 450 expected to vest gives cumulative expense = 450 × 100 × ₱30 × (2 ÷ 3) = ₱900,000; 2026 expense = ₱900,000 − ₱440,000 = ₱460,000.',
      },
      {
        id: 'far-share-appreciation-rights',
        name: 'Cash-settled share appreciation rights (SARs) (PFRS 2)',
        formulas: [
          'Year-end SAR liability = Expected vesting employees × SARs per employee × Reporting-date fair value per SAR × (Elapsed vesting period ÷ Total vesting period)',
          'Annual compensation expense = Ending SAR liability − Beginning SAR liability + Cash paid on settled SARs',
        ],
        steps: [
          'At each reporting date, multiply expected vesting share appreciation rights (SARs) by the current reporting-date fair value per SAR and the fraction of the vesting period elapsed.',
          'Subtract the beginning liability (and add any cash paid out on exercises) to determine current-year compensation expense in profit or loss.',
          'Continue remeasuring any unexercised vested SAR liability to fair value at each reporting date until final cash settlement.',
        ],
        trap: 'Keeping cash-settled SARs locked at grant-date fair value instead of remeasuring the liability every reporting date confuses cash-settled awards with equity-settled options.',
        example:
          'Granted 200 SARs to 100 executives on Jan 1, 2025, 3-year vesting. End of 2025: 90 expected to vest at fair value ₱45 gives liability = 90 × 200 × ₱45 × (1 ÷ 3) = ₱270,000. End of 2026: 85 expected to vest at fair value ₱60 gives liability = 85 × 200 × ₱60 × (2 ÷ 3) = ₱680,000; 2026 expense = ₱680,000 − ₱270,000 = ₱410,000.',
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
          'Taxable profit = Accounting profit before tax + Non-deductible expenses − Non-taxable income + Originating deductible temporary differences − Reversing deductible temporary differences − Originating taxable temporary differences + Reversing taxable temporary differences',
          'Current tax expense = Taxable profit × Current enacted tax rate',
          'Current tax payable = Current tax expense − Quarterly tax payments and creditable withholding taxes',
        ],
        steps: [
          'Adjust accounting profit before tax for permanent differences: add non-deductible fines and subtract final-taxed or exempt income.',
          'Adjust for temporary differences: add accrued expenses not yet tax-deductible and unearned income taxed on receipt; subtract excess tax depreciation and accrued income not yet taxed.',
          'Multiply taxable profit (net of available net operating loss carryover) by the current enacted corporate tax rate to get current tax expense.',
        ],
        trap: 'Recognizing a deferred tax asset or liability on permanent differences like non-deductible penalties or final-taxed bank interest violates PAS 12.',
        example:
          'Accounting profit ₱5,000,000 includes ₱200,000 non-deductible fines, ₱300,000 final-taxed interest income, ₱400,000 accrued warranty expense (deductible when paid), and ₱500,000 excess tax depreciation at a 25% rate. Taxable profit = ₱5,000,000 + ₱200,000 − ₱300,000 + ₱400,000 − ₱500,000 = ₱4,800,000; current tax expense = ₱4,800,000 × 25% = ₱1,200,000.',
      },
      {
        id: 'far-deferred-tax-assets-liabilities',
        name: 'Deferred tax assets, liabilities, and total tax expense (PAS 12)',
        formulas: [
          'Deferred tax liability (DTL) = Taxable temporary difference × Future enacted tax rate',
          'Deferred tax asset (DTA) = (Deductible temporary difference + Probable unused tax losses) × Future enacted tax rate',
          'Total P&L income tax expense = Current tax expense + Increase in DTL (or − Decrease in DTL) − Increase in DTA (or + Decrease in DTA)',
        ],
        steps: [
          'Compare carrying amount to tax base for every asset and liability at year-end (for single transactions like leases creating equal taxable and deductible differences, recognize both DTL and DTA under amended PAS 12).',
          'Multiply ending temporary differences by the enacted or substantively enacted future tax rate expected when they reverse; never discount deferred taxes.',
          'Compute net deferred tax expense or benefit from beginning to ending balances (routing tax on OCI items like revaluation surplus to OCI, not P&L), then combine with current tax expense.',
        ],
        trap: 'Discounting deferred tax balances or applying the current-year tax rate when a different enacted future rate applies at reversal violates PAS 12.',
        example:
          'Beginning DTL is ₱150,000, DTA is ₱0, current tax expense is ₱1,200,000, and the future enacted tax rate is 25%. At year-end, equipment carrying amount exceeds tax base by ₱800,000 (ending DTL = ₱200,000) and warranty provision has carrying amount ₱400,000 vs. tax base ₱0 (ending DTA = ₱100,000). Net deferred tax benefit = (₱200,000 − ₱150,000) − ₱100,000 = −₱50,000; total P&L tax expense = ₱1,200,000 − ₱50,000 = ₱1,150,000.',
      },
      {
        id: 'far-defined-benefit-cost-pl',
        name: 'Defined benefit cost in profit or loss (PAS 19)',
        formulas: [
          'Service cost = Current service cost + Past service cost + Loss (or − Gain) on settlement',
          'Net interest on net defined benefit liability = (Beginning defined benefit obligation − Beginning fair value of plan assets) × Discount rate',
          'Defined benefit cost in profit or loss = Service cost + Net interest expense (or − Net interest income)',
        ],
        steps: [
          'Sum current service cost, full past service cost (recognized immediately on amendment, whether vested or unvested), and any settlement gain or loss.',
          'Compute interest cost on the beginning defined benefit obligation (DBO) plus any Jan 1 plan amendment, and subtract interest income on beginning plan assets using the same discount rate.',
          'Add service cost and net interest to obtain total defined benefit cost recognized in profit or loss.',
        ],
        trap: 'Deducting the actual return on plan assets in profit or loss instead of interest income at the discount rate pulls an OCI remeasurement into profit or loss.',
        example:
          'Beginning DBO is ₱10,000,000, beginning plan assets are ₱8,000,000, current service cost is ₱900,000, year-end past service cost is ₱200,000, discount rate is 10%, and actual return on plan assets is ₱700,000. Service cost = ₱900,000 + ₱200,000 = ₱1,100,000; net interest = (₱10,000,000 − ₱8,000,000) × 10% = ₱200,000; P&L defined benefit cost = ₱1,100,000 + ₱200,000 = ₱1,300,000.',
      },
      {
        id: 'far-defined-benefit-oci-net-liability',
        name: 'Defined benefit remeasurements (OCI) and closing net liability (PAS 19)',
        formulas: [
          'Expected ending defined benefit obligation (DBO) = Beginning DBO + Current service cost + Past service cost + Interest cost − Benefits paid',
          'Actuarial loss or (gain) on DBO = Actual ending DBO − Expected ending DBO',
          'Plan asset remeasurement loss or (gain) = Interest income on plan assets − Actual return on plan assets',
          'Closing net defined benefit liability = Ending DBO − Ending plan assets (for a surplus, asset is lower of surplus and asset ceiling)',
        ],
        steps: [
          'Roll forward DBO to get expected ending DBO, then compare with the actuary\'s actual ending DBO to isolate the actuarial gain or loss.',
          'Subtract actual return on plan assets from interest income at the discount rate to get the plan asset remeasurement (and include any change in the asset ceiling effect excluding net interest).',
          'Recognize total remeasurements in OCI (never recycled to profit or loss), and check that Beginning net liability + P&L cost + Net OCI loss − Contributions = Closing net liability.',
        ],
        trap: 'Recycling defined benefit remeasurements from OCI to profit or loss, or recognizing a plan surplus above the asset ceiling, violates PAS 19.',
        example:
          'Beginning DBO ₱10,000,000, plan assets ₱8,000,000, service cost ₱900,000, 10% discount rate (interest cost ₱1,000,000; interest income ₱800,000), actual return ₱700,000, benefits paid ₱600,000, contributions ₱1,000,000, actual ending DBO ₱11,500,000. Expected DBO = ₱10,000,000 + ₱900,000 + ₱1,000,000 − ₱600,000 = ₱11,300,000 (actuarial loss ₱200,000); asset loss = ₱800,000 − ₱700,000 = ₱100,000; total OCI loss = ₱300,000. Ending plan assets = ₱8,000,000 + ₱700,000 + ₱1,000,000 − ₱600,000 = ₱9,100,000; closing net liability = ₱11,500,000 − ₱9,100,000 = ₱2,400,000.',
      },
      {
        id: 'far-interim-reporting',
        name: 'Interim financial reporting and interim income tax (PAS 34)',
        formulas: [
          'Year-to-date interim income tax = Year-to-date pre-tax profit × Estimated weighted-average annual effective tax rate',
          'Current-quarter income tax = Year-to-date interim income tax − Income tax recognized in earlier quarters',
          'Allocated annual period cost = Annual cost × (Interim months ÷ 12)',
        ],
        steps: [
          'Apply the same asset and liability definitions as annual reports: spread prepaid annual costs (insurance, property tax) across quarters, but expense irregular costs (major repairs, advertising, inventory losses) in full in the quarter incurred.',
          'Compute year-to-date income tax by applying the latest estimated annual effective tax rate to cumulative pre-tax profit.',
          'Deduct tax already recognized in prior quarters to get the current quarter\'s tax expense without restating earlier quarters.',
        ],
        trap: 'Deferring a major repair or seasonal advertising campaign across future quarters, or restating Q1 tax when the annual effective tax rate changes in Q2, violates PAS 34.',
        example:
          'Pre-tax profit is ₱2,000,000 in Q1 (estimated annual tax rate 22%) and ₱2,500,000 in Q2 (revised annual rate 24%). Q1 tax = ₱2,000,000 × 22% = ₱440,000; year-to-date Q2 tax = (₱2,000,000 + ₱2,500,000) × 24% = ₱1,080,000; Q2 tax expense = ₱1,080,000 − ₱440,000 = ₱640,000.',
      },
      {
        id: 'far-operating-segments-thresholds',
        name: 'Operating segments: 10% and 75% quantitative thresholds (PFRS 8)',
        formulas: [
          'Revenue test threshold = 10% × Combined revenue of all operating segments (external + intersegment)',
          'Profit or loss test threshold = 10% × Greater of |Combined profit of profitable segments| and |Combined loss of loss-making segments|',
          'Assets test threshold = 10% × Combined assets of all operating segments',
          '75% overall size test = External revenue of reportable segments ÷ Total entity external revenue (must be ≥ 75%)',
        ],
        steps: [
          'Compute all three 10% thresholds: combined revenue (including intersegment), the larger absolute total of profitable vs. loss-making segments, and combined segment assets.',
          'Mark every segment meeting at least one 10% test as reportable.',
          'Divide total external revenue of reportable segments by total entity external revenue; if below 75%, add extra segments until external revenue reaches at least 75%.',
        ],
        trap: 'Netting profitable and loss-making segments together for the 10% profit test, or including intersegment sales in the 75% external revenue test, violates PFRS 8.',
        example:
          'Four segments have profits or losses of A +₱600,000, B +₱400,000, C −₱150,000, and D +₱80,000. Combined profits = ₱1,080,000 vs. combined losses = ₱150,000; 10% threshold = 10% × ₱1,080,000 = ₱108,000, so A, B, and C (|−₱150,000| ≥ ₱108,000) pass the profit or loss test while D does not.',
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
          'Medium-sized (PFRS for SMEs) = Total assets > ₱100,000,000 to ₱350,000,000 OR Total liabilities > ₱100,000,000 to ₱250,000,000',
          'Small entity (PFRS for Small Entities) = Total assets > ₱3,000,000 to ₱100,000,000 OR Total liabilities > ₱3,000,000 to ₱100,000,000',
          'Micro entity (Income tax basis or PFRS for Small Entities) = Total assets ≤ ₱3,000,000 AND Total liabilities ≤ ₱3,000,000',
        ],
        steps: [
          'Check public accountability first (listed, issuing public securities, or holding an SEC secondary license): if yes, Full PFRS and mandatory audit apply regardless of size.',
          'Compare both total assets and total liabilities against the size brackets; breaching either limit moves the entity up to the higher tier.',
          'Apply the SEC Memorandum Circular No. 4, Series of 2026 audit threshold: non-publicly accountable stock corporations with both assets and liabilities at or below ₱3,000,000 are exempt from mandatory audited financial statements.',
        ],
        trap: 'Treating a corporation with ₱2,500,000 assets and ₱3,500,000 liabilities as a micro entity misses the "OR" rule; exceeding ₱3,000,000 in either measure makes it a Small Entity requiring an audit.',
        example:
          'A non-publicly accountable corporation has total assets of ₱80,000,000 and total liabilities of ₱120,000,000. Because liabilities exceed ₱100,000,000 (falling in the ₱100,000,000 to ₱250,000,000 bracket), it is a Medium-sized entity required to use PFRS for SMEs and submit audited financial statements.',
      },
      {
        id: 'far-smes-borrowing-rd-goodwill',
        name: 'PFRS for SMEs: borrowing costs, R&D, and goodwill amortization',
        formulas: [
          'Borrowing costs expense (Section 25) = 100% of borrowing costs incurred (₱0 capitalized)',
          'R&D expense (Section 18) = 100% of research costs + 100% of internal development costs (₱0 capitalized)',
          'Annual goodwill and intangible amortization (Sections 18 and 19) = Cost ÷ Useful life (capped at 10 years if life cannot be reliably estimated)',
        ],
        steps: [
          'Expense all borrowing costs immediately even during construction of a qualifying asset.',
          'Expense all research and internal development costs immediately even after technical feasibility is met.',
          'Amortize goodwill and all intangible assets over their useful lives (maximum 10 years if not reliably estimable); note these computational rules stay unchanged in the Third Edition taking effect January 1, 2027.',
        ],
        trap: 'Capitalizing post-feasibility development costs or leaving goodwill unamortized applies Full PFRS rules instead of PFRS for SMEs.',
        example:
          'An SME incurs ₱300,000 construction loan interest, ₱200,000 research costs, ₱400,000 post-feasibility development costs, and acquires ₱1,000,000 goodwill with no reliably estimable life (10-year max). Total SME expense = ₱300,000 + ₱200,000 + ₱400,000 + (₱1,000,000 ÷ 10) = ₱1,000,000 (compared with only ₱200,000 under Full PFRS).',
      },
      {
        id: 'far-smes-ip-associates-investments-grants',
        name: 'PFRS for SMEs: investment property, associates, shares, and grants',
        formulas: [
          'Investment property fair value gain or (loss) (Section 16) = Ending fair value − Carrying amount (mandatory in P&L if fair value is measurable without undue cost or effort)',
          'Listed non-puttable shares P&L effect (Section 11) = (Ending fair value − Purchase price) − Transaction costs expensed',
          'Associate income (Section 14) = Dividends received (cost model), Share of profit (equity method), or Fair value change + Dividends (fair value model)',
          'Government grant income (Section 24) = 100% when receivable (no conditions), or 100% when performance conditions are met',
        ],
        trap: 'Spreading an unconditional asset grant over the asset\'s useful life (PAS 20) or electing fair value through OCI (FVOCI) for listed shares (PFRS 9) applies Full PFRS rules that PFRS for SMEs does not permit.',
        example:
          'An SME receives an unconditional ₱2,000,000 grant for 5-year machinery and buys listed ordinary shares for ₱1,000,000 plus ₱20,000 broker fee (year-end fair value ₱1,150,000). SME profit or loss includes the full ₱2,000,000 grant income immediately (vs. ₱400,000 under Full PFRS) plus net share gain of (₱1,150,000 − ₱1,000,000) − ₱20,000 = ₱130,000.',
      },
      {
        id: 'far-smes-leases-defined-benefit',
        name: 'PFRS for SMEs: operating leases and defined benefit plans',
        formulas: [
          'SME lessee operating lease expense (Section 20) = Total lease payments over lease term ÷ Lease term (₱0 right-of-use (ROU) asset and ₱0 lease liability)',
          'SME defined benefit actuarial gains or losses (Section 28) = Recognized in full in either profit or loss or OCI (consistent policy choice)',
        ],
        trap: 'Recognizing a right-of-use asset and lease liability for an SME\'s operating lease applies PFRS 16, whereas PFRS for SMEs retains the finance-vs-operating lease split (even in the Third Edition effective January 1, 2027).',
        example:
          'An SME signs a 4-year operating lease with Year 1 rent-free and Years 2 to 4 at ₱600,000 per year (total ₱1,800,000). SME annual rent expense = ₱1,800,000 ÷ 4 = ₱450,000, with ₱0 ROU asset and ₱0 lease liability (and ₱450,000 accrued rent payable at end of Year 1).',
      },
      {
        id: 'far-small-entities-computations',
        name: 'PFRS for Small Entities: leases, taxes, inventory, and biological assets',
        formulas: [
          'Small entity lessee expense (Section 15) = Total lease payments ÷ Lease term (all leases expensed straight-line; no capitalization)',
          'Small entity income tax (taxes payable option) = Taxable income × Tax rate (₱0 deferred tax asset or liability)',
          'Small entity inventory (Section 8) = Lower of Cost and Market value',
          'Small entity biological assets (Section 27) = Current market price (changes in P&L) OR Cost less depreciation and impairment',
        ],
        steps: [
          'Expense all lease payments straight-line over the lease term (no right-of-use (ROU) asset or finance lease liability), and expense all borrowing costs and R&D costs immediately.',
          'Under the taxes payable policy choice, record only current tax expense and ignore all temporary differences.',
          'Measure inventory at lower of cost and market value, biological assets at current market price or cost, and amortize goodwill and intangibles over useful life (max 10 years if not reliably estimable).',
        ],
        trap: 'Recording deferred taxes when a small entity elected the taxes payable method, or capitalizing an equipment lease as a finance lease, ignores PFRS for Small Entities\' simplifications.',
        example:
          'A small entity leases equipment for 5 years at ₱400,000 per year, pays ₱150,000 construction loan interest, has ₱2,000,000 taxable income (25% rate) plus a ₱300,000 warranty accrual, and elects the taxes payable method. Lease expense = ₱400,000 (₱0 ROU asset), interest expense = ₱150,000 (₱0 capitalized), and total income tax expense = ₱2,000,000 × 25% = ₱500,000 (₱0 deferred tax asset).',
      },
    ],
  },
];
