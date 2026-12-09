export type SpotErrorSubject = 'FAR' | 'AFAR' | 'AUD' | 'MAS';

export interface SpotErrorLine {
  label: string;
  amount?: number;
  note?: string;
}

export interface SpotErrorPuzzle {
  id: string;
  subject: SpotErrorSubject;
  topic: string;
  title: string;
  lines: SpotErrorLine[];
  errorIndex: number;
  explanation: string;
  fix: string;
}

export const SPOT_THE_ERROR_PUZZLES: SpotErrorPuzzle[] = [
  // =========================================================================
  // FAR (10 puzzles)
  // =========================================================================
  {
    id: 'far-cogs-1',
    subject: 'FAR',
    topic: 'Cost of Goods Sold',
    title: 'Cost of Goods Sold Computation',
    lines: [
      { label: 'Beginning merchandise inventory', amount: 180000 },
      { label: 'Gross purchases', amount: 640000 },
      { label: 'Freight-in', amount: 25000 },
      { label: 'Purchase returns and allowances', amount: -35000 },
      { label: 'Purchase discounts', amount: -10000 },
      { label: 'Cost of goods available for sale', amount: 800000 },
      { label: 'Ending merchandise inventory', amount: -210000 },
      { label: 'Cost of goods sold', amount: 610000 },
    ],
    errorIndex: 7,
    explanation:
      'Cost of goods available for sale is ₱800,000 (₱180,000 + ₱640,000 + ₱25,000 − ₱35,000 − ₱10,000). Deducting ending inventory of ₱210,000 gives ₱590,000, not ₱610,000.',
    fix: 'Change Cost of goods sold to ₱590,000 (₱800,000 − ₱210,000).',
  },
  {
    id: 'far-gp-1',
    subject: 'FAR',
    topic: 'Income Statement',
    title: 'Gross Profit Schedule',
    lines: [
      { label: 'Gross sales', amount: 1250000 },
      { label: 'Sales returns and allowances', amount: -45000 },
      { label: 'Sales discounts', amount: -25000 },
      { label: 'Net sales', amount: 1180000 },
      { label: 'Freight-out', amount: -30000, note: 'Deducted in gross profit' },
      { label: 'Cost of goods sold', amount: -720000 },
      { label: 'Gross profit', amount: 460000 },
    ],
    errorIndex: 4,
    explanation:
      'Freight-out is a distribution (selling) expense, not a deduction from net sales or part of cost of goods sold. Excluding it reconciles Net sales (₱1,180,000) less COGS (₱720,000) to Gross profit of ₱460,000.',
    fix: 'Remove Freight-out (₱30,000) from Gross Profit and present it under Distribution / Selling Expenses.',
  },
  {
    id: 'far-bank-1',
    subject: 'FAR',
    topic: 'Cash and Cash Equivalents',
    title: 'Bank Reconciliation — Adjusted Bank Balance',
    lines: [
      { label: 'Unadjusted balance per bank statement', amount: 420000 },
      { label: 'Add: Deposits in transit', amount: 95000 },
      { label: 'Add: Bank error — erroneous debit to account', amount: 15000 },
      { label: 'Less: Outstanding checks (excluding certified checks)', amount: -78000 },
      { label: 'Less: Bank service charge', amount: -2000, note: 'Unrecorded by depositor' },
      { label: 'Adjusted cash balance per bank', amount: 452000 },
    ],
    errorIndex: 4,
    explanation:
      'A bank service charge has already been deducted on the bank statement, so it is a book-side reconciling item, not a bank-side deduction. Without it, ₱420,000 + ₱95,000 + ₱15,000 − ₱78,000 = ₱452,000.',
    fix: 'Remove Bank service charge (₱2,000) from the bank side and deduct it on the book side instead.',
  },
  {
    id: 'far-bank-2',
    subject: 'FAR',
    topic: 'Cash and Cash Equivalents',
    title: 'Bank Reconciliation — Adjusted Book Balance',
    lines: [
      { label: 'Unadjusted cash balance per books', amount: 310000 },
      { label: 'Add: Note collected by bank (principal + interest)', amount: 54000 },
      { label: 'Less: NSF customer check', amount: -18000 },
      { label: 'Less: Bank service charge', amount: -1500 },
      { label: 'Less: Book error — check of ₱12,000 recorded as ₱21,000', amount: -9000 },
      { label: 'Adjusted cash balance per books', amount: 353500 },
    ],
    errorIndex: 4,
    explanation:
      'Recording a ₱12,000 check disbursement as ₱21,000 understated the book cash balance by ₱9,000. Correcting the error requires adding ₱9,000 back: ₱310,000 + ₱54,000 − ₱18,000 − ₱1,500 + ₱9,000 = ₱353,500.',
    fix: 'Add ₱9,000 instead of deducting it to reverse the ₱9,000 overstatement of disbursements.',
  },
  {
    id: 'far-cfo-1',
    subject: 'FAR',
    topic: 'Statement of Cash Flows',
    title: 'Operating Cash Flows — Indirect Method (PAS 7)',
    lines: [
      { label: 'Net income', amount: 500000 },
      { label: 'Add: Depreciation expense', amount: 85000 },
      { label: 'Add: Loss on sale of equipment', amount: 15000 },
      { label: 'Add: Increase in accounts receivable', amount: 40000 },
      { label: 'Less: Increase in merchandise inventory', amount: -25000 },
      { label: 'Add: Increase in accounts payable', amount: 30000 },
      { label: 'Net cash provided by operating activities', amount: 565000 },
    ],
    errorIndex: 3,
    explanation:
      'An increase in a current operating asset (accounts receivable) means revenue exceeded cash collections, so it must be deducted from net income. ₱500,000 + ₱85,000 + ₱15,000 − ₱40,000 − ₱25,000 + ₱30,000 = ₱565,000.',
    fix: 'Deduct Increase in accounts receivable (−₱40,000) instead of adding it.',
  },
  {
    id: 'far-dep-1',
    subject: 'FAR',
    topic: 'Property, Plant and Equipment',
    title: 'Double-Declining Balance Schedule (Cost ₱400,000, Salvage ₱40,000, 5 yrs)',
    lines: [
      { label: 'DDB annual rate (2 ÷ 5 years)', note: '40%' },
      { label: 'Year 1 depreciation (₱400,000 × 40%)', amount: 160000 },
      { label: 'Year 1 ending carrying amount', amount: 240000 },
      { label: 'Year 2 depreciation (₱240,000 × 40%)', amount: 96000 },
      { label: 'Year 2 ending carrying amount', amount: 144000 },
      { label: 'Year 3 depreciation (₱144,000 × 40%)', amount: 57600 },
      { label: 'Year 3 ending carrying amount', amount: 86400 },
      { label: 'Year 4 depreciation (₱86,400 × 40%)', amount: 46400 },
    ],
    errorIndex: 7,
    explanation:
      'In Year 4, 40% of the ₱86,400 carrying amount is ₱34,560, leaving a carrying amount of ₱51,840 (still above the ₱40,000 salvage value). ₱46,400 prematurely wrote the asset down to salvage value a year early.',
    fix: 'Change Year 4 depreciation to ₱34,560 (₱86,400 × 40%).',
  },
  {
    id: 'far-ppe-1',
    subject: 'FAR',
    topic: 'Property, Plant and Equipment',
    title: 'Capitalizable Cost of Machinery (PAS 16)',
    lines: [
      { label: 'Purchase price (net of trade discount)', amount: 800000 },
      { label: 'Non-refundable import duties', amount: 45000 },
      { label: 'Freight and transit insurance', amount: 20000 },
      { label: 'Site preparation and installation', amount: 35000 },
      { label: 'Staff training to operate the new machine', amount: 18000 },
      { label: 'Testing costs to verify proper functioning', amount: 12000 },
      { label: 'Total capitalizable cost of machinery', amount: 912000 },
    ],
    errorIndex: 4,
    explanation:
      'Under PAS 16, staff training costs are not directly attributable to bringing the asset to the location and condition necessary for it to operate as intended and must be expensed as incurred. Excluding ₱18,000 yields ₱912,000.',
    fix: 'Remove Staff training costs (₱18,000) and expense them immediately in profit or loss.',
  },
  {
    id: 'far-inv-1',
    subject: 'FAR',
    topic: 'Inventories',
    title: 'Lower of Cost and Net Realizable Value — Item-by-Item (PAS 2)',
    lines: [
      { label: 'Product A — Cost ₱120,000; NRV ₱135,000', amount: 120000, note: 'Carried at cost' },
      { label: 'Product B — Cost ₱95,000; NRV ₱82,000', amount: 82000, note: 'Carried at NRV' },
      { label: 'Product C — Cost ₱150,000; NRV ₱140,000', amount: 150000, note: 'Carried at cost' },
      { label: 'Product D — Cost ₱70,000; NRV ₱78,000', amount: 70000, note: 'Carried at cost' },
      { label: 'Total inventory carrying amount (PAS 2)', amount: 412000 },
    ],
    errorIndex: 2,
    explanation:
      'Under PAS 2, inventory is measured item-by-item at the lower of cost and NRV. For Product C, NRV (₱140,000) is lower than cost (₱150,000), requiring a ₱10,000 write-down so total inventory equals ₱412,000.',
    fix: 'Carry Product C at its NRV of ₱140,000 instead of cost of ₱150,000.',
  },
  {
    id: 'far-sfp-1',
    subject: 'FAR',
    topic: 'Statement of Financial Position',
    title: 'Current Assets Section (PAS 1)',
    lines: [
      { label: 'Cash and cash equivalents', amount: 260000 },
      { label: 'Accounts receivable, net of allowance', amount: 340000 },
      { label: 'Merchandise inventory', amount: 410000 },
      { label: 'Prepaid insurance (12-month policy)', amount: 24000 },
      { label: 'Cash restricted for plant expansion in 3 years', amount: 150000 },
      { label: 'Total current assets', amount: 1034000 },
    ],
    errorIndex: 4,
    explanation:
      'Under PAS 1, cash restricted from being exchanged or used to settle a liability for at least 12 months after the reporting period (such as a long-term plant expansion fund) is classified as a noncurrent asset. Excluding it gives ₱1,034,000.',
    fix: 'Reclassify Cash restricted for plant expansion (₱150,000) to Noncurrent Assets.',
  },
  {
    id: 'far-ar-1',
    subject: 'FAR',
    topic: 'Receivables',
    title: 'Bad Debt Expense via Aging of Accounts Receivable',
    lines: [
      { label: 'Ending accounts receivable', amount: 600000 },
      { label: 'Required ending allowance (5% of ending AR)', amount: 30000 },
      { label: 'Allowance balance before adjustment (credit)', amount: 8000 },
      { label: 'Write-offs recorded during the year', amount: 12000, note: 'Already reflected in pre-adj balance' },
      { label: 'Bad debt expense for the year', amount: 34000 },
    ],
    errorIndex: 4,
    explanation:
      'Because the ₱12,000 write-offs are already reflected in the ₱8,000 unadjusted credit balance of the allowance account, the required adjusting entry is simply ₱30,000 − ₱8,000 = ₱22,000.',
    fix: 'Change Bad debt expense to ₱22,000 (₱30,000 required allowance − ₱8,000 unadjusted credit balance).',
  },

  // =========================================================================
  // AFAR (6 puzzles)
  // =========================================================================
  {
    id: 'afar-part-1',
    subject: 'AFAR',
    topic: 'Partnership Accounting',
    title: 'Partnership Net Income Allocation (Net Income: ₱360,000)',
    lines: [
      { label: 'Salary allowance — Partner Ana', amount: 120000 },
      { label: 'Salary allowance — Partner Ben', amount: 80000 },
      { label: 'Interest on capital (10%) — Ana (₱300,000 × 10%)', amount: 30000 },
      { label: 'Interest on capital (10%) — Ben (₱200,000 × 10%)', amount: 20000 },
      { label: 'Residual profit to divide equally (50:50)', amount: 110000 },
      { label: 'Total share of Partner Ana', amount: 205000 },
      { label: 'Total share of Partner Ben', amount: 145000 },
    ],
    errorIndex: 6,
    explanation:
      'Partner Ben receives ₱80,000 salary + ₱20,000 interest + ₱55,000 residual share (50% of ₱110,000) = ₱155,000. Together with Ana’s ₱205,000, the total equals ₱360,000.',
    fix: 'Change Total share of Partner Ben to ₱155,000 (₱80,000 + ₱20,000 + ₱55,000).',
  },
  {
    id: 'afar-gw-1',
    subject: 'AFAR',
    topic: 'Business Combinations',
    title: 'Goodwill at Acquisition Date (PFRS 3 — 80% Acquired)',
    lines: [
      { label: 'Consideration transferred for 80% interest', amount: 960000 },
      { label: 'Fair value of non-controlling interest (20%)', amount: 240000 },
      { label: 'Acquisition-related legal and advisory fees', amount: 40000 },
      { label: 'Total consideration and NCI', amount: 1200000 },
      { label: 'Less: Fair value of identifiable net assets', amount: -1050000 },
      { label: 'Goodwill recognized', amount: 150000 },
    ],
    errorIndex: 2,
    explanation:
      'Under PFRS 3, acquisition-related costs such as legal and advisory fees are expensed as incurred and never capitalized into goodwill. Excluding them reconciles ₱960,000 + ₱240,000 − ₱1,050,000 = ₱150,000.',
    fix: 'Remove Acquisition-related legal and advisory fees (₱40,000) from goodwill and expense them in profit or loss.',
  },
  {
    id: 'afar-hob-1',
    subject: 'AFAR',
    topic: 'Home Office and Branch',
    title: 'Reconciliation of Investment in Branch Account',
    lines: [
      { label: 'Unadjusted Investment in Branch (Home Office books)', amount: 540000 },
      { label: 'Add: Branch net income not yet recorded by Home Office', amount: 75000 },
      { label: 'Less: Cash remittance in transit from Branch', amount: -45000 },
      { label: 'Less: Merchandise shipment in transit to Branch', amount: -30000 },
      { label: 'Adjusted Investment in Branch balance', amount: 570000 },
    ],
    errorIndex: 3,
    explanation:
      'The Home Office already debited Investment in Branch when it shipped the merchandise. A shipment in transit to the branch is a reconciling addition to Home Office Current on the Branch’s books, not a deduction on Home Office books.',
    fix: 'Remove Merchandise shipment in transit to Branch (₱30,000) from the Home Office side; add it on the Branch side.',
  },
  {
    id: 'afar-poc-1',
    subject: 'AFAR',
    topic: 'Construction Contracts',
    title: 'Cost-to-Cost Percentage of Completion — Year 1 (PFRS 15)',
    lines: [
      { label: 'Total contract price', amount: 5000000 },
      { label: 'Costs incurred in Year 1', amount: 1200000 },
      { label: 'Estimated remaining costs to complete', amount: 2800000 },
      { label: 'Total estimated contract costs', amount: 4000000 },
      { label: 'Percentage of completion (₱1,200,000 ÷ ₱4,000,000)', note: '30%' },
      { label: 'Revenue recognized in Year 1 (30% × ₱5,000,000)', amount: 1500000 },
      { label: 'Gross profit recognized in Year 1', amount: 450000 },
    ],
    errorIndex: 6,
    explanation:
      'Year 1 gross profit is Revenue recognized (₱1,500,000) minus Costs incurred (₱1,200,000) = ₱300,000, which also equals 30% of the ₱1,000,000 total estimated gross profit.',
    fix: 'Change Gross profit recognized in Year 1 to ₱300,000 (₱1,500,000 − ₱1,200,000).',
  },
  {
    id: 'afar-cogm-1',
    subject: 'AFAR',
    topic: 'Cost Accounting',
    title: 'Statement of Cost of Goods Manufactured',
    lines: [
      { label: 'Direct materials used', amount: 220000 },
      { label: 'Direct labor', amount: 180000 },
      { label: 'Factory overhead applied', amount: 140000 },
      { label: 'Total manufacturing costs', amount: 540000 },
      { label: 'Add: Beginning work in process', amount: 60000 },
      { label: 'Less: Ending work in process', amount: -75000 },
      { label: 'Cost of goods manufactured', amount: 555000 },
    ],
    errorIndex: 6,
    explanation:
      'Total work placed in process is ₱600,000 (₱540,000 + ₱60,000 beginning WIP). Deducting ending WIP of ₱75,000 yields Cost of goods manufactured of ₱525,000, not ₱555,000.',
    fix: 'Change Cost of goods manufactured to ₱525,000 (₱540,000 + ₱60,000 − ₱75,000).',
  },
  {
    id: 'afar-eup-1',
    subject: 'AFAR',
    topic: 'Process Costing',
    title: 'Equivalent Units of Production — Conversion (Weighted Average)',
    lines: [
      { label: 'Beginning WIP (60% complete as to conversion)', note: '2,000 units' },
      { label: 'Units started during the period', note: '10,000 units' },
      { label: 'Units completed and transferred out', note: '9,000 units' },
      { label: 'Ending WIP (40% complete as to conversion)', note: '3,000 units' },
      { label: 'EUP from units completed (9,000 × 100%)', note: '9,000 EUP' },
      { label: 'EUP from ending WIP (3,000 × 40%)', note: '1,200 EUP' },
      { label: 'Total EUP for conversion (Weighted Average)', note: '9,000 EUP' },
    ],
    errorIndex: 6,
    explanation:
      'Under the Weighted Average method, prior-period work on beginning WIP is NOT deducted. Total EUP equals units completed (9,000) plus ending WIP EUP (1,200) = 10,200 EUP. Deducting the 1,200 beginning WIP EUP applies only to FIFO.',
    fix: 'Change Total EUP for conversion (Weighted Average) to 10,200 EUP (9,000 + 1,200).',
  },

  // =========================================================================
  // MAS (6 puzzles)
  // =========================================================================
  {
    id: 'mas-cvp-1',
    subject: 'MAS',
    topic: 'CVP Analysis',
    title: 'Break-Even Sales Computation',
    lines: [
      { label: 'Selling price per unit', amount: 200 },
      { label: 'Variable manufacturing cost per unit', amount: -90 },
      { label: 'Variable selling expense per unit', amount: -30 },
      { label: 'Contribution margin per unit', amount: 80 },
      { label: 'Contribution margin ratio (₱80 ÷ ₱200)', note: '40%' },
      { label: 'Total fixed costs', amount: 480000 },
      { label: 'Break-even sales in pesos', amount: 800000 },
    ],
    errorIndex: 6,
    explanation:
      'Break-even sales in pesos equals Fixed costs ÷ Contribution margin ratio = ₱480,000 ÷ 0.40 = ₱1,200,000 (6,000 units × ₱200). Dividing by the 60% variable cost ratio produced ₱800,000 in error.',
    fix: 'Change Break-even sales in pesos to ₱1,200,000 (₱480,000 ÷ 40%).',
  },
  {
    id: 'mas-cm-1',
    subject: 'MAS',
    topic: 'Variable Costing',
    title: 'Contribution Margin Income Statement (10,000 units sold)',
    lines: [
      { label: 'Sales (10,000 units × ₱150)', amount: 1500000 },
      { label: 'Less: Variable manufacturing costs (10,000 × ₱65)', amount: -650000 },
      { label: 'Less: Variable selling & admin expenses (10,000 × ₱15)', amount: -150000 },
      { label: 'Less: Fixed factory overhead', amount: -200000, note: 'Deducted before contribution margin' },
      { label: 'Contribution margin', amount: 700000 },
      { label: 'Less: Total fixed costs (manufacturing + S&A)', amount: -420000 },
      { label: 'Operating income', amount: 280000 },
    ],
    errorIndex: 3,
    explanation:
      'In a variable costing (contribution margin) income statement, only variable costs are deducted from sales to arrive at Contribution margin (₱1,500,000 − ₱650,000 − ₱150,000 = ₱700,000). Fixed factory overhead is deducted below contribution margin.',
    fix: 'Remove Fixed factory overhead from above Contribution margin; include it in Total fixed costs below Contribution margin.',
  },
  {
    id: 'mas-var-1',
    subject: 'MAS',
    topic: 'Standard Costing & Variance Analysis',
    title: 'Direct Materials Variance Analysis (Actual qty purchased = used)',
    lines: [
      { label: 'Actual quantity purchased and used', note: '5,200 kg' },
      { label: 'Actual price per kg', amount: 48 },
      { label: 'Standard price per kg', amount: 50 },
      { label: 'Standard quantity allowed for actual output', note: '5,000 kg' },
      { label: 'Materials price variance: 5,200 × (₱48 − ₱50)', amount: 10400, note: 'Favorable' },
      { label: 'Materials quantity variance: (5,200 − 5,000) × ₱50', amount: 10000, note: 'Favorable' },
    ],
    errorIndex: 5,
    explanation:
      'Actual usage (5,200 kg) exceeded the standard quantity allowed (5,000 kg) by 200 kg. Using more material than standard produces a ₱10,000 Unfavorable variance, not Favorable.',
    fix: 'Change Materials quantity variance designation from Favorable to Unfavorable (₱10,000 U).',
  },
  {
    id: 'mas-var-2',
    subject: 'MAS',
    topic: 'Standard Costing & Variance Analysis',
    title: 'Direct Labor Variance Schedule',
    lines: [
      { label: 'Actual direct labor hours worked', note: '2,400 hrs' },
      { label: 'Actual labor rate per hour', amount: 125 },
      { label: 'Standard labor rate per hour', amount: 120 },
      { label: 'Standard hours allowed for actual output', note: '2,500 hrs' },
      { label: 'Labor rate variance: 2,400 × (₱125 − ₱120)', amount: 12000, note: 'Unfavorable' },
      { label: 'Labor efficiency variance: (2,400 − 2,500) × ₱125', amount: 12500, note: 'Favorable' },
    ],
    errorIndex: 5,
    explanation:
      'The labor efficiency variance is always priced at the standard labor rate: (AH − SH) × SR = (2,400 − 2,500) × ₱120 = ₱12,000 Favorable, not ₱12,500.',
    fix: 'Compute Labor efficiency variance using the standard rate: 100 hrs × ₱120 = ₱12,000 Favorable.',
  },
  {
    id: 'mas-rel-1',
    subject: 'MAS',
    topic: 'Relevant Costing',
    title: 'Incremental Analysis — Special Order (1,000 units at ₱110, Idle Capacity)',
    lines: [
      { label: 'Incremental revenue (1,000 × ₱110)', amount: 110000 },
      { label: 'Less: Direct materials (1,000 × ₱40)', amount: -40000 },
      { label: 'Less: Direct labor (1,000 × ₱25)', amount: -25000 },
      { label: 'Less: Variable overhead (1,000 × ₱15)', amount: -15000 },
      { label: 'Less: Allocated existing fixed factory overhead', amount: -20000 },
      { label: 'Net incremental profit from special order', amount: 30000 },
    ],
    errorIndex: 4,
    explanation:
      'With idle capacity, existing fixed factory overhead will be incurred whether or not the special order is accepted, making it irrelevant. Incremental profit is ₱110,000 − ₱40,000 − ₱25,000 − ₱15,000 = ₱30,000.',
    fix: 'Remove Allocated existing fixed factory overhead (₱20,000); it is unavoidable and irrelevant.',
  },
  {
    id: 'mas-bud-1',
    subject: 'MAS',
    topic: 'Master Budgeting',
    title: 'Cash Collections Budget — March (60% month of sale, 40% next month)',
    lines: [
      { label: 'February credit sales', amount: 400000 },
      { label: 'March credit sales', amount: 500000 },
      { label: 'Collections from February sales (40% × ₱400,000)', amount: 160000 },
      { label: 'Collections from March sales (60% × ₱500,000)', amount: 300000 },
      { label: 'Depreciation expense for March', amount: -25000 },
      { label: 'Total budgeted cash collections for March', amount: 460000 },
    ],
    errorIndex: 4,
    explanation:
      'A cash collections budget includes only cash inflows from customers. Depreciation is a non-cash expense and never affects cash collections (₱160,000 + ₱300,000 = ₱460,000).',
    fix: 'Remove Depreciation expense (₱25,000) from the cash collections budget.',
  },

  // =========================================================================
  // AUD (6 puzzles)
  // =========================================================================
  {
    id: 'aud-ar-1',
    subject: 'AUD',
    topic: 'Audit of Receivables',
    title: 'Substantive Procedures — Existence of Accounts Receivable',
    lines: [
      { label: 'Send positive confirmations directly to selected customers', note: 'Procedure 1' },
      { label: 'Vouch recorded receivable balances to sales invoices and delivery receipts', note: 'Procedure 2' },
      { label: 'Inspect subsequent cash collections after year-end for recorded debtors', note: 'Procedure 3' },
      { label: 'Review the aged trial balance to evaluate the allowance for doubtful accounts', note: 'Procedure 4' },
      { label: 'Compare customer names on the AR ledger against the approved customer master file', note: 'Procedure 5' },
    ],
    errorIndex: 3,
    explanation:
      'Evaluating the allowance for doubtful accounts using an aging schedule tests Valuation and Allocation (net realizable value). Confirmations, vouching to shipping documents, and inspecting subsequent collections all test Existence.',
    fix: 'Move Procedure 4 to the Valuation and Allocation audit program.',
  },
  {
    id: 'aud-ap-1',
    subject: 'AUD',
    topic: 'Audit of Payables',
    title: 'Substantive Procedures — Completeness of Accounts Payable',
    lines: [
      { label: 'Examine cash disbursements made after year-end for unrecorded liabilities', note: 'Procedure 1' },
      { label: 'Inspect unmatched receiving reports dated before year-end', note: 'Procedure 2' },
      { label: 'Review open vendor invoices received after year-end for prior-period goods', note: 'Procedure 3' },
      { label: 'Vouch recorded accounts payable entries back to purchase orders and invoices', note: 'Procedure 4' },
      { label: 'Reconcile vendor statements to the accounts payable subsidiary ledger', note: 'Procedure 5' },
    ],
    errorIndex: 3,
    explanation:
      'Testing Completeness requires starting from external evidence or source documents (receiving reports, subsequent disbursements, vendor statements) and tracing forward into the ledger. Vouching recorded payables back to invoices tests Existence.',
    fix: 'Replace Procedure 4; vouching from recorded payables back to source documents tests Existence, not Completeness.',
  },
  {
    id: 'aud-inv-1',
    subject: 'AUD',
    topic: 'Audit of Inventories',
    title: 'Substantive Procedures — Existence of Inventory',
    lines: [
      { label: 'Observe the client’s physical inventory count at year-end', note: 'Procedure 1' },
      { label: 'Select items from perpetual inventory records and locate them on the warehouse floor', note: 'Procedure 2' },
      { label: 'Obtain direct written confirmations for inventory held in public warehouses', note: 'Procedure 3' },
      { label: 'Test inventory items for slow-moving or obsolete stock to assess NRV write-downs', note: 'Procedure 4' },
      { label: 'Perform test counts of selected inventory tags and compare with recorded quantities', note: 'Procedure 5' },
    ],
    errorIndex: 3,
    explanation:
      'Observing physical counts, selecting from records to the warehouse floor, and confirming warehoused goods verify that recorded inventory exists. Identifying obsolete stock for NRV write-downs tests Valuation and Allocation.',
    fix: 'Move Procedure 4 to the Valuation and Allocation audit program.',
  },
  {
    id: 'aud-rev-1',
    subject: 'AUD',
    topic: 'Audit of Revenue Cycle',
    title: 'Substantive Procedures — Cutoff of Sales Revenue',
    lines: [
      { label: 'Inspect shipping documents for the last 5 days before and first 5 days after year-end', note: 'Procedure 1' },
      { label: 'Compare shipping dates on bills of lading with invoice recording dates in the sales journal', note: 'Procedure 2' },
      { label: 'Review credit memos issued early in the next period for year-end sales reversals', note: 'Procedure 3' },
      { label: 'Inspect board minutes for authorization of long-term bank borrowings', note: 'Procedure 4' },
      { label: 'Verify that FOB Destination shipments still in transit at year-end are excluded from current sales', note: 'Procedure 5' },
    ],
    errorIndex: 3,
    explanation:
      'Sales cutoff procedures focus on shipments and returns around the reporting date to confirm revenue is recorded in the proper period. Reviewing board minutes for bank borrowings addresses financing liabilities, not revenue cutoff.',
    fix: 'Remove Procedure 4; inspecting board minutes for debt authorization belongs to the audit of long-term debt.',
  },
  {
    id: 'aud-ic-1',
    subject: 'AUD',
    topic: 'Internal Control',
    title: 'Internal Control Design — Cash Receipts Cycle',
    lines: [
      { label: 'Mailroom clerk opens mail and prepares a prelisted schedule of cash receipts', note: 'Control 1' },
      { label: 'Cashier receives checks from mailroom and prepares the daily bank deposit', note: 'Control 2' },
      { label: 'Cashier posts customer payments to the accounts receivable subsidiary ledger', note: 'Control 3' },
      { label: 'Accounts receivable clerk posts remittances using only the remittance advices', note: 'Control 4' },
      { label: 'Independent accounting supervisor prepares the monthly bank reconciliation', note: 'Control 5' },
    ],
    errorIndex: 2,
    explanation:
      'Combining custody of cash (cashier) with recordkeeping in the AR ledger violates segregation of duties and enables lapping or theft concealment. Only the independent AR clerk should post customer payments.',
    fix: 'Remove Control 3; the cashier must have no access to the accounts receivable subsidiary ledger.',
  },
  {
    id: 'aud-ppe-1',
    subject: 'AUD',
    topic: 'Audit of Property, Plant and Equipment',
    title: 'Substantive Procedures — Rights & Obligations of PPE',
    lines: [
      { label: 'Inspect Transfer Certificates of Title (TCT) for land and buildings', note: 'Procedure 1' },
      { label: 'Examine purchase deeds, vehicle registrations, and vendor invoices for major equipment', note: 'Procedure 2' },
      { label: 'Review lease agreements to confirm whether right-of-use assets are properly identified', note: 'Procedure 3' },
      { label: 'Recalculate annual depreciation expense using the entity’s stated useful lives', note: 'Procedure 4' },
      { label: 'Inspect real property tax bills and insurance policies for named owner and loss payee', note: 'Procedure 5' },
    ],
    errorIndex: 3,
    explanation:
      'Inspecting titles, deeds, lease contracts, and tax bills verifies that the entity owns or controls the asset (Rights & Obligations). Recalculating depreciation verifies mathematical accuracy and carrying amounts (Valuation & Allocation).',
    fix: 'Move Procedure 4 to the Valuation and Allocation audit program.',
  },
];
