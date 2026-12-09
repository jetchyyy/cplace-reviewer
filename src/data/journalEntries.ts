export interface JournalLine {
  account: string;
  side: 'debit' | 'credit';
  amount: number;
}

export interface JournalEntryItem {
  id: string;
  subject: 'FAR' | 'AFAR';
  topic: string;
  prompt: string;
  lines: JournalLine[];
  distractors: string[];
  explanation: string;
}

export const JOURNAL_ENTRIES: JournalEntryItem[] = [
  // ── FAR: Sales & Purchases ───────────────────────────────────────────────
  {
    id: 'je-far-01',
    subject: 'FAR',
    topic: 'Cash Sales',
    prompt: 'Sold merchandise for ₱80,000 cash under the periodic inventory system. Ignore VAT.',
    lines: [
      { account: 'Cash', side: 'debit', amount: 80000 },
      { account: 'Sales Revenue', side: 'credit', amount: 80000 },
    ],
    distractors: ['Accounts Receivable', 'Cost of Goods Sold', 'Merchandise Inventory'],
    explanation:
      'Under the periodic inventory system, a cash sale is recorded by debiting Cash and crediting Sales Revenue. Cost of goods sold is determined only at period-end.',
  },
  {
    id: 'je-far-02',
    subject: 'FAR',
    topic: 'Credit Sales',
    prompt: 'Sold merchandise on account to a customer for ₱120,000, terms 2/10, n/30, under the periodic inventory system using the gross method. Ignore VAT.',
    lines: [
      { account: 'Accounts Receivable', side: 'debit', amount: 120000 },
      { account: 'Sales Revenue', side: 'credit', amount: 120000 },
    ],
    distractors: ['Cash', 'Sales Discounts', 'Unearned Revenue'],
    explanation:
      'Under the gross method, credit sales are recorded at the full invoice price by debiting Accounts Receivable and crediting Sales Revenue. Sales Discounts are recognized only if the customer pays within the discount period.',
  },
  {
    id: 'je-far-03',
    subject: 'FAR',
    topic: 'Inventory (Perpetual)',
    prompt: 'Sold merchandise for ₱150,000 on account under the perpetual inventory system. The merchandise had a cost of ₱90,000. Record the compound entry. Ignore VAT.',
    lines: [
      { account: 'Accounts Receivable', side: 'debit', amount: 150000 },
      { account: 'Sales Revenue', side: 'credit', amount: 150000 },
      { account: 'Cost of Goods Sold', side: 'debit', amount: 90000 },
      { account: 'Merchandise Inventory', side: 'credit', amount: 90000 },
    ],
    distractors: ['Purchases', 'Cash'],
    explanation:
      'Under the perpetual inventory system, each sale requires recognizing both the revenue (Dr Accounts Receivable, Cr Sales Revenue) and the cost of inventory sold (Dr Cost of Goods Sold, Cr Merchandise Inventory).',
  },
  {
    id: 'je-far-04',
    subject: 'FAR',
    topic: 'Inventory (Periodic)',
    prompt: 'Purchased merchandise on credit for ₱65,000, terms n/30, under the periodic inventory system. Ignore VAT.',
    lines: [
      { account: 'Purchases', side: 'debit', amount: 65000 },
      { account: 'Accounts Payable', side: 'credit', amount: 65000 },
    ],
    distractors: ['Merchandise Inventory', 'Cost of Goods Sold', 'Cash'],
    explanation:
      'Under the periodic inventory system, merchandise acquisitions are debited to the temporary Purchases account rather than Merchandise Inventory.',
  },
  {
    id: 'je-far-05',
    subject: 'FAR',
    topic: 'Inventory (Perpetual)',
    prompt: 'Purchased merchandise for ₱50,000 cash under the perpetual inventory system. Ignore VAT.',
    lines: [
      { account: 'Merchandise Inventory', side: 'debit', amount: 50000 },
      { account: 'Cash', side: 'credit', amount: 50000 },
    ],
    distractors: ['Purchases', 'Accounts Payable', 'Cost of Goods Sold'],
    explanation:
      'Under the perpetual inventory system, merchandise purchases are debited directly to Merchandise Inventory to keep the inventory balance continuously updated.',
  },
  {
    id: 'je-far-06',
    subject: 'FAR',
    topic: 'Inventory (Periodic)',
    prompt: 'Returned defective merchandise worth ₱12,000 to a supplier from a prior credit purchase under the periodic inventory system. Ignore VAT.',
    lines: [
      { account: 'Accounts Payable', side: 'debit', amount: 12000 },
      { account: 'Purchase Returns and Allowances', side: 'credit', amount: 12000 },
    ],
    distractors: ['Purchases', 'Merchandise Inventory', 'Sales Returns and Allowances'],
    explanation:
      'Under the periodic system, a return to a supplier reduces Accounts Payable (debit) and credits the contra-purchases account Purchase Returns and Allowances.',
  },

  // ── FAR: Accruals & Deferrals ────────────────────────────────────────────
  {
    id: 'je-far-07',
    subject: 'FAR',
    topic: 'Prepaid Expenses',
    prompt: 'Paid ₱36,000 cash for a one-year comprehensive insurance policy effective today. The company uses the asset method.',
    lines: [
      { account: 'Prepaid Insurance', side: 'debit', amount: 36000 },
      { account: 'Cash', side: 'credit', amount: 36000 },
    ],
    distractors: ['Insurance Expense', 'Accounts Payable', 'Unearned Revenue'],
    explanation:
      'Under the asset method, advance payment for future insurance coverage is initially recorded as an asset (Prepaid Insurance) and expensed over the coverage period.',
  },
  {
    id: 'je-far-08',
    subject: 'FAR',
    topic: 'Prepaid Expenses',
    prompt: 'On October 1, the company paid ₱60,000 for 6 months of office rent and debited Prepaid Rent. Record the December 31 year-end adjusting entry.',
    lines: [
      { account: 'Rent Expense', side: 'debit', amount: 30000 },
      { account: 'Prepaid Rent', side: 'credit', amount: 30000 },
    ],
    distractors: ['Cash', 'Rent Payable', 'Unearned Rent Revenue'],
    explanation:
      'Three months (October–December) out of the 6-month prepayment have expired: ₱60,000 × 3/6 = ₱30,000. Debit Rent Expense and credit Prepaid Rent.',
  },
  {
    id: 'je-far-09',
    subject: 'FAR',
    topic: 'Unearned Revenue',
    prompt: 'Received ₱48,000 cash in advance from a client for 4 months of monthly bookkeeping services. The company uses the liability method.',
    lines: [
      { account: 'Cash', side: 'debit', amount: 48000 },
      { account: 'Unearned Service Revenue', side: 'credit', amount: 48000 },
    ],
    distractors: ['Service Revenue', 'Accounts Receivable', 'Prepaid Expenses'],
    explanation:
      'Under PFRS 15 and the liability method, cash received before satisfying a performance obligation is recognized as a contract liability (Unearned Service Revenue).',
  },
  {
    id: 'je-far-10',
    subject: 'FAR',
    topic: 'Unearned Revenue',
    prompt: 'A company collected ₱48,000 in advance on November 1 for 4 months of equal monthly services (credited to Unearned Service Revenue). Record the December 31 adjusting entry.',
    lines: [
      { account: 'Unearned Service Revenue', side: 'debit', amount: 24000 },
      { account: 'Service Revenue', side: 'credit', amount: 24000 },
    ],
    distractors: ['Cash', 'Accounts Receivable', 'Service Expense'],
    explanation:
      'Two months (November and December) of services have been rendered by December 31: ₱48,000 × 2/4 = ₱24,000. Reduce the liability and recognize Service Revenue.',
  },
  {
    id: 'je-far-11',
    subject: 'FAR',
    topic: 'Accrued Expenses',
    prompt: 'At December 31 year-end, employees have earned ₱45,000 in salaries that will be paid on the next payday in January. Record the adjusting entry.',
    lines: [
      { account: 'Salaries Expense', side: 'debit', amount: 45000 },
      { account: 'Salaries Payable', side: 'credit', amount: 45000 },
    ],
    distractors: ['Cash', 'Prepaid Salaries', 'Accounts Payable'],
    explanation:
      'Under accrual accounting, salaries incurred but unpaid at the reporting date are accrued by debiting Salaries Expense and crediting Salaries Payable.',
  },
  {
    id: 'je-far-12',
    subject: 'FAR',
    topic: 'Accrued Interest',
    prompt: 'On October 1, the company issued a ₱200,000, 12% 6-month note payable. Record the accrued interest adjusting entry on December 31.',
    lines: [
      { account: 'Interest Expense', side: 'debit', amount: 6000 },
      { account: 'Interest Payable', side: 'credit', amount: 6000 },
    ],
    distractors: ['Cash', 'Notes Payable', 'Interest Income'],
    explanation:
      'Interest for 3 months (October 1 to December 31) is ₱200,000 × 12% × 3/12 = ₱6,000. Debit Interest Expense and credit Interest Payable.',
  },

  // ── FAR: Depreciation & Receivables ──────────────────────────────────────
  {
    id: 'je-far-13',
    subject: 'FAR',
    topic: 'Depreciation',
    prompt: 'Delivery equipment costing ₱500,000 has a residual value of ₱50,000 and an estimated useful life of 5 years. Record one full year of straight-line depreciation.',
    lines: [
      { account: 'Depreciation Expense', side: 'debit', amount: 90000 },
      { account: 'Accumulated Depreciation', side: 'credit', amount: 90000 },
    ],
    distractors: ['Equipment', 'Cash', 'Impairment Loss'],
    explanation:
      'Under PAS 16, annual straight-line depreciation is (Cost − Residual Value) ÷ Useful Life = (₱500,000 − ₱50,000) ÷ 5 = ₱90,000. Credit the contra-asset Accumulated Depreciation.',
  },
  {
    id: 'je-far-14',
    subject: 'FAR',
    topic: 'Allowance for Doubtful Accounts',
    prompt: 'At year-end, the required ending balance of Allowance for Doubtful Accounts is ₱35,000. The unadjusted credit balance is ₱10,000. Record the adjusting entry.',
    lines: [
      { account: 'Doubtful Accounts Expense', side: 'debit', amount: 25000 },
      { account: 'Allowance for Doubtful Accounts', side: 'credit', amount: 25000 },
    ],
    distractors: ['Accounts Receivable', 'Sales Returns and Allowances', 'Cash'],
    explanation:
      'The required adjustment is the difference between the desired ending allowance (₱35,000) and the existing credit balance (₱10,000), which is ₱25,000.',
  },
  {
    id: 'je-far-15',
    subject: 'FAR',
    topic: 'Write-off of Receivables',
    prompt: 'A customer owing ₱18,000 was declared bankrupt and the account is confirmed uncollectible. Write off the account under the allowance method.',
    lines: [
      { account: 'Allowance for Doubtful Accounts', side: 'debit', amount: 18000 },
      { account: 'Accounts Receivable', side: 'credit', amount: 18000 },
    ],
    distractors: ['Doubtful Accounts Expense', 'Cash', 'Sales Revenue'],
    explanation:
      'Under the allowance method, writing off a specific uncollectible account debits Allowance for Doubtful Accounts and credits Accounts Receivable. No expense is recognized at write-off.',
  },

  // ── FAR: Notes & Bonds ───────────────────────────────────────────────────
  {
    id: 'je-far-16',
    subject: 'FAR',
    topic: 'Notes Receivable',
    prompt: 'Collected in full a ₱100,000, 10%, 6-month note receivable at maturity. No interest was previously accrued.',
    lines: [
      { account: 'Cash', side: 'debit', amount: 105000 },
      { account: 'Notes Receivable', side: 'credit', amount: 100000 },
      { account: 'Interest Income', side: 'credit', amount: 5000 },
    ],
    distractors: ['Interest Receivable', 'Accounts Receivable'],
    explanation:
      'Interest for 6 months is ₱100,000 × 10% × 6/12 = ₱5,000. Total cash collected is ₱105,000, extinguishing Notes Receivable of ₱100,000 and recognizing ₱5,000 of Interest Income.',
  },
  {
    id: 'je-far-17',
    subject: 'FAR',
    topic: 'Notes Payable',
    prompt: 'Paid a ₱120,000, 10%, 6-month note payable in full at maturity. No interest was previously accrued.',
    lines: [
      { account: 'Notes Payable', side: 'debit', amount: 120000 },
      { account: 'Interest Expense', side: 'debit', amount: 6000 },
      { account: 'Cash', side: 'credit', amount: 126000 },
    ],
    distractors: ['Interest Payable', 'Accounts Payable'],
    explanation:
      'Interest for 6 months is ₱120,000 × 10% × 6/12 = ₱6,000. Debit Notes Payable (₱120,000) and Interest Expense (₱6,000), and credit Cash for ₱126,000.',
  },
  {
    id: 'je-far-18',
    subject: 'FAR',
    topic: 'Bonds Issued at Par',
    prompt: 'Issued ₱1,000,000 face value, 8%, 5-year bonds at 100 (par) for cash.',
    lines: [
      { account: 'Cash', side: 'debit', amount: 1000000 },
      { account: 'Bonds Payable', side: 'credit', amount: 1000000 },
    ],
    distractors: ['Premium on Bonds Payable', 'Discount on Bonds Payable', 'Ordinary Share Capital'],
    explanation:
      'When bonds are issued at 100 (par), issue proceeds equal face value: debit Cash and credit Bonds Payable for ₱1,000,000 with no premium or discount.',
  },
  {
    id: 'je-far-19',
    subject: 'FAR',
    topic: 'Bond Interest Payment',
    prompt: 'Paid the semiannual interest on ₱1,000,000 face value, 8% bonds that were issued at par. No interest was previously accrued.',
    lines: [
      { account: 'Interest Expense', side: 'debit', amount: 40000 },
      { account: 'Cash', side: 'credit', amount: 40000 },
    ],
    distractors: ['Interest Payable', 'Bonds Payable', 'Premium on Bonds Payable'],
    explanation:
      'For bonds issued at par, semiannual interest expense equals the cash interest paid: ₱1,000,000 × 8% × 6/12 = ₱40,000.',
  },

  // ── FAR: Equity (Shares, Dividends, Treasury) ────────────────────────────
  {
    id: 'je-far-20',
    subject: 'FAR',
    topic: 'Share Issuance at Premium',
    prompt: 'Issued 10,000 ordinary shares with ₱10 par value at ₱15 per share for cash.',
    lines: [
      { account: 'Cash', side: 'debit', amount: 150000 },
      { account: 'Ordinary Share Capital', side: 'credit', amount: 100000 },
      { account: 'Share Premium', side: 'credit', amount: 50000 },
    ],
    distractors: ['Retained Earnings', 'Gain on Share Issuance'],
    explanation:
      'Cash is debited for total proceeds (10,000 × ₱15 = ₱150,000). Ordinary Share Capital is credited at par (10,000 × ₱10 = ₱100,000), and the ₱50,000 excess is credited to Share Premium.',
  },
  {
    id: 'je-far-21',
    subject: 'FAR',
    topic: 'Dividends Declared',
    prompt: 'The Board of Directors declared a cash dividend of ₱5 per share on 20,000 outstanding ordinary shares, payable next month.',
    lines: [
      { account: 'Retained Earnings', side: 'debit', amount: 100000 },
      { account: 'Dividends Payable', side: 'credit', amount: 100000 },
    ],
    distractors: ['Cash', 'Share Premium', 'Dividend Expense'],
    explanation:
      'On the date of declaration, a cash dividend reduces Retained Earnings (₱5 × 20,000 = ₱100,000) and creates a current liability, Dividends Payable. Dividends are a distribution of equity, not an expense.',
  },
  {
    id: 'je-far-22',
    subject: 'FAR',
    topic: 'Dividends Paid',
    prompt: 'Paid the ₱100,000 cash dividend that was previously declared to ordinary shareholders.',
    lines: [
      { account: 'Dividends Payable', side: 'debit', amount: 100000 },
      { account: 'Cash', side: 'credit', amount: 100000 },
    ],
    distractors: ['Retained Earnings', 'Dividend Expense', 'Ordinary Share Capital'],
    explanation:
      'On the date of payment, the liability Dividends Payable is settled by debiting Dividends Payable and crediting Cash. Retained Earnings was already reduced at declaration.',
  },
  {
    id: 'je-far-23',
    subject: 'FAR',
    topic: 'Treasury Shares',
    prompt: 'Reacquired 2,000 of the company’s own ordinary shares (₱10 par) at ₱25 per share cash, using the cost method.',
    lines: [
      { account: 'Treasury Shares', side: 'debit', amount: 50000 },
      { account: 'Cash', side: 'credit', amount: 50000 },
    ],
    distractors: ['Ordinary Share Capital', 'Share Premium', 'Investment in Equity Securities'],
    explanation:
      'Under PAS 32 and the cost method, reacquired own shares are debited to the contra-equity account Treasury Shares at total cost (2,000 × ₱25 = ₱50,000), regardless of par value.',
  },
  {
    id: 'je-far-24',
    subject: 'FAR',
    topic: 'Treasury Shares',
    prompt: 'Reissued 2,000 treasury shares (originally reacquired at ₱20 per share) for ₱25 per share cash.',
    lines: [
      { account: 'Cash', side: 'debit', amount: 50000 },
      { account: 'Treasury Shares', side: 'credit', amount: 40000 },
      { account: 'Share Premium - Treasury', side: 'credit', amount: 10000 },
    ],
    distractors: ['Gain on Sale of Treasury Shares', 'Retained Earnings'],
    explanation:
      'Treasury Shares is credited at cost (2,000 × ₱20 = ₱40,000). Under PAS 32, the ₱10,000 excess over cost is credited to Share Premium - Treasury, never to profit or loss.',
  },

  // ── FAR: PPE Disposal ────────────────────────────────────────────────────
  {
    id: 'je-far-25',
    subject: 'FAR',
    topic: 'PPE Disposal (Gain)',
    prompt: 'Sold machinery with an original cost of ₱400,000 and accumulated depreciation of ₱280,000 for ₱150,000 cash.',
    lines: [
      { account: 'Cash', side: 'debit', amount: 150000 },
      { account: 'Accumulated Depreciation', side: 'debit', amount: 280000 },
      { account: 'Machinery', side: 'credit', amount: 400000 },
      { account: 'Gain on Disposal of Machinery', side: 'credit', amount: 30000 },
    ],
    distractors: ['Loss on Disposal of Machinery', 'Sales Revenue'],
    explanation:
      'Carrying amount is ₱400,000 − ₱280,000 = ₱120,000. Proceeds of ₱150,000 exceed carrying amount by ₱30,000, resulting in a Gain on Disposal of Machinery.',
  },
  {
    id: 'je-far-26',
    subject: 'FAR',
    topic: 'PPE Disposal (Loss)',
    prompt: 'Sold office equipment with an original cost of ₱300,000 and accumulated depreciation of ₱180,000 for ₱95,000 cash.',
    lines: [
      { account: 'Cash', side: 'debit', amount: 95000 },
      { account: 'Accumulated Depreciation', side: 'debit', amount: 180000 },
      { account: 'Loss on Disposal of Equipment', side: 'debit', amount: 25000 },
      { account: 'Equipment', side: 'credit', amount: 300000 },
    ],
    distractors: ['Gain on Disposal of Equipment', 'Depreciation Expense'],
    explanation:
      'Carrying amount is ₱300,000 − ₱180,000 = ₱120,000. Proceeds of ₱95,000 are ₱25,000 below carrying amount, resulting in a Loss on Disposal of Equipment.',
  },

  // ── FAR: Petty Cash & Bank Reconciliation ────────────────────────────────
  {
    id: 'je-far-27',
    subject: 'FAR',
    topic: 'Petty Cash Fund',
    prompt: 'Established an imprest petty cash fund of ₱10,000 by drawing a check on the company’s bank account.',
    lines: [
      { account: 'Petty Cash Fund', side: 'debit', amount: 10000 },
      { account: 'Cash in Bank', side: 'credit', amount: 10000 },
    ],
    distractors: ['Miscellaneous Expense', 'Cash Short or Over', 'Accounts Payable'],
    explanation:
      'Establishing a petty cash fund transfers cash from Cash in Bank to the Petty Cash Fund asset account. No expense is recorded upon establishment.',
  },
  {
    id: 'je-far-28',
    subject: 'FAR',
    topic: 'Petty Cash Fund',
    prompt: 'Replenished the ₱10,000 imprest petty cash fund. Petty cash vouchers show ₱3,000 for office supplies and ₱2,000 for transportation, with ₱5,000 cash remaining on hand.',
    lines: [
      { account: 'Office Supplies Expense', side: 'debit', amount: 3000 },
      { account: 'Transportation Expense', side: 'debit', amount: 2000 },
      { account: 'Cash in Bank', side: 'credit', amount: 5000 },
    ],
    distractors: ['Petty Cash Fund', 'Cash Short or Over'],
    explanation:
      'Under the imprest system, replenishment debits the specific expense accounts supported by vouchers and credits Cash in Bank. The Petty Cash Fund account is not touched during normal replenishment.',
  },
  {
    id: 'je-far-29',
    subject: 'FAR',
    topic: 'Bank Reconciliation',
    prompt: 'The monthly bank statement shows a ₱1,500 bank service charge not yet recorded in the company’s books. Record the book adjusting entry.',
    lines: [
      { account: 'Bank Service Charge', side: 'debit', amount: 1500 },
      { account: 'Cash in Bank', side: 'credit', amount: 1500 },
    ],
    distractors: ['Accounts Payable', 'Interest Expense', 'Petty Cash Fund'],
    explanation:
      'A bank service charge is a bank debit memo that reduces the depositor’s cash balance: debit Bank Service Charge and credit Cash in Bank.',
  },
  {
    id: 'je-far-30',
    subject: 'FAR',
    topic: 'Bank Reconciliation',
    prompt: 'The bank returned a customer’s ₱25,000 check marked NSF (not sufficient funds) that had been deposited for a prior credit sale. Record the book adjusting entry.',
    lines: [
      { account: 'Accounts Receivable', side: 'debit', amount: 25000 },
      { account: 'Cash in Bank', side: 'credit', amount: 25000 },
    ],
    distractors: ['Doubtful Accounts Expense', 'Sales Returns and Allowances', 'Bank Service Charge'],
    explanation:
      'An NSF check reinstates the claim against the customer (debit Accounts Receivable) and reduces Cash in Bank (credit Cash in Bank).',
  },
  {
    id: 'je-far-31',
    subject: 'FAR',
    topic: 'Bank Reconciliation',
    prompt: 'The bank statement shows a credit memo of ₱52,000 for a customer’s ₱50,000 note plus ₱2,000 interest collected by the bank on the company’s behalf. No interest was previously accrued. Record the book adjusting entry.',
    lines: [
      { account: 'Cash in Bank', side: 'debit', amount: 52000 },
      { account: 'Notes Receivable', side: 'credit', amount: 50000 },
      { account: 'Interest Income', side: 'credit', amount: 2000 },
    ],
    distractors: ['Accounts Receivable', 'Interest Receivable'],
    explanation:
      'A bank credit memo for note collection increases Cash in Bank for the total collected (₱52,000), derecognizes Notes Receivable (₱50,000), and recognizes Interest Income (₱2,000).',
  },

  // ── AFAR: Partnership Accounting ─────────────────────────────────────────
  {
    id: 'je-afar-01',
    subject: 'AFAR',
    topic: 'Partnership Formation',
    prompt: 'Upon forming a partnership, partner Dela Cruz invests ₱100,000 cash and delivery equipment with a historical cost of ₱200,000 and an agreed fair value of ₱140,000. Record Dela Cruz’s investment.',
    lines: [
      { account: 'Cash', side: 'debit', amount: 100000 },
      { account: 'Equipment', side: 'debit', amount: 140000 },
      { account: 'Dela Cruz, Capital', side: 'credit', amount: 240000 },
    ],
    distractors: ['Accumulated Depreciation', 'Gain on Contribution'],
    explanation:
      'Noncash assets contributed to a partnership are recorded at agreed fair value (₱140,000), with no carryover of prior accumulated depreciation. Total capital credit is ₱100,000 + ₱140,000 = ₱240,000.',
  },
  {
    id: 'je-afar-02',
    subject: 'AFAR',
    topic: 'Partnership Admission (Purchase)',
    prompt: 'Santos buys 50% of Cruz’s ₱300,000 partnership capital interest directly from Cruz for ₱180,000 cash. Record Santos’s admission on the partnership books (no asset revaluation).',
    lines: [
      { account: 'Cruz, Capital', side: 'debit', amount: 150000 },
      { account: 'Santos, Capital', side: 'credit', amount: 150000 },
    ],
    distractors: ['Cash', 'Gain on Sale of Interest', 'Bonus to Old Partner'],
    explanation:
      'Admission by purchase is a personal transaction between partners. The partnership only transfers the book value of the interest sold (50% × ₱300,000 = ₱150,000) from Cruz, Capital to Santos, Capital.',
  },
  {
    id: 'je-afar-03',
    subject: 'AFAR',
    topic: 'Partnership Admission (Bonus)',
    prompt: 'Cruz (₱200,000 capital) and Reyes (₱300,000 capital) share profits and losses equally. Santos invests ₱300,000 cash for a 25% interest in the new total capital of ₱800,000 using the bonus method. Record Santos’s admission.',
    lines: [
      { account: 'Cash', side: 'debit', amount: 300000 },
      { account: 'Santos, Capital', side: 'credit', amount: 200000 },
      { account: 'Cruz, Capital', side: 'credit', amount: 50000 },
      { account: 'Reyes, Capital', side: 'credit', amount: 50000 },
    ],
    distractors: ['Goodwill', 'Share Premium'],
    explanation:
      'Santos’s 25% credit is ₱800,000 × 25% = ₱200,000. The ₱100,000 excess paid over capital credited is a bonus to the old partners, allocated equally (₱50,000 each to Cruz and Reyes).',
  },
  {
    id: 'je-afar-04',
    subject: 'AFAR',
    topic: 'Partnership Profit Distribution',
    prompt: 'The partnership earned net income of ₱200,000. Partners Cruz and Reyes share profits and losses in a 60:40 ratio. Close Income Summary to the partners’ capital accounts.',
    lines: [
      { account: 'Income Summary', side: 'debit', amount: 200000 },
      { account: 'Cruz, Capital', side: 'credit', amount: 120000 },
      { account: 'Reyes, Capital', side: 'credit', amount: 80000 },
    ],
    distractors: ['Retained Earnings', 'Cash'],
    explanation:
      'Partnership net income is closed directly from Income Summary to each partner’s capital account according to the profit-and-loss ratio: Cruz gets ₱120,000 (60%) and Reyes gets ₱80,000 (40%).',
  },

  // ── AFAR: Home Office & Branch Accounting ────────────────────────────────
  {
    id: 'je-afar-05',
    subject: 'AFAR',
    topic: 'Home Office–Branch (Cash Transfer)',
    prompt: 'The Home Office transfers ₱150,000 cash to its Cebu Branch to start operations. Record the entry on the Home Office books.',
    lines: [
      { account: 'Investment in Branch', side: 'debit', amount: 150000 },
      { account: 'Cash', side: 'credit', amount: 150000 },
    ],
    distractors: ['Home Office', 'Due to Branch', 'Operating Expense'],
    explanation:
      'On the Home Office books, assets transferred to a branch increase the reciprocal asset account Investment in Branch (debit) and reduce Cash (credit).',
  },
  {
    id: 'je-afar-06',
    subject: 'AFAR',
    topic: 'Home Office–Branch (Shipments)',
    prompt: 'The Home Office ships merchandise costing ₱200,000 to its Davao Branch billed at cost under the periodic inventory system. Record the entry on the Home Office books.',
    lines: [
      { account: 'Investment in Branch', side: 'debit', amount: 200000 },
      { account: 'Shipments to Branch', side: 'credit', amount: 200000 },
    ],
    distractors: ['Sales Revenue', 'Shipments from Home Office', 'Allowance for Overvaluation of Branch Inventory'],
    explanation:
      'Internal shipments at cost are not sales. On the Home Office books (periodic system), debit Investment in Branch and credit Shipments to Branch (a deduction from goods available for sale).',
  },
  {
    id: 'je-afar-07',
    subject: 'AFAR',
    topic: 'Home Office–Branch (Shipments)',
    prompt: 'The Davao Branch receives merchandise billed at cost of ₱200,000 from the Home Office under the periodic inventory system. Record the entry on the Branch books.',
    lines: [
      { account: 'Shipments from Home Office', side: 'debit', amount: 200000 },
      { account: 'Home Office', side: 'credit', amount: 200000 },
    ],
    distractors: ['Purchases', 'Accounts Payable', 'Investment in Branch'],
    explanation:
      'On the Branch books (periodic system), merchandise received from the home office is debited to Shipments from Home Office and credited to the reciprocal equity account Home Office.',
  },
  {
    id: 'je-afar-08',
    subject: 'AFAR',
    topic: 'Home Office–Branch (Branch Income)',
    prompt: 'At year-end, the Cebu Branch reports net income of ₱85,000. Record the closing entry for net income on the Branch books.',
    lines: [
      { account: 'Income Summary', side: 'debit', amount: 85000 },
      { account: 'Home Office', side: 'credit', amount: 85000 },
    ],
    distractors: ['Retained Earnings', 'Investment in Branch', 'Branch Income'],
    explanation:
      'A branch has no Retained Earnings account; its Income Summary is closed to the reciprocal Home Office account, increasing the Home Office equity in the branch.',
  },
];
