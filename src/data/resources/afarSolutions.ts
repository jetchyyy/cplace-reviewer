import type { SolutionGroup } from './types';

export const AFAR_SOLUTIONS: SolutionGroup[] = [
  {
    id: 'afar-partnership-accounting',
    topic: 'Partnership Accounting',
    items: [
      {
        id: 'afar-partnership-formation',
        name: 'Partnership formation and initial capital credit',
        formulas: [
          'Partner net contribution = Cash + Agreed or fair value of noncash assets − Liabilities assumed',
          'Capital credit (bonus method) = Total net contributions × Agreed capital %',
          'Formation bonus received (or given if negative) = Capital credit − Partner net contribution',
        ],
        steps: [
          'Value noncash assets at agreed value, or fair value if none is agreed (Civil Code Art. 1787).',
          'Deduct liabilities assumed by the partnership to find each partner\'s net contribution.',
          'Under the bonus method, transfer any difference between agreed credit and net contribution.',
        ],
        trap: 'Ignoring a liability assumed by the partnership or using book value instead of agreed or fair value.',
        example: 'Reyes puts in ₱400,000 cash. Lopez puts in equipment (fair value ₱300,000) with a ₱50,000 assumed loan (net ₱250,000). Total capital = ₱650,000. For equal 50% credits (bonus method), each gets ₱325,000 (₱75,000 bonus from Reyes to Lopez).',
      },
      {
        id: 'afar-partnership-profit-sharing',
        name: 'Profit sharing with salaries, interest, and bonus',
        formulas: [
          'Weighted average capital = Sum of (Capital balance × Months unchanged ÷ 12)',
          'Interest allowance = Weighted average capital × Annual interest rate',
          'Bonus before bonus = Bonus rate × Base income',
          'Bonus after bonus = (Bonus rate ÷ (1 + Bonus rate)) × Base income before bonus',
          'Partner share = Salary + Interest + Bonus + (Residual income or deficiency × Residual P&L %)',
        ],
        steps: [
          'Compute salaries, interest, and bonus in the exact order stated in the agreement.',
          'For a bonus after salary and bonus, deduct salary first, then multiply by Rate ÷ (1 + Rate).',
          'Allocate any remaining residual (even if negative) in the residual P&L ratio.',
        ],
        trap: 'Stopping salaries and interest when net income is low, or multiplying by the raw bonus rate when "after bonus" applies.',
        example: 'Net income is ₱670,000. C gets ₱120,000 salary and a 10% bonus after salary and bonus; residual is 50:30:20 (A:B:C). Bonus = (0.10 ÷ 1.10) × (₱670,000 − ₱120,000) = ₱50,000. Residual = ₱500,000 (C gets 20% = ₱100,000). C\'s share = ₱270,000.',
      },
      {
        id: 'afar-partnership-admission-bonus',
        name: 'Admission of a partner under purchase and bonus methods',
        formulas: [
          'Purchase of interest transfer = Selling partner capital × % purchased',
          'Total agreed capital (bonus method) = Old partners\' capital + New partner investment',
          'New partner credit = Total agreed capital × New partner interest %',
          'Bonus to old partners (or to new if negative) = New investment − New partner credit',
        ],
        steps: [
          'For a purchase of interest, transfer only capital between partners; ignore personal cash paid.',
          'For admission by investment (bonus method), allocate the bonus among old partners in their old P&L ratio.',
        ],
        trap: 'Recording personal cash paid in a purchase of interest, or splitting an admission bonus using the new P&L ratio.',
        example: 'Cruz (₱240,000) and Reyes (₱160,000) share P&L 60:40. Santos invests ₱200,000 for 25% (bonus method). Total capital = ₱600,000; Santos gets ₱150,000. Bonus to old partners = ₱50,000 (Cruz +₱30,000 to ₱270,000; Reyes +₱20,000 to ₱180,000).',
      },
      {
        id: 'afar-partnership-admission-revaluation',
        name: 'Admission of a partner with asset revaluation',
        formulas: [
          'Implied total capital = New partner investment ÷ New partner interest %',
          'Asset revaluation (downward if negative) = Implied total capital − (Old capital + New investment)',
          'Old partner adjusted capital = Old capital + (Asset revaluation × Old P&L %)',
        ],
        steps: [
          'If specific assets are appraised before admission, allocate that gain or loss to old partners first.',
          'For implied revaluation, divide the new investment by the new % to get implied total capital.',
          'Allocate positive (upward) or negative (write-down) revaluation to old partners in their old P&L ratio.',
          'Credit the new partner for their actual investment.',
        ],
        trap: 'Crediting part of the asset revaluation to the new partner, or ignoring a downward revaluation when implied capital is below contributed capital.',
        example: 'Abad (₱300,000) and Bello (₱200,000) share P&L 60:40. Cortez invests ₱200,000 for 25% under implied asset revaluation. Implied capital = ₱200,000 ÷ 25% = ₱800,000. Revaluation = ₱800,000 − ₱700,000 = ₱100,000. Ending capital: Abad ₱360,000, Bello ₱240,000, Cortez ₱200,000.',
      },
      {
        id: 'afar-partnership-withdrawal-bonus-revaluation',
        name: 'Withdrawal or retirement under bonus and revaluation methods',
        formulas: [
          'Retiring adjusted capital = Capital + Interim profit − Drawings + Share of revaluation',
          'Bonus to retiring partner (or to remaining if negative) = Settlement paid − Retiring adjusted capital',
          'Remaining partner capital = Adjusted capital − (Bonus × (Partner P&L % ÷ Remaining P&L %))',
          'Total implied revaluation (full method) = (Settlement − Retiring adjusted capital) ÷ Retiring P&L %',
        ],
        steps: [
          'Update all capitals for interim profit, drawings, and any specific asset revaluation first.',
          'Under the bonus method, allocate the bonus to remaining partners in their relative P&L ratio.',
          'Under full revaluation, credit (or debit) all partners in the old P&L ratio before paying the retiree.',
        ],
        trap: 'Using a remaining partner\'s original P&L % instead of their relative share among remaining partners only.',
        example: 'A (₱250,000), B (₱200,000), C (₱150,000) share 50:30:20. Assets revalue up ₱60,000 (A +₱30,000, B +₱18,000, C +₱12,000 to ₱162,000). C retires for ₱190,000 (bonus method). Bonus ₱28,000 splits 5:3: A bears ₱17,500, ending at ₱262,500.',
      },
      {
        id: 'afar-partnership-lump-sum-liquidation',
        name: 'Lump-sum liquidation, right of offset, and insolvent partners',
        formulas: [
          'Realization gain or (loss) = Cash proceeds − Noncash book value − Liquidation expenses',
          'Partner net interest = Capital + Partner loan payable − Partner receivable + Realization share',
          'Max personal contribution = max(0, Personal assets − Personal liabilities)',
          'Absorbed deficiency = Uncollectible deficiency × (Solvent partner P&L % ÷ Sum of solvent partners\' P&L %)',
        ],
        steps: [
          'Allocate realization gain or loss (including liquidation expenses) in the P&L ratio.',
          'Pay outside creditors first under Civil Code Art. 1839.',
          'Apply right of offset by combining any partner loan payable with that partner\'s deficiency.',
          'Collect personal free assets from deficient partners; split uncollectible deficits among solvent partners.',
          'Verify that final payments to partners equal remaining cash.',
        ],
        trap: 'Paying a partner\'s loan in cash while that partner has a capital deficiency instead of offsetting it first.',
        example: 'Cash ₱0, noncash ₱208,000, outside liabilities ₱30,000; A ₱90,000, B ₱70,000, C ₱10,000 + ₱8,000 loan (40:40:20). Noncash sells for ₱88,000 (loss ₱120,000). After loss: A ₱42,000, B ₱22,000, C −₱14,000 (+₱8,000 loan = −₱6,000). Insolvent C\'s −₱6,000 splits equally: A gets ₱39,000, B ₱19,000 (= ₱58,000 cash).',
      },
      {
        id: 'afar-partnership-safe-payments',
        name: 'Installment liquidation using schedule of safe payments',
        formulas: [
          'Cash available to partners = Cash on hand − Unpaid outside liabilities − Cash withheld for expenses',
          'Partner total interest = Capital + Partner loan payable − Partner receivable',
          'Maximum possible loss = Remaining noncash assets + Cash withheld for expenses',
          'Safe payment = Partner total interest − Share of max possible loss − Absorbed hypothetical deficits',
        ],
        steps: [
          'Combine each partner\'s capital and loan balance into one total interest.',
          'Assume unsold noncash assets are worthless and withheld cash is spent; allocate this loss in P&L ratio.',
          'Reallocate all negative balances to positive-balance partners in their relative P&L ratio.',
          'Check that final positive balances sum exactly to cash available to partners.',
        ],
        trap: 'Forgetting to add cash withheld for future liquidation expenses to unsold noncash assets in maximum possible loss.',
        example: 'Cash ₱110,000, outside liabilities ₱40,000, withheld ₱10,000, noncash ₱250,000. Interests (40:40:20): A ₱170,000, B ₱120,000, C ₱30,000. Cash available = ₱60,000; max loss = ₱260,000 (A −₱104,000, B −₱104,000, C −₱52,000), leaving A ₱66,000, B ₱16,000, C −₱22,000. Split C equally: A ₱55,000, B ₱5,000, C ₱0.',
      },
      {
        id: 'afar-partnership-cash-priority-program',
        name: 'Installment liquidation using cash priority program',
        formulas: [
          'Loss absorption capacity (LAC) = Partner total interest ÷ Partner P&L ratio',
          'Priority cash to top partner = (Highest LAC − Next LAC) × Top partner P&L ratio',
          'Priority cash to tied partners = (Current LAC − Next lower LAC) × Each tied partner P&L ratio',
        ],
        steps: [
          'Compute each partner\'s total interest (capital plus loan minus receivable) and divide by P&L ratio.',
          'Rank partners from highest LAC to lowest; the highest LAC partner is paid first.',
          'Step down the top LAC(s) to the next lower LAC until all partners tie.',
          'Split all cash beyond the priority tiers in the regular P&L ratio.',
        ],
        trap: 'Paying the partner with the largest capital balance first instead of the highest Loss Absorption Capacity.',
        example: 'A ₱90,000, B ₱100,000, C ₱50,000 (30:50:20). LAC: A ₱300,000, C ₱250,000, B ₱200,000. Priority 1 (A to ₱250,000): ₱50,000 × 30% = ₱15,000 to A. Priority 2 (A & C to ₱200,000): A ₱15,000, C ₱10,000 (subtotal ₱25,000). On ₱60,000 cash, the extra ₱20,000 splits 30:50:20: A ₱36,000, B ₱10,000, C ₱14,000.',
      },
    ],
  },
  {
    id: 'afar-corporate-liquidation',
    topic: 'Corporate Liquidation',
    items: [
      {
        id: 'afar-corp-liq-statement-of-affairs',
        name: 'Statement of affairs: net free assets and estimated deficiency',
        formulas: [
          'Excess from fully secured assets = Realizable value of collateral − Fully secured claims',
          'Total free assets = Unpledged free assets at realizable value + Excess from fully secured assets',
          'Net free assets = Total free assets − Unsecured liabilities with priority',
          'Total unsecured without priority = Regular unsecured + (Partially secured claims − Collateral value)',
          'Estimated deficiency = Total unsecured without priority − Net free assets',
        ],
        steps: [
          'Value all assets at estimated realizable value and group as fully secured, partially secured, or free.',
          'Deduct priority liabilities (taxes, wages, liquidation expenses) from total free assets.',
          'Add the unsecured balance of partially secured claims to regular unsecured claims.',
        ],
        trap: 'Listing accrued interest on a secured loan as an unsecured claim instead of adding it to the secured principal.',
        example: 'Free assets ₱350,000; fully secured collateral ₱250,000 vs ₱180,000 claims (excess ₱70,000); partially secured ₱120,000 vs ₱220,000 (unsecured ₱100,000); priority ₱60,000; regular unsecured ₱500,000. Net free = ₱420,000 − ₱60,000 = ₱360,000; unsecured = ₱600,000; deficiency = ₱240,000.',
      },
      {
        id: 'afar-corp-liq-recovery-percentage',
        name: 'Estimated recovery percentage and creditor recovery',
        formulas: [
          'Estimated recovery % = Net free assets ÷ Total unsecured claims without priority',
          'Partially secured recovery = Collateral realizable value + ((Claim − Collateral) × Recovery %)',
          'Unsecured creditor recovery = Unsecured claim × Recovery %',
        ],
        steps: [
          'Fully secured and priority creditors recover 100% (if total free assets cover priority claims).',
          'For partially secured claims, apply the recovery % only to the unsecured deficiency above collateral.',
        ],
        trap: 'Multiplying the recovery % by the full partially secured claim instead of only the unsecured portion.',
        example: 'Net free assets are ₱205,000 and total unsecured claims without priority are ₱410,000 (recovery rate = 50%). Bank A holds a ₱150,000 note secured by inventory worth ₱110,000 (unsecured ₱40,000). Bank A recovers ₱110,000 + (₱40,000 × 50%) = ₱130,000.',
      },
      {
        id: 'afar-corp-liq-statement-of-deficiency',
        name: 'Statement of deficiency reconciliation',
        formulas: [
          'Estimated net loss = Estimated asset losses − Estimated asset gains + Unrecorded liquidation liabilities',
          'Estimated deficiency to unsecured creditors = Estimated net loss − Total shareholders\' equity (book value)',
        ],
        steps: [
          'Compare each asset\'s realizable value with book value to find estimated losses and gains.',
          'Add unrecorded liabilities and estimated liquidation expenses to losses.',
          'Deduct total shareholders\' equity per books to reconcile to the estimated deficiency.',
        ],
        trap: 'Omitting unrecorded administrative liquidation expenses or accrued interest from the loss side.',
        example: 'Assets have ₱1,000,000 book value and ₱650,000 realizable value (net loss ₱350,000). Estimated liquidation expenses are ₱40,000 and book equity is ₱150,000. Estimated net loss = ₱350,000 + ₱40,000 = ₱390,000. Estimated deficiency = ₱390,000 − ₱150,000 = ₱240,000.',
      },
      {
        id: 'afar-corp-liq-realization-liquidation',
        name: 'Statement of realization and liquidation net gain or loss',
        formulas: [
          'Debits = Assets to be realized + Assets acquired + Liabilities liquidated + Liabilities not liquidated + Supp. charges',
          'Credits = Liabilities to be liquidated + Liabilities assumed + Assets realized + Assets not realized + Supp. credits',
          'Net gain or (loss) = Total credits − Total debits',
        ],
        steps: [
          'Exclude beginning cash from Assets to be realized.',
          'Put opening noncash assets, new assets, paid and ending liabilities, and expenses on the debit side.',
          'Put opening and new liabilities, asset proceeds, ending noncash assets, and revenues on the credit side.',
        ],
        trap: 'Putting beginning cash in Assets to be realized or flipping Liabilities liquidated (debit) and Assets realized (credit).',
        example: 'Debits: to realize ₱600,000, acquired ₱50,000, liab. liquidated ₱300,000, not liquidated ₱200,000, charges ₱40,000 (total ₱1,190,000). Credits: liab. to liquidate ₱450,000, assumed ₱50,000, realized ₱420,000, not realized ₱160,000, credits ₱30,000 (total ₱1,110,000). Net loss = ₱80,000.',
      },
      {
        id: 'afar-corp-liq-ending-cash-equity',
        name: 'Ending cash and estate equity in corporate liquidation',
        formulas: [
          'Ending cash = Beg cash + Assets realized + Cash supp. credits − Liabilities liquidated − Cash supp. charges',
          'Beginning estate equity = Beginning cash + Assets to be realized − Liabilities to be liquidated',
          'Ending estate equity = Beginning estate equity + Net gain or (loss)',
          'Equity check = Ending cash + Assets not realized − Liabilities not liquidated',
        ],
        steps: [
          'Include only actual cash inflows and outflows in ending cash (deduct cash paid for new assets, if any).',
          'Verify ending estate equity both ways: beg equity ± net result must match ending net assets.',
        ],
        trap: 'Treating noncash write-offs or unpaid accrued expenses as cash outflows in ending cash.',
        example: 'Beg cash ₱80,000, noncash ₱600,000, liab ₱450,000 (beg equity ₱230,000). Realized ₱420,000, cash credits ₱30,000, liab paid ₱300,000, cash charges ₱40,000, end noncash ₱160,000, end liab ₱200,000, loss ₱80,000. End cash = ₱190,000; end equity = ₱150,000 (= ₱190,000 + ₱160,000 − ₱200,000).',
      },
    ],
  },
  {
    id: 'afar-joint-arrangements',
    topic: 'Joint Arrangements (PFRS 11)',
    items: [
      {
        id: 'afar-joint-operation-accounting',
        name: 'Joint operation revenue, expenses, assets, and liabilities',
        formulas: [
          'Operator asset or liability = Own directly held item + (Jointly held item × Operator %)',
          'Operator revenue = Sales of own share of output + (Joint sales revenue × Operator %)',
          'Operator expense = Own directly incurred expense + (Jointly incurred expense × Operator %)',
        ],
        steps: [
          'Confirm it is a joint operation (rights to assets and obligations for liabilities, PFRS 11.15).',
          'Recognize 100% of direct own items plus your contractual share of joint items (PFRS 11.20).',
        ],
        trap: 'Taking only the operator\'s % share of expenses incurred solely on the operator\'s own account.',
        example: 'Alpha and Beta share a joint operation 60:40. Joint revenue is ₱5,000,000, joint expenses are ₱3,200,000, and Alpha incurs ₱100,000 own direct costs. Alpha reports revenue of ₱5,000,000 × 60% = ₱3,000,000 and expenses of (₱3,200,000 × 60%) + ₱100,000 = ₱2,020,000 (profit ₱980,000).',
      },
      {
        id: 'afar-joint-operation-asset-sales',
        name: 'Asset sales or contributions to and from a joint operation',
        formulas: [
          'Sale to joint operation: Recognized gain or loss = Total gain or loss × Other operators\' combined %',
          'Deferred gain on sale = Total gain × Selling operator\'s own %',
          'Purchase from joint operation: Recognized share of gain = ₱0 until resold to a third party',
        ],
        steps: [
          'On a sale to the joint operation, recognize only the other parties\' share of the gain (PFRS 11.B34).',
          'On a purchase from the joint operation, defer your share of any gain until outside resale (PFRS 11.B36).',
          'Recognize 100% of a loss immediately if the sale shows evidence of impairment (PFRS 11.B35, B37).',
        ],
        trap: 'Multiplying the gain on a sale to a joint operation by the seller\'s own % instead of the other parties\' %.',
        example: 'Alpha (60%) and Beta (40%) run a joint operation. Alpha sells machinery carrying ₱800,000 to the joint operation for ₱1,000,000 (gain ₱200,000). Alpha recognizes only Beta\'s 40% share (₱80,000) and defers its own 60% share (₱120,000) against the machinery.',
      },
      {
        id: 'afar-joint-venture-equity-method',
        name: 'Joint venture accounting under the equity method',
        formulas: [
          'Implied goodwill (not amortized) = Acquisition cost − (Ownership % × FV of JV identifiable net assets)',
          'Adjusted share in JV profit = (JV net income × Ownership %) − (Annual FV excess amortization × Ownership %)',
          'Ending investment = Beginning investment + Adjusted profit share − (JV dividends × %) + (JV OCI × %)',
        ],
        steps: [
          'Confirm it is a joint venture (rights to net assets in a separate vehicle, PFRS 11.16) and apply PAS 28.',
          'Amortize excess fair value on depreciable assets or inventory; leave embedded goodwill unamortized.',
          'Deduct dividends declared from the investment carrying amount; do not record dividend income.',
        ],
        trap: 'Recording joint venture dividends as dividend income in P&L instead of deducting them from the investment.',
        example: 'Venturer pays ₱2,500,000 for 25% of a JV (net assets BV ₱8,000,000; undervalued equipment ₱400,000, 4-year life). JV earns ₱1,200,000 and pays ₱500,000 dividends. Profit share = (₱1,200,000 × 25%) − (₱100,000 × 25%) = ₱275,000. Ending investment = ₱2,500,000 + ₱275,000 − ₱125,000 = ₱2,650,000.',
      },
      {
        id: 'afar-joint-venture-intercompany-profits',
        name: 'Upstream and downstream unrealized profits with a joint venture',
        formulas: [
          'Unrealized profit eliminated = Unsold intercompany gross profit × Venturer %',
          'Realized prior profit = Prior unsold gross profit sold this year × Venturer %',
          'Adjusted profit share = (JV net income × %) − Ending unrealized profit eliminated + Beginning profit realized',
        ],
        steps: [
          'Apply the exact same venturer-% elimination to both upstream and downstream sales (PAS 28.28).',
          'Deduct your share of ending unrealized profit and add back your share of beginning profit realized.',
        ],
        trap: 'Eliminating 100% of unrealized profit as in consolidation instead of only the venturer\'s ownership %.',
        example: 'Venturer owns 30% of JV (carrying ₱4,000,000). JV sells inventory to Venturer at ₱100,000 GP (60% unsold). JV earns ₱900,000 and pays ₱300,000 dividends. Unrealized profit = (₱100,000 × 60%) × 30% = ₱18,000. Profit share = ₱270,000 − ₱18,000 = ₱252,000. Ending investment = ₱4,162,000.',
      },
      {
        id: 'afar-joint-venture-excess-losses',
        name: 'Joint venture losses exceeding the investment carrying amount',
        formulas: [
          'Absorbable net investment = Investment in JV + Long-term interests forming part of net investment',
          'Unrecognized loss carryforward = Share of JV loss − Absorbable net investment (when positive)',
          'Resumed profit recognized = Share of future JV profit − Unrecognized loss carryforward',
        ],
        steps: [
          'Write the Investment in JV down to ₱0 first, then reduce long-term net-investment loans (PAS 28.38).',
          'Stop recognizing further losses unless a legal or constructive obligation exists; track excess off-book.',
          'Resume recognizing profit only after future profits cover all unrecognized losses (PAS 28.39).',
        ],
        trap: 'Recognizing profit in the recovery year before absorbing cumulative unrecognized losses from prior years.',
        example: 'Venturer owns 40% of JV (investment ₱300,000 + ₱100,000 long-term loan = ₱400,000). Year 1 loss is ₱1,200,000 (40% = ₱480,000): both accounts drop to ₱0, leaving ₱80,000 unrecognized loss. Year 2 profit is ₱500,000 (40% = ₱200,000). Profit recognized in Year 2 = ₱200,000 − ₱80,000 = ₱120,000.',
      },
    ],
  },
  {
    id: 'afar-revenue-special-cases',
    topic: 'Revenue Recognition — Special Cases (PFRS 15)',
    items: [
      {
        id: 'afar-pfrs15-price-allocation',
        name: 'PFRS 15 transaction price allocation and variable consideration',
        formulas: [
          'Allocated price = Transaction price × (Obligation SSP ÷ Sum of all SSPs)',
          'Expected value = Sum of (Outcome amount × Probability)',
          'Most likely amount = Single outcome with highest probability (for binary outcomes)',
        ],
        steps: [
          'Include variable consideration only if a significant revenue reversal is highly unlikely (PFRS 15.56).',
          'Allocate the transaction price by relative stand-alone selling prices (SSPs).',
        ],
        trap: 'Splitting a bundle discount equally across items instead of proportionally by stand-alone selling prices.',
        example: 'A telco sells a phone (SSP ₱80,000) and a 1-year plan (SSP ₱40,000) as a bundle for ₱90,000. Total SSP = ₱120,000. Phone = ₱90,000 × (80 ÷ 120) = ₱60,000 (at delivery). Plan = ₱90,000 × (40 ÷ 120) = ₱30,000 (over 12 months).',
      },
      {
        id: 'afar-pfrs15-construction-cost-to-cost',
        name: 'Long-term construction over time using cost-to-cost method',
        formulas: [
          'POC = Cumulative costs incurred ÷ (Cumulative costs incurred + Estimated costs to complete)',
          'Cumulative revenue = Contract price × POC',
          'Current-year revenue = Cumulative revenue − Prior cumulative revenue',
          'Current-year gross profit = Current-year revenue − Current-year costs incurred',
        ],
        steps: [
          'Confirm at least one PFRS 15.35 over-time criterion is met.',
          'Exclude abnormal wasted materials and uninstalled materials that do not depict progress (PFRS 15.B19).',
          'Always compute cumulative revenue first, then subtract prior cumulative revenue.',
        ],
        trap: 'Dividing current-year costs alone by total estimated costs instead of using cumulative costs to date.',
        example: 'Contract price is ₱10,000,000. Year 1 costs are ₱3,000,000 and costs to complete are ₱5,000,000 (total ₱8,000,000). POC = ₱3,000,000 ÷ ₱8,000,000 = 37.5%. Year 1 revenue = ₱10,000,000 × 37.5% = ₱3,750,000; gross profit = ₱3,750,000 − ₱3,000,000 = ₱750,000.',
      },
      {
        id: 'afar-pfrs15-construction-zero-profit',
        name: 'Long-term construction under zero-profit (cost recovery) method',
        formulas: [
          'Current-year revenue = Recoverable costs incurred in the period',
          'Current-year gross profit = ₱0 (while progress cannot be reliably measured)',
          'Final-year gross profit = Total contract price − Total actual contract costs',
        ],
        steps: [
          'Use cost recovery only when progress cannot be measured reliably but cost recovery is probable (PFRS 15.45).',
          'If total estimated costs exceed contract price, recognize 100% of the expected loss immediately.',
          'Recognize earned profit once progress becomes reliably measurable or upon completion.',
        ],
        trap: 'Deferring all revenue to completion instead of recognizing revenue equal to recoverable costs each year.',
        example: 'On a ₱10,000,000 contract, Year 1 progress is unmeasurable and recoverable costs are ₱3,000,000: Year 1 revenue = ₱3,000,000, cost = ₱3,000,000, GP = ₱0. Completed in Year 2 with ₱5,500,000 more costs: Year 2 revenue = ₱7,000,000, GP = ₱7,000,000 − ₱5,500,000 = ₱1,500,000.',
      },
      {
        id: 'afar-pfrs15-construction-expected-loss',
        name: 'Expected losses on onerous construction contracts',
        formulas: [
          'Total expected contract loss = Total estimated contract costs − Contract price',
          'Current-year loss recognized = Total expected loss + Prior cumulative GP (or − Prior cumulative loss)',
          'Current-year cost of construction = Current-year revenue + Current-year loss recognized',
        ],
        steps: [
          'When total estimated costs exceed contract price, recognize 100% of the expected loss immediately (PAS 37).',
          'Add back prior cumulative profit (or deduct prior cumulative loss) to get the current-year loss.',
        ],
        trap: 'Multiplying the expected total loss by POC instead of recognizing 100% of the expected loss immediately.',
        example: 'Contract price is ₱12,000,000. Year 1 costs ₱4,000,000 of ₱10,000,000 estimated (40% POC; Year 1 profit ₱800,000). Year 2 cumulative costs reach ₱9,000,000 with ₱4,000,000 to complete (total ₱13,000,000; expected loss ₱1,000,000). Year 2 loss = ₱1,000,000 + ₱800,000 = ₱1,800,000.',
      },
      {
        id: 'afar-pfrs15-contract-asset-liability',
        name: 'Construction contract asset versus contract liability',
        formulas: [
          'Construction in progress (CIP) = Cumulative costs + Cumulative GP (or − Cumulative loss)',
          'Contract asset = CIP − Cumulative progress billings (when CIP > Billings)',
          'Contract liability = Cumulative progress billings − CIP (when Billings > CIP)',
          'Accounts receivable = Cumulative progress billings − Cash collected',
        ],
        steps: [
          'Compare cumulative CIP against cumulative progress billings, never cash collected (PFRS 15.105 to 107).',
          'Present unpaid progress billings separately as Accounts Receivable.',
        ],
        trap: 'Deducting cash collections instead of cumulative progress billings from Construction in Progress.',
        example: 'Year 1 cumulative costs are ₱4,800,000, recognized GP ₱1,200,000, progress billings ₱6,800,000, collections ₱6,000,000. CIP = ₱6,000,000. Billings exceed CIP, so Contract Liability = ₱6,800,000 − ₱6,000,000 = ₱800,000 (Accounts Receivable = ₱800,000).',
      },
      {
        id: 'afar-pfrs15-franchise-fees',
        name: 'Franchise fees, intellectual property licenses, and royalties',
        formulas: [
          'Annual symbolic IP license revenue = Allocated license fee ÷ License term in years',
          'Sales-based royalty revenue = Franchisee sales × Royalty rate',
          'Total franchise revenue = Satisfied distinct setup obligations + License revenue + Royalties',
        ],
        steps: [
          'Allocate the upfront fee among distinct obligations (equipment, training, brand license) by relative SSP.',
          'Recognize symbolic licenses (right to access) over time (PFRS 15.B58); functional licenses at a point in time.',
          'Recognize sales- or usage-based royalties only as subsequent sales occur (PFRS 15.B63).',
        ],
        trap: 'Recognizing the entire non-refundable upfront franchise fee on signing when part covers an ongoing brand license.',
        example: 'BrewCo grants a 5-year franchise on Jan 1 for ₱1,000,000 upfront plus 4% sales royalty. Allocated price: ₱300,000 distinct equipment delivered Jan 1, ₱700,000 symbolic license. Year 1 sales are ₱4,000,000. Year 1 revenue = ₱300,000 + (₱700,000 ÷ 5) + (₱4,000,000 × 4%) = ₱600,000.',
      },
      {
        id: 'afar-pfrs15-consignment-sales',
        name: 'Consignment sales revenue, inventory, and net remittance',
        formulas: [
          'Consignor sales = Units sold by consignee × Selling price per unit',
          'Inventoriable unit cost = Unit cost + (Freight-in to consignee ÷ Total units shipped)',
          'Net cash remittance = Gross sales − Commission − Reimbursable expenses paid by consignee',
          'Consignment profit = Gross sales − (Units sold × Inventoriable unit cost) − Commission − Selling expenses',
        ],
        steps: [
          'Recognize revenue only when the consignee sells goods to third parties (PFRS 15.B77 to B78).',
          'Capitalize freight-in to the consignee across shipped units; expense outbound delivery and commission in full.',
        ],
        trap: 'Expensing 100% of freight to the consignee instead of deferring the portion on unsold consigned units.',
        example: 'Consignor ships 100 units (₱2,000 each) + ₱10,000 freight (₱2,100/unit). Consignee sells 60 at ₱3,500 (₱210,000), deducts 10% commission (₱21,000) and ₱6,000 delivery. Remittance = ₱183,000; profit = ₱210,000 − ₱126,000 − ₱27,000 = ₱57,000; end inventory = 40 × ₱2,100 = ₱84,000.',
      },
      {
        id: 'afar-pfrs15-installment-sales',
        name: 'Installment sales method, gross profit rate, and trade-ins',
        formulas: [
          'Trade-in fair value = Resale price − Reconditioning − Selling costs − Normal profit margin',
          'Over-allowance = Trade-in allowance granted − Trade-in fair value',
          'Adjusted installment sales = Stated installment sales − Over-allowance (or + Under-allowance)',
          'GP rate = (Adjusted installment sales − Cost) ÷ Adjusted installment sales',
          'Realized GP = Principal collections (incl. trade-in fair value) × Sale-year GP rate',
        ],
        steps: [
          'Compute a separate GP rate for each year of installment sales.',
          'Exclude interest from principal collections; count trade-in fair value (not allowance) as down payment.',
          'Check that Ending deferred GP equals Ending installment receivable × Sale-year GP rate.',
        ],
        trap: 'Using trade-in allowance granted instead of trade-in fair value for collections and GP rate.',
        example: 'Appliance sells for ₱250,000 (cost ₱156,000). Trade-in allowance is ₱50,000 but fair value is ₱40,000 (over-allowance ₱10,000); buyer pays ₱60,000 cash. Adjusted sale = ₱240,000; GP = ₱84,000 (35%). Year 1 collections = ₱40,000 + ₱60,000 = ₱100,000; realized GP = ₱35,000.',
      },
      {
        id: 'afar-pfrs15-installment-repossession',
        name: 'Default and repossession on installment sales',
        formulas: [
          'Unrecovered cost = Defaulted installment receivable × (1 − Sale-year GP rate)',
          'Repossessed fair value = Resale price − Reconditioning − Selling costs − Normal profit margin',
          'Gain or (loss) on repossession = Repossessed fair value − Unrecovered cost',
        ],
        steps: [
          'Cancel the defaulted receivable and its related deferred GP to find unrecovered cost.',
          'Value repossessed goods at fair value (NRV less normal profit margin) and compare to unrecovered cost.',
        ],
        trap: 'Comparing repossessed fair value to the full defaulted receivable without deducting cancelled deferred GP.',
        example: 'Customer defaults on a ₱120,000 receivable (35% GP rate). Unrecovered cost = ₱120,000 × 65% = ₱78,000. Repossessed goods resell for ₱85,000 after ₱10,000 reconditioning and 20% margin (₱17,000), giving fair value ₱58,000. Loss on repossession = ₱58,000 − ₱78,000 = −₱20,000.',
      },
    ],
  },
  {
    id: 'afar-home-office-branch',
    topic: 'Home Office, Branch, and Agency Transactions',
    items: [
      {
        id: 'afar-hob-reciprocal-reconciliation',
        name: 'Home office and branch reciprocal account reconciliation',
        formulas: [
          'Adjusted Investment in Branch (HO) = Unadjusted − Cash in transit from branch + Unrecorded branch NI ± HO errors',
          'Adjusted Home Office (Branch) = Unadjusted + Shipments in transit − Branch AR collected by HO + Allocated expenses ± Branch errors',
        ],
        steps: [
          'Adjust the books of the party that has NOT yet recorded each reconciling item.',
          'Branch cash lowers Investment in Branch; HO shipments raise Home Office; HO-collected AR lowers Home Office.',
          'Confirm both adjusted balances match identically before elimination.',
        ],
        trap: 'Adding a branch AR collection by the Home Office to the Home Office account instead of subtracting it.',
        example: 'Unadjusted Investment in Branch is ₱425,000; Home Office is ₱360,000. Items: ₱40,000 cash in transit from branch; ₱55,000 shipment in transit from HO; ₱30,000 branch AR collected by HO (unrecorded by branch). HO adjusted = ₱385,000; Branch adjusted = ₱360,000 + ₱55,000 − ₱30,000 = ₱385,000.',
      },
      {
        id: 'afar-hob-allowance-overvaluation',
        name: 'Allowance for overvaluation and realized markup',
        formulas: [
          'Markup rate on billed price = Markup % on cost ÷ (100% + Markup % on cost)',
          'Total allowance available = Beginning allowance + Current shipment markup (Billed − Cost)',
          'Ending allowance = Branch ending HO inventory (incl. goods in transit, billed) × Markup rate on billed price',
          'Realized markup = Total allowance available − Ending allowance',
        ],
        steps: [
          'Convert markup on cost to markup on billed price (e.g., 25% on cost = 25 ÷ 125 = 20% on billed).',
          'Include goods in transit from HO in ending HO inventory if HO already booked the shipment.',
          'Exclude outside-supplier inventory and freight when computing ending allowance.',
        ],
        trap: 'Multiplying billed ending inventory by the markup % on cost (25%) instead of on billed price (20%).',
        example: 'HO bills Cebu at 25% above cost (20% of billed). Beginning allowance is ₱24,000; shipments cost ₱400,000 (billed ₱500,000, markup ₱100,000); ending HO inventory is ₱150,000 billed. Available = ₱124,000; ending allowance = ₱150,000 × 20% = ₱30,000; realized markup = ₱94,000.',
      },
      {
        id: 'afar-hob-true-branch-profit',
        name: 'True branch net income and combined cost of goods sold',
        formulas: [
          'True branch net income = Branch reported net income + Realized markup on HO shipments',
          'Branch COGS at cost = Branch COGS at billed price − Realized markup',
          'Combined COGS = Home Office own COGS + Branch COGS at cost',
          'Combined net income = Home Office own net income + True branch net income',
        ],
        steps: [
          'Deduct realized markup from branch billed COGS (or divide HO-sourced COGS by 1 + Markup % on cost).',
          'Make sure Home Office own COGS already deducts Shipments to Branch at cost.',
        ],
        trap: 'Adding ending unrealized markup instead of realized markup to branch reported net income.',
        example: 'HO (own COGS ₱1,200,000) bills Branch at 125% of cost (no outside purchases). Branch reports ₱180,000 NI and ₱470,000 billed COGS. Realized markup = ₱470,000 × (25 ÷ 125) = ₱94,000. True branch NI = ₱180,000 + ₱94,000 = ₱274,000. Branch COGS at cost = ₱376,000; combined COGS = ₱1,576,000.',
      },
      {
        id: 'afar-hob-combined-inventory',
        name: 'Combined ending inventory with outside purchases and goods in transit',
        formulas: [
          'Branch HO inventory at cost = (Branch on-hand HO inventory + Goods in transit from HO, billed) ÷ (1 + Markup % on cost)',
          'Combined ending inventory = HO inventory + Branch outside-supplier inventory + Branch HO inventory at cost + Inventoriable freight',
        ],
        steps: [
          'Separate branch ending stock into outside-supplier goods (already at cost) and HO-sourced goods.',
          'Add goods in transit from HO if excluded from both physical counts.',
          'Exclude freight and outside purchases before dividing HO-sourced goods by (1 + Markup % on cost).',
        ],
        trap: 'Removing Home Office markup from outside-supplier inventory, or omitting goods in transit.',
        example: 'HO bills at 125% of cost. Year-end stock: HO ₱500,000; branch on hand ₱260,000 (₱60,000 outside, ₱200,000 from HO); goods in transit from HO ₱50,000 billed. Branch HO stock at cost = (₱200,000 + ₱50,000) ÷ 1.25 = ₱200,000. Combined inventory = ₱500,000 + ₱60,000 + ₱200,000 = ₱760,000.',
      },
      {
        id: 'afar-hob-interbranch-freight',
        name: 'Interbranch merchandise transfer and excess freight',
        formulas: [
          'Receiving branch freight = min(Total actual freight, Normal direct freight HO to receiving branch)',
          'Receiving branch inventory = Merchandise cost (or billed price) + Receiving branch freight',
          'Excess freight (HO expense) = max(0, Total actual freight − Normal direct freight HO to receiving branch)',
        ],
        steps: [
          'Route interbranch transfers through Home Office reciprocal accounts; branches never record each other.',
          'Credit sending Branch A for merchandise plus original inbound freight and transfer freight paid.',
          'Expense excess freight on Home Office books; if actual freight is lower than direct, record ₱0 gain.',
        ],
        trap: 'Capitalizing both freight legs into Branch B\'s inventory or charging excess freight to Branch A.',
        example: 'HO ships ₱200,000 goods to Branch A (HO pays ₱12,000 freight). A transfers them to Branch B (A pays ₱10,000 freight). Direct HO-to-B freight is ₱15,000. B records ₱200,000 + ₱15,000 = ₱215,000. Excess freight = ₱22,000 − ₱15,000 = ₱7,000 (HO expense; Cr Investment in A ₱222,000).',
      },
      {
        id: 'afar-hob-sales-agency-income',
        name: 'Sales agency net income and imprest working fund',
        formulas: [
          'Agency gross profit = Agency accrual sales − Cost of goods sold on agency orders',
          'Agency net income = Agency gross profit − Replenished and accrued agency expenses − Sample depreciation',
        ],
        steps: [
          'Record the imprest working fund as a Home Office asset, never as an expense.',
          'Use accrual sales from orders filled by the Home Office, not customer cash collections.',
        ],
        trap: 'Expensing the imprest working fund sent to the agency or using cash collections instead of accrual sales.',
        example: 'HO sends a ₱50,000 imprest fund and ₱80,000 display samples (4-year straight-line) to Pampanga agency. Accrual sales are ₱600,000 (₱520,000 collected), COGS ₱360,000, replenished expenses ₱115,000. Sample depreciation = ₱20,000. Agency NI = ₱600,000 − ₱360,000 − ₱115,000 − ₱20,000 = ₱105,000.',
      },
    ],
  },
  {
    id: 'afar-business-combinations',
    topic: 'Business Combinations (PFRS 3)',
    items: [
      {
        id: 'afar-pfrs3-goodwill-full-partial',
        name: 'Goodwill under full and partial methods',
        formulas: [
          'Goodwill = Consideration + NCI + FV of previously held interest − FV of identifiable net assets',
          'NCI (full goodwill method) = Acquisition-date fair value of NCI shares',
          'NCI (partial goodwill method) = NCI ownership % × FV of identifiable net assets',
        ],
        steps: [
          'Measure consideration transferred at acquisition-date fair value (including contingent consideration).',
          'Choose either fair value (full goodwill) or proportionate share (partial goodwill) for NCI (PFRS 3.19).',
        ],
        trap: 'Multiplying full goodwill by Parent % to get partial goodwill when the parent paid a control premium.',
        example: 'Parent pays ₱4,000,000 for 80% of Sub (identifiable net assets FV ₱4,500,000; 20% NCI FV ₱1,000,000). Full goodwill = ₱4,000,000 + ₱1,000,000 − ₱4,500,000 = ₱500,000. Partial goodwill uses NCI = 20% × ₱4,500,000 = ₱900,000, giving goodwill = ₱400,000.',
      },
      {
        id: 'afar-pfrs3-bargain-purchase',
        name: 'Gain on bargain purchase',
        formulas: [
          'Gain on bargain purchase = FV of identifiable net assets − (Consideration + NCI + FV of previously held interest)',
        ],
        steps: [
          'Before recognizing a gain, reassess all asset, liability, NCI, and consideration valuations (PFRS 3.36).',
          'Recognize any remaining gain immediately in P&L attributable 100% to the acquirer (never NCI).',
        ],
        trap: 'Recording a bargain purchase as negative goodwill on the balance sheet or allocating part of it to NCI.',
        example: 'Mindanao buys 80% of Palawan for ₱2,000,000. Identifiable net assets FV is ₱2,800,000 and NCI is at proportionate share (20% × ₱2,800,000 = ₱560,000). Gain on bargain purchase = ₱2,800,000 − (₱2,000,000 + ₱560,000) = ₱240,000 in Mindanao\'s P&L.',
      },
      {
        id: 'afar-pfrs3-identifiable-net-assets',
        name: 'Fair value of identifiable net assets acquired',
        formulas: [
          'FV of identifiable net assets = Acquiree book net assets (no old goodwill) ± Asset/liability FV adjustments + Unrecorded identifiable intangibles − Contingent liabilities ± Deferred taxes',
        ],
        steps: [
          'Exclude any pre-existing goodwill on the acquiree\'s books and exclude assembled workforce (PFRS 3.B37).',
          'Add unrecorded intangibles that are separable or contractual-legal (such as customer lists or patents).',
          'Deduct an acquiree\'s contingent liability if it is a present obligation with measurable FV (PFRS 3.23).',
          'Adjust for deferred tax liabilities or assets on FV adjustments when tax rates are given.',
        ],
        trap: 'Recognizing assembled workforce as an intangible or skipping a measurable contingent liability because outflow is not probable.',
        example: 'Pampanga pays ₱5,000,000 for 100% of Tarlac (book net assets ₱3,800,000, ignore taxes). Inventory is undervalued ₱200,000, customer list FV is ₱300,000, lawsuit present obligation FV is ₱150,000, assembled workforce ₱250,000 (excluded). Net assets FV = ₱4,150,000; goodwill = ₱850,000.',
      },
      {
        id: 'afar-pfrs3-contingent-consideration',
        name: 'Contingent consideration at and after acquisition',
        formulas: [
          'Total consideration = Upfront consideration + Acquisition-date FV of contingent consideration',
          'Liability remeasurement gain or (loss) in P&L = Prior carrying amount − Updated fair value',
        ],
        steps: [
          'Include contingent consideration in consideration transferred at acquisition-date fair value (PFRS 3.39).',
          'Do NOT remeasure equity-classified contingent consideration after acquisition.',
          'Remeasure liability-classified contingent consideration through P&L for post-acquisition events (PFRS 3.58).',
          'Adjust goodwill only for new info within 12 months about acquisition-date facts.',
        ],
        trap: 'Adjusting goodwill when an earn-out liability changes due to post-acquisition earnings instead of booking P&L.',
        example: 'Cebu buys 100% of Bohol for ₱3,000,000 cash plus an earn-out liability (acquisition FV ₱400,000; net assets ₱3,100,000). Goodwill = ₱3,400,000 − ₱3,100,000 = ₱300,000. Strong post-acquisition profits raise the earn-out FV to ₱520,000: ₱120,000 loss in P&L; goodwill stays ₱300,000.',
      },
      {
        id: 'afar-pfrs3-measurement-period',
        name: 'Measurement period adjustments to provisional goodwill',
        formulas: [
          'Revised goodwill = Provisional goodwill − Upward provisional asset adjustment (or + Downward adjustment)',
          'Maximum measurement period = 12 months from acquisition date (PFRS 3.45)',
        ],
        steps: [
          'Verify the new info arrived within 12 months AND reflects facts existing at the acquisition date.',
          'If both hold, adjust the provisional asset or liability and goodwill retrospectively.',
          'After 12 months (or for post-acquisition events), do not adjust goodwill (use P&L or PAS 8 error correction).',
        ],
        trap: 'Adjusting goodwill for an appraisal received after 12 months or for a post-acquisition event.',
        example: 'On Jan 1, 2026, Rizal buys 100% of Antipolo for ₱4,000,000 (provisional net assets ₱3,200,000; goodwill ₱800,000). On Aug 1, 2026 (within 12 months), an acquisition-date appraisal raises land by ₱200,000. Net assets become ₱3,400,000 and goodwill drops retrospectively to ₱600,000.',
      },
      {
        id: 'afar-pfrs3-step-acquisition',
        name: 'Business combination achieved in stages (step acquisition)',
        formulas: [
          'Remeasurement gain or (loss) = Acquisition-date FV of previously held interest − Prior carrying amount',
          'Goodwill = New consideration + Acquisition-date FV of previously held interest + NCI − FV of identifiable net assets',
        ],
        steps: [
          'Remeasure the previously held interest to acquisition-date fair value (PFRS 3.42).',
          'Book the gain or loss in P&L (or in OCI without recycling if previously FVOCI equity under PFRS 9).',
          'Use the remeasured fair value (never historical cost) in the goodwill formula.',
        ],
        trap: 'Adding the prior carrying amount instead of acquisition-date fair value of the old stake into goodwill.',
        example: 'Rizal holds 10% of Quezon at FVTPL (carrying ₱400,000). On July 1, Rizal buys 70% more for ₱3,500,000 when the 10% stake FV is ₱500,000, 20% NCI FV is ₱1,000,000, and net assets FV is ₱4,300,000. Remeasurement gain = ₱100,000 (P&L). Goodwill = ₱3,500,000 + ₱500,000 + ₱1,000,000 − ₱4,300,000 = ₱700,000.',
      },
      {
        id: 'afar-pfrs3-acquisition-issue-costs',
        name: 'Acquisition-related costs versus share and debt issue costs',
        formulas: [
          'Share premium net increase = ((Share FV − Par) × Shares issued) − Direct share issue costs',
          'Expense in P&L = Finder\'s, legal, accounting, valuation, and internal acquisition costs',
          'Initial debt carrying amount = Fair value of bonds issued − Direct debt issue costs',
        ],
        steps: [
          'Expense all acquisition-related costs immediately in P&L (PFRS 3.53); never add them to goodwill.',
          'Deduct direct share issue costs from Share Premium, then Retained Earnings if insufficient (PAS 32.37).',
          'Deduct direct debt issue costs from the initial carrying amount of the debt (PFRS 9).',
        ],
        trap: 'Capitalizing legal or finder\'s fees into goodwill, or expensing direct stock issue costs in P&L.',
        example: 'Ilocos issues 100,000 shares (₱10 par, ₱45 FV) to acquire Bicol, paying ₱150,000 legal/finder\'s fees and ₱130,000 share issue costs. Consideration = ₱4,500,000. Expense in P&L = ₱150,000. Share premium added = (100,000 × ₱35) − ₱130,000 = ₱3,370,000.',
      },
    ],
  },
  {
    id: 'afar-separate-financial-statements',
    topic: 'Separate Financial Statements (PAS 27)',
    items: [
      {
        id: 'afar-pas27-cost-method',
        name: 'Investment at cost, dividend income, and impairment',
        formulas: [
          'Dividend income in separate P&L = Investee dividends declared × Ownership %',
          'Impairment loss (PAS 36) = Carrying amount at cost − Recoverable amount (when cost > recoverable)',
          'Recoverable amount = max(Fair value less costs of disposal, Value in use)',
        ],
        steps: [
          'Apply the same accounting policy per category (subsidiaries, JVs, associates) under PAS 27.10.',
          'Recognize all dividends in separate P&L when right to receive is established (PAS 27.12).',
          'Test for impairment if dividends exceed investee total comprehensive income (PAS 36.12(h)).',
        ],
        trap: 'Deducting pre-acquisition dividends from investment cost instead of recognizing dividend income and testing impairment.',
        example: 'Parent carries 100%-owned Sub at ₱3,000,000 cost. Sub declares ₱400,000 dividends while reporting ₱250,000 total comprehensive income. FVLCD is ₱2,600,000 and VIU is ₱2,700,000 (recoverable ₱2,700,000). Parent books ₱400,000 dividend income and ₱300,000 impairment loss (ending CA ₱2,700,000).',
      },
      {
        id: 'afar-pas27-fair-value-method',
        name: 'Investment measured under PFRS 9 (FVTPL vs. FVOCI)',
        formulas: [
          'FVTPL P&L income = Dividend income + (Ending fair value − Beginning carrying amount)',
          'FVOCI P&L income = Dividend income only (fair value change goes to OCI, never recycled)',
          'Ending carrying amount = Year-end fair value',
        ],
        steps: [
          'Recognize dividends in P&L under both FVTPL and FVOCI (PAS 27.12; PFRS 9.5.7.1A).',
          'Put unrealized fair value changes in P&L for FVTPL, or in OCI for an irrevocable FVOCI election.',
        ],
        trap: 'Putting FVOCI fair value gains in P&L, or putting FVOCI dividends in OCI.',
        example: 'HoldCo holds 100% of Sub A at cost (₱2,000,000; dividends ₱250,000) and 30% of JV B as FVOCI equity (cost ₱1,200,000; year-end FV ₱1,380,000; dividends ₱100,000). Separate P&L = ₱250,000 + (₱100,000 × 30%) = ₱280,000. The ₱180,000 FV gain on JV B goes to OCI.',
      },
      {
        id: 'afar-pas27-equity-method',
        name: 'Equity method in separate financial statements',
        formulas: [
          'Investment income in separate P&L = (Investee NI × %) − Share of FV amortization ± Intercompany profit adjustments',
          'Ending carrying amount = Beginning CA + Investment income − (Dividends × %) + (Investee OCI × %)',
        ],
        steps: [
          'Apply PAS 28 equity-method rules consistently to the elected category (PAS 27.10(c)).',
          'Deduct dividends from the investment carrying amount; do not book dividend income in P&L.',
        ],
        trap: 'Booking dividends in P&L when the parent elected the equity method in separate statements.',
        example: 'Parent buys 80% of Sub for ₱4,000,000 and elects the equity method in separate FS. Sub earns ₱1,000,000, reports ₱50,000 OCI, and pays ₱300,000 dividends (no FV excess). Separate P&L income = ₱800,000; OCI = ₱40,000; dividends = −₱240,000. Ending CA = ₱4,600,000.',
      },
      {
        id: 'afar-pas27-investment-entity-change',
        name: 'Change to or from investment entity status',
        formulas: [
          'Becoming an investment entity: Transition gain or (loss) in P&L = Status-change FV − Previous CA',
          'Total year P&L gain or (loss) = Transition gain or (loss) + (Year-end FV − Status-change FV)',
          'Ceasing to be an investment entity: Deemed cost = Fair value at status-change date',
        ],
        steps: [
          'An investment entity measuring a sub at FVTPL under PFRS 10.31 must use FVTPL in separate FS (PAS 27.11A).',
          'On becoming an investment entity, remeasure to FV through P&L (PAS 27.11B(b)).',
          'On ceasing to be one, use status-change FV as deemed cost or initial equity value (PAS 27.11B(a)).',
        ],
        trap: 'Recording the transition gain on becoming an investment entity in OCI or retained earnings instead of P&L.',
        example: 'Apex carried its 100% subsidiary at ₱3,000,000 cost. On July 1, Apex becomes an investment entity (sub FV ₱3,750,000); on Dec 31, FV is ₱3,900,000. Transition gain = ₱750,000; subsequent gain = ₱150,000. Total separate P&L gain = ₱900,000.',
      },
      {
        id: 'afar-pas27-group-reorganization',
        name: 'Group reorganization cost under PAS 27 paragraph 13',
        formulas: [
          'New parent investment cost = Carrying amount of its share of equity in Original Parent\'s separate FS',
        ],
        steps: [
          'Check PAS 27.13 criteria: equity-for-equity control, identical group net assets, identical owner interests.',
          'If met and New Parent elects cost, measure at Original Parent\'s separate equity carrying amount (no step-up).',
        ],
        trap: 'Measuring the new parent\'s investment at fair value of shares issued or consolidated equity.',
        example: 'Old Parent inserts New Parent via a 100% share exchange meeting PAS 27.13. Old Parent\'s separate equity is ₱8,000,000, consolidated equity ₱10,500,000, and share FV ₱12,000,000. Electing cost, New Parent records Investment in Old Parent at ₱8,000,000.',
      },
    ],
  },
  {
    id: 'afar-consolidated-financial-statements',
    topic: 'Consolidated Financial Statements (PFRS 10)',
    items: [
      {
        id: 'afar-pfrs10-consolidated-profit-split',
        name: 'Consolidated net income and parent versus non-controlling interest split',
        formulas: [
          'Sub adjusted NI = Sub NI − Excess FV depreciation or COGS ± Upstream adjustments − Full-goodwill impairment',
          'Consolidated NI = Parent own NI (excl. sub dividends) ± Downstream adjustments − Partial-goodwill impairment + Sub adjusted NI',
          'NCI in consolidated NI = Sub adjusted NI × NCI %',
          'Parent share of consolidated NI = Consolidated NI − NCI in consolidated NI',
        ],
        steps: [
          'Remove subsidiary dividend income from Parent\'s separate NI so it is not double-counted.',
          'Adjust Sub NI for FV amortization (add back if overvalued), upstream profits, and full-goodwill impairment.',
          'Charge downstream adjustments and partial-goodwill impairment 100% to Parent.',
        ],
        trap: 'Leaving subsidiary dividend income in Parent NI or charging downstream unrealized profits to NCI.',
        example: 'Parent owns 80% of Sub (partial goodwill). Parent own NI (no dividends) is ₱1,000,000; Sub NI is ₱400,000. Sub equipment was undervalued ₱100,000 (5-year life, ₱20,000 extra depreciation). Sub adjusted NI = ₱380,000; consolidated NI = ₱1,380,000; NCI (20%) = ₱76,000; Parent = ₱1,304,000.',
      },
      {
        id: 'afar-pfrs10-intercompany-inventory',
        name: 'Upstream and downstream intercompany inventory sales',
        formulas: [
          'Consolidated sales = Parent sales + Sub sales − 100% of intercompany sales',
          'Unrealized profit in ending inventory = Ending intercompany inventory × Seller GP rate on sales',
          'Consolidated COGS = Parent COGS + Sub COGS − Intercompany sales + Ending unrealized profit − Beginning unrealized profit',
          'NCI impact = (Beginning upstream unrealized profit − Ending upstream unrealized profit) × NCI %',
        ],
        steps: [
          'Eliminate 100% of intercompany sales and ending unrealized profit regardless of ownership %.',
          'Convert markup on cost to GP rate on sales (Markup ÷ (1 + Markup)) before multiplying.',
          'Charge downstream adjustments 100% to Parent; split upstream adjustments between Parent and NCI.',
        ],
        trap: 'Adjusting NCI for a downstream sale or eliminating only Parent % of intercompany sales and inventory.',
        example: 'Parent owns 80% of Sub. Sub sells to Parent (upstream) at 25% GP on sales. Parent inventory from Sub is ₱200,000 Jan 1 (realized ₱50,000) and ₱300,000 Dec 31 (unrealized ₱75,000). Sub NI is ₱500,000. Sub adjusted NI = ₱500,000 + ₱50,000 − ₱75,000 = ₱475,000; NCI (20%) = ₱95,000.',
      },
      {
        id: 'afar-pfrs10-intercompany-land',
        name: 'Intercompany land sales',
        formulas: [
          'Unrealized gain or (loss) eliminated = Intercompany selling price − Seller carrying amount',
          'Consolidated land = Original seller carrying amount (until outside resale)',
          'Consolidated gain on outside resale = Outside resale price − Original seller carrying amount',
        ],
        steps: [
          'Eliminate 100% of the gain in the sale year and keep land at original carrying amount.',
          'In later holding years, adjust beginning retained earnings (and beginning NCI if upstream).',
          'Recognize the deferred gain only when resold to an outsider (split with NCI if original sale was upstream).',
        ],
        trap: 'Amortizing an unrealized gain on land over time; land is non-depreciable, so the gain stays deferred until resale.',
        example: 'In 2026, 80%-owned Sub sells ₱600,000 land to Parent for ₱850,000 (upstream gain ₱250,000): land stays ₱600,000 and NCI drops ₱50,000. In 2028, Parent sells it outside for ₱920,000 (Parent books ₱70,000). Consolidated 2028 gain = ₱70,000 + ₱250,000 = ₱320,000; NCI gets 20% × ₱250,000 = ₱50,000.',
      },
      {
        id: 'afar-pfrs10-intercompany-depreciable-assets',
        name: 'Intercompany depreciable asset sales',
        formulas: [
          'Initial unrealized gain = Intercompany selling price − Seller carrying amount',
          'Annual excess depreciation (realized gain) = Initial unrealized gain ÷ Remaining useful life',
          'Remaining unrealized gain = Initial unrealized gain − Cumulative excess depreciation',
          'Consolidated carrying amount = Buyer carrying amount − Remaining unrealized gain',
        ],
        steps: [
          'In the transfer year, eliminate the full gain and cut depreciation by excess depreciation (pro-rate mid-year).',
          'In later years, debit beginning RE (and NCI if upstream) for unamortized gain and cut annual depreciation.',
          'Assign downstream net adjustments 100% to Parent; assign upstream adjustments to Sub adjusted NI.',
        ],
        trap: 'Eliminating the entire Year 1 gain without adding back Year 1 excess depreciation realized.',
        example: 'On Jan 1, 2026, Parent sells equipment carrying ₱450,000 (5-year life, SL, no residual) to 90%-owned Sub for ₱600,000 (downstream gain ₱150,000). Annual excess depreciation = ₱30,000. Net 2026 elimination = ₱120,000 (100% Parent). Dec 31 consolidated equipment = ₱480,000 − ₱120,000 = ₱360,000.',
      },
      {
        id: 'afar-pfrs10-intercompany-bonds',
        name: 'Intercompany bonds constructive retirement',
        formulas: [
          'Constructive gain or (loss) = Issuer bond carrying amount − Affiliate purchase price',
          'Subsequent-year net interest adjustment = Issuer interest expense eliminated − Buyer interest income eliminated',
        ],
        steps: [
          'Use bond carrying amount (face plus unamortized premium or minus discount), never face value alone.',
          'Eliminate Bonds Payable, Investment in Bonds, and intragroup interest accounts each year.',
          'Attribute both the constructive gain/loss and later piecemeal interest reversals to the issuing entity.',
          'If Sub is the issuer, constructive gain/loss and interest reversals split with NCI; if Parent, 100% Parent.',
        ],
        trap: 'Using bond face value instead of carrying amount to compute the constructive gain or loss.',
        example: 'Dec 31, 2026: 80%-owned Sub has ₱1,000,000 face bonds with ₱40,000 unamortized premium (carrying ₱1,040,000). Parent buys them on the open market for ₱980,000. Constructive gain = ₱1,040,000 − ₱980,000 = ₱60,000 in 2026 P&L. Sub is issuer, so Sub NI +₱60,000 (Parent ₱48,000; NCI ₱12,000).',
      },
      {
        id: 'afar-pfrs10-intercompany-dividends',
        name: 'Intercompany dividends and ending non-controlling interest balance',
        formulas: [
          'Consolidated dividends declared = Parent dividends declared only',
          'Ending NCI = Beginning NCI + NCI share of Sub adjusted NI − (Sub dividends × NCI %) + (Sub OCI × NCI %)',
        ],
        steps: [
          'Eliminate Parent\'s share of Sub dividends against dividend income (cost) or Investment in Sub (equity).',
          'Deduct only NCI % of Sub dividends when rolling forward NCI equity.',
        ],
        trap: 'Deducting 100% of subsidiary dividends from NCI instead of only the NCI ownership percentage.',
        example: 'Parent owns 80% of Sub. Jan 1 NCI is ₱1,000,000; Sub adjusted NI is ₱500,000; Sub declares ₱200,000 dividends; Parent declares ₱600,000. Consolidated dividends = ₱600,000. Ending NCI = ₱1,000,000 + (₱500,000 × 20%) − (₱200,000 × 20%) = ₱1,060,000.',
      },
      {
        id: 'afar-pfrs10-consolidated-retained-earnings',
        name: 'Consolidated retained earnings',
        formulas: [
          'Sub post-acq adjusted RE = (Sub end RE − Acq RE) − Cum. FV amortization − End upstream profit − Cum. full-GW impairment',
          'Consolidated RE = Parent RE (cost) + (Parent % × Sub post-acq adjusted RE) − End downstream profit − Cum. partial-GW impairment',
        ],
        steps: [
          'Use only Sub\'s post-acquisition RE increase, not Sub\'s total ending RE.',
          'Deduct only remaining ending unrealized profits (already-realized prior profits no longer reduce ending RE).',
          'If Parent uses the equity method, Parent RE already equals consolidated RE after all eliminations.',
        ],
        trap: 'Adding Parent\'s % of Subsidiary\'s total ending RE instead of only the post-acquisition increase.',
        example: 'Parent (cost) owns 80% of Sub (partial GW). Parent RE is ₱2,000,000; Sub RE rose from ₱400,000 to ₱900,000 (+₱500,000). Cum. FV depreciation is ₱60,000, ending downstream profit ₱30,000, partial-GW impairment ₱40,000. Consolidated RE = ₱2,000,000 + (80% × ₱440,000) − ₱30,000 − ₱40,000 = ₱2,282,000.',
      },
      {
        id: 'afar-pfrs10-goodwill-impairment-nci',
        name: 'Goodwill impairment under full versus partial goodwill',
        formulas: [
          'Full goodwill: CGU impairment = (Identifiable net assets + Full goodwill) − Recoverable amount',
          'Partial goodwill: Grossed-up goodwill = Recognized goodwill ÷ Parent %',
          'Partial goodwill: Total notional impairment = (Identifiable net assets + Grossed-up goodwill) − Recoverable amount',
          'Partial goodwill: Recognized goodwill impairment (100% Parent) = min(Recognized goodwill, Total notional impairment × Parent %)',
        ],
        steps: [
          'Under full goodwill, allocate goodwill impairment between Parent and NCI by ownership % (PAS 36.C6).',
          'Under partial goodwill, gross up goodwill first, then book only Parent % of notional goodwill impairment.',
          'Any notional impairment above grossed-up goodwill impairs identifiable assets and is shared with NCI.',
        ],
        trap: 'Testing partial goodwill without grossing it up first, or charging partial-goodwill impairment to NCI.',
        example: 'Parent owns 80% of Sub (partial GW ₱400,000; net assets ₱2,000,000; recoverable ₱2,300,000). Grossed-up GW = ₱400,000 ÷ 0.80 = ₱500,000; notional CGU = ₱2,500,000; notional impairment = ₱200,000. Recognized GW impairment = ₱200,000 × 80% = ₱160,000 (100% Parent; ₱0 NCI).',
      },
      {
        id: 'afar-pfrs10-ownership-change-no-loss',
        name: 'Changes in ownership interest without loss of control',
        formulas: [
          'Partial sale keeping control: NCI increase = Sub net assets (incl. goodwill if full-goodwill NCI) × % sold',
          'Parent equity adjustment (sale) = Consideration received − NCI increase',
          'Purchase from NCI: NCI decrease = Existing NCI carrying amount × (% bought ÷ Prior NCI %)',
          'Parent equity adjustment (purchase) = NCI decrease − Consideration paid',
        ],
        steps: [
          'Confirm control is retained, then account strictly as an equity transaction (PFRS 10.23, B96).',
          'Recognize ₱0 gain or loss in P&L and do NOT remeasure or derecognize goodwill.',
          'Record the difference directly in equity attributable to owners of the parent.',
        ],
        trap: 'Booking a P&L gain or reducing goodwill when selling part of a subsidiary while keeping control.',
        example: 'Parent owns 90% of Sub (full-goodwill NCI). Sub consolidated net assets including goodwill are ₱6,000,000. Parent sells 10% for ₱750,000, keeping 80% control. NCI increases by ₱600,000 (10%). Difference = ₱750,000 − ₱600,000 = ₱150,000 credited to Parent equity (₱0 P&L gain).',
      },
      {
        id: 'afar-pfrs10-loss-of-control',
        name: 'Loss of control of a subsidiary (deconsolidation)',
        formulas: [
          'Gain or (loss) = (Consideration + FV of retained investment + NCI derecognized) − (Sub net assets + Goodwill) + Parent share of reclassifiable OCI gain (or − loss)',
        ],
        steps: [
          'Derecognize 100% of Sub\'s identifiable net assets, consolidated goodwill, and NCI carrying amount.',
          'Measure consideration received and any retained investment at fair value (PFRS 10.25, B98).',
          'Reclassify only Parent\'s share of reclassifiable OCI to P&L (PAS 21.48B); transfer other OCI to RE.',
        ],
        trap: 'Carrying the retained investment at proportionate book value instead of remeasuring it to fair value through P&L.',
        example: 'Parent owns 80% of Sub (identifiable net assets ₱4,500,000; goodwill ₱500,000; NCI ₱1,000,000; no OCI). Parent sells 60% for ₱4,800,000 and retains a 20% associate (FV ₱1,500,000). Gain in P&L = (₱4,800,000 + ₱1,500,000 + ₱1,000,000) − ₱5,000,000 = ₱2,300,000.',
      },
    ],
  },
  {
    id: 'afar-derivatives-and-hedging',
    topic: 'Derivatives and Hedging Accounting (PFRS 9)',
    items: [
      {
        id: 'afar-pfrs9-forward-undesignated',
        name: 'Undesignated foreign currency forward contract',
        formulas: [
          'BUY forward FV = Notional FC × (Current forward rate for same maturity − Contracted forward rate)',
          'SELL forward FV = Notional FC × (Contracted forward rate − Current forward rate for same maturity)',
          'Discounted FV (if rate given) = Undiscounted FV ÷ (1 + Periodic discount rate)',
        ],
        steps: [
          'Compare the contracted rate to the forward rate for the SAME delivery date (not spot, until maturity).',
          'Discount to present value if a discount rate is given.',
          'Book positive FV as a derivative asset (P&L gain) and negative FV as a derivative liability (P&L loss).',
        ],
        trap: 'Using the interim spot rate instead of the remaining-term forward rate, or flipping the sign on a SELL forward.',
        example: 'On Nov 1, Trader enters an undesignated 90-day forward to BUY US$100,000 on Jan 30 at ₱57.00. On Dec 31, the 30-day forward rate for Jan 30 is ₱57.60 (ignore discounting). FV = $100,000 × (₱57.60 − ₱57.00) = ₱60,000 derivative asset and ₱60,000 P&L gain.',
      },
      {
        id: 'afar-pfrs9-futures-fair-value-hedge',
        name: 'Commodity futures in a fair value hedge of inventory',
        formulas: [
          'Short futures gain or (loss) = Quantity × (Contracted futures price − Current futures price)',
          'Inventory FV adjustment = Quantity × (Current spot price − Designation-date spot price)',
          'Adjusted inventory CA = Historical cost + Inventory FV adjustment',
          'Net P&L (ineffectiveness) = Futures gain or (loss) + Inventory FV gain or (loss)',
        ],
        steps: [
          'Recognize both the futures gain/loss and the hedged inventory FV change in P&L (PFRS 9.6.5.8).',
          'Adjust inventory historical cost by the spot FV change SINCE designation (do not write straight to market).',
        ],
        trap: 'Writing hedged inventory directly to current spot price instead of adjusting historical cost by the post-designation change.',
        example: 'Nov 1: Grain holds 10,000 sacks at ₱500 cost (spot ₱520) and shorts futures at ₱525 (FV hedge). Dec 31: spot ₱480, futures ₱486. Futures gain = 10,000 × (₱525 − ₱486) = ₱390,000. Inventory drop = 10,000 × (₱480 − ₱520) = −₱400,000. Inventory = ₱4,600,000; net P&L = −₱10,000.',
      },
      {
        id: 'afar-pfrs9-fair-value-hedge-firm',
        name: 'Fair value hedge of a foreign currency firm commitment',
        formulas: [
          'Derivative FV change = Notional × Forward rate change (in P&L)',
          'Firm commitment asset or liability = Opposite cumulative FX fair value change (in P&L)',
          'Adjusted revenue or asset cost = Spot amount adjusted by derecognized firm commitment',
        ],
        steps: [
          'Recognize both the forward FV change and the offsetting Firm Commitment Asset/Liability in P&L (PFRS 9.6.5.9).',
          'On delivery, derecognize the firm commitment into the initial asset cost or sales revenue.',
        ],
        trap: 'Leaving the firm commitment off the balance sheet or putting fair value hedge gains in OCI instead of P&L.',
        example: 'Oct 1: PH Tech signs a firm sale commitment for ¥10,000,000 on Mar 31 and enters a FV hedge SELL forward at ₱0.380. Dec 31: Mar 31 forward rate is ₱0.365 (no discounting). Forward asset = ¥10,000,000 × (₱0.380 − ₱0.365) = ₱150,000 (P&L gain); Firm Commitment Liability = ₱150,000 (P&L loss). Net P&L = ₱0.',
      },
      {
        id: 'afar-pfrs9-cash-flow-hedge-reserve',
        name: 'Cash flow hedge reserve and ineffectiveness ("lower of" test)',
        formulas: [
          'Cash flow hedge reserve (OCI) = min(|Cum. derivative gain/loss|, |Cum. PV change of hedged flows|) (derivative sign)',
          'Hedge ineffectiveness (P&L) = Cumulative derivative gain or loss − Cash flow hedge reserve',
        ],
        steps: [
          'Compare cumulative derivative gain/loss with cumulative PV change of hedged cash flows since inception.',
          'Book the lower absolute amount in OCI (PFRS 9.6.5.11(a)) and any over-hedge excess in P&L.',
        ],
        trap: 'Booking P&L ineffectiveness on an under-hedge (when the derivative move is smaller than the hedged item, P&L ineffectiveness is ₱0).',
        example: 'On a cash flow hedge of a forecast purchase, cumulative forward gain is ₱180,000 while cumulative PV change of hedged cash flows is ₱160,000. Cash flow hedge reserve (OCI) = min(₱180,000, ₱160,000) = ₱160,000. Ineffectiveness in P&L = ₱180,000 − ₱160,000 = ₱20,000 gain.',
      },
      {
        id: 'afar-pfrs9-cash-flow-hedge-basis',
        name: 'Cash flow hedge of forecast inventory purchase (basis adjustment)',
        formulas: [
          'Cumulative reserve (100% effective BUY forward) = Notional × (Settlement spot − Contracted forward)',
          'Initial inventory cost = (Notional × Settlement spot) − Cumulative hedge gain (or + Cumulative loss)',
        ],
        steps: [
          'Accumulate effective derivative gains or losses in OCI up to the inventory purchase date.',
          'On purchase, book inventory at spot and move the reserve from equity to inventory (PFRS 9.6.5.11(d)(i)).',
          'This basis adjustment bypasses OCI (not a reclassification) and locks in the forward rate.',
        ],
        trap: 'Recycling the reserve through OCI instead of transferring it directly from equity into inventory cost.',
        example: 'Importer enters a 100% effective cash flow hedge BUY forward for $50,000 at ₱56.00. Dec 31 forward is ₱57.20 (+₱60,000 OCI); Feb 1 settlement spot is ₱57.80 (+₱30,000 OCI; total ₱90,000). Inventory at spot = ₱2,890,000; basis adjustment −₱90,000 = ₱2,800,000 ($50,000 × ₱56.00).',
      },
      {
        id: 'afar-pfrs9-options-intrinsic-time',
        name: 'Foreign currency options: intrinsic value, time value, and cost of hedging',
        formulas: [
          'Call option intrinsic value = max(0, Spot rate − Strike price) × Notional',
          'Put option intrinsic value = max(0, Strike price − Spot rate) × Notional',
          'Option time value = Option total fair value − Option intrinsic value',
          'Undesignated option P&L = Ending option fair value − Initial premium paid',
        ],
        steps: [
          'Floor intrinsic value at ₱0; subtract it from total fair value to isolate time value.',
          'If undesignated, book the entire change in fair value (intrinsic plus time value) in P&L.',
          'In cash flow or FV hedges of intrinsic value only, excluded time value goes to OCI (PFRS 9.6.5.15).',
          'Release cost of hedging via basis/transaction (transaction-related) or amortization (time-period).',
        ],
        trap: 'Recording negative intrinsic value for an out-of-the-money option, or forgetting to deduct the initial premium paid.',
        example: 'ImportCo pays ₱45,000 for an undesignated call option to BUY $100,000 at ₱56.50 strike (spot ₱56.50). Dec 31 spot is ₱57.10 and option FV is ₱72,000. Intrinsic value = (₱57.10 − ₱56.50) × $100,000 = ₱60,000; time value = ₱12,000 (−₱33,000). Total P&L gain = ₱72,000 − ₱45,000 = ₱27,000.',
      },
      {
        id: 'afar-pfrs9-interest-rate-swap',
        name: 'Interest rate swap settlement and hedge classification',
        formulas: [
          'Periodic net swap receipt or (payment) = Notional × (Receive rate − Pay rate) × (Months ÷ 12)',
          'Effective net interest expense = Debt contractual interest − Net swap receipt (or + Net payment)',
          'Swap fair value (simplified) = Net periodic settlement × PV annuity factor for remaining periods',
        ],
        steps: [
          'Receive-fixed on fixed-rate debt = Fair Value Hedge (swap and debt adjusted in P&L).',
          'Pay-fixed on variable-rate debt = Cash Flow Hedge (effective swap FV change in OCI).',
          'Adjust debt interest expense by the periodic net swap settlement.',
        ],
        trap: 'Classifying a pay-fixed swap on variable-rate debt as a fair value hedge instead of a cash flow hedge.',
        example: 'BorrowCo has a ₱10,000,000 variable loan and a pay-fixed 8%, receive-variable swap (cash flow hedge). Benchmark is 9.5%: loan interest = ₱950,000; swap receipt = ₱10,000,000 × 1.5% = ₱150,000; net interest = ₱800,000 (8%). Year-end swap FV ₱240,000 (100% effective) goes to Asset and OCI.',
      },
    ],
  },
  {
    id: 'afar-foreign-currency',
    topic: 'Foreign Currency Transactions & Translation (PAS 21 / PAS 29)',
    items: [
      {
        id: 'afar-pas21-fc-transactions',
        name: 'Foreign currency monetary transactions and exchange differences',
        formulas: [
          'Initial peso amount = Foreign currency amount × Transaction-date spot rate',
          'Reporting-date peso amount = Foreign currency monetary balance × Closing spot rate',
          'Receivable FX gain or (loss) = FC receivable × (New rate − Old rate)',
          'Payable FX gain or (loss) = FC payable × (Old rate − New rate)',
        ],
        steps: [
          'Use transaction-date spot rate (if non-exchangeable, estimate orderly rate under PAS 21.19A, effective 2025).',
          'Retranslate monetary items at closing rate at year-end and recognize FX differences in P&L (PAS 21.23, 28).',
          'On settlement, compute FX gain or loss from the prior reporting or transaction date to settlement.',
        ],
        trap: 'Reversing the sign on payables: a rising foreign currency rate creates a gain on receivables but a loss on payables.',
        example: 'Nov 1: Buyer imports goods for $20,000 on credit (spot ₱56.00). Dec 1: pays $10,000 (spot ₱56.50). Dec 31: $10,000 unpaid (spot ₱57.20). Settled loss = $10,000 × (₱56.00 − ₱56.50) = −₱5,000. Year-end loss = $10,000 × (₱56.00 − ₱57.20) = −₱12,000. Total FX loss = ₱17,000.',
      },
      {
        id: 'afar-pas21-advance-payments',
        name: 'Non-monetary items and advance payments (IFRIC 22)',
        formulas: [
          'Historical-cost non-monetary item = FC cost × Historical transaction-date spot rate (never retranslated)',
          'Asset or revenue from advance = Advance amount × Spot rate when prepayment or deferred revenue was first recognized',
        ],
        steps: [
          'Under IFRIC 22, fix the transaction date when the non-monetary advance or deferred income is first booked.',
          'Recognize ₱0 FX gain or loss on delivery or at year-end for historical-cost non-monetary items.',
          'For non-monetary items at fair value, translate at the spot rate on the fair value date (PAS 21.23(c)).',
        ],
        trap: 'Retranslating a supplier advance payment at the delivery-date spot rate and booking a fake FX gain or loss.',
        example: 'Nov 1: Importer pays a $10,000 full advance for inventory at spot ₱56.00 (Prepaid Inventory ₱560,000). Goods arrive Dec 15 (spot ₱57.00); Dec 31 closing rate is ₱58.00. Under IFRIC 22, Inventory is ₱560,000 ($10,000 × ₱56.00) with ₱0 FX gain or loss.',
      },
      {
        id: 'afar-pas21-closing-rate-translation',
        name: 'Translation of a foreign operation and translation difference',
        formulas: [
          'Assets and liabilities = FC balance × Closing rate',
          'Income and expenses = FC amount × Transaction-date (or average) rate',
          'Current-year translation gain or (loss) in OCI = (End NA × Closing) − ((Beg NA × Beg rate) + (NI × Avg) − (Div × Div rate))',
          'Proof check = (Beg NA × (Closing − Beg)) + (NI × (Closing − Avg)) − (Div × (Closing − Div rate))',
        ],
        steps: [
          'Translate assets and liabilities at closing rate; income and expenses at transaction/average rate (PAS 21.39).',
          'Translate share capital at historical rate and dividends at declaration/payment-date rate.',
          'Positive result is a translation gain in OCI; balance-sheet cumulative reserve plugs ending NA to equity.',
        ],
        trap: 'Booking a foreign operation\'s translation difference in P&L instead of OCI, or using average rate for beginning net assets.',
        example: 'Foreign sub has Jan 1 net assets FC1,000,000 (rate ₱12.00) and earns FC200,000 (avg ₱12.50, no dividends). Dec 31 closing rate is ₱13.00. Expected NA = ₱12,000,000 + ₱2,500,000 = ₱14,500,000. Actual ending NA = FC1,200,000 × ₱13.00 = ₱15,600,000. OCI translation gain = ₱1,100,000.',
      },
      {
        id: 'afar-pas21-goodwill-net-investment',
        name: 'Foreign operation goodwill translation and disposal reclassification',
        formulas: [
          'Ending translated goodwill = Foreign currency goodwill × Closing rate',
          'Goodwill translation difference (OCI) = FC goodwill × (Closing rate − Opening or acquisition rate)',
          'Disposal P&L adjustment = Reclassification of Parent\'s cumulative translation reserve from OCI to P&L',
        ],
        steps: [
          'Treat foreign-sub goodwill and FV adjustments as foreign-sub assets translated at closing rate (PAS 21.47).',
          'Record the translation change in OCI (split with NCI under full goodwill).',
          'On disposal (loss of control), reclassify Parent\'s cumulative translation reserve to P&L (PAS 21.48).',
        ],
        trap: 'Freezing foreign-subsidiary goodwill at the acquisition-date historical rate instead of retranslating at closing rate.',
        example: 'Parent buys 100% of a foreign sub with FC100,000 goodwill at ₱50.00 (₱5,000,000). At Dec 31, closing rate is ₱53.00: goodwill becomes ₱5,300,000 (+₱300,000 OCI gain). If Parent later sells the sub with ₱300,000 cumulative gain, ₱300,000 reclassifies to P&L, raising disposal gain.',
      },
      {
        id: 'afar-pas29-nonmonetary-restatement',
        name: 'Hyperinflation restatement of non-monetary items and translation',
        formulas: [
          'Restated non-monetary item = Historical cost × (Reporting-date GPI ÷ Acquisition-date GPI)',
          'Restated income or expense (even) = Historical amount × (Reporting-date GPI ÷ Average GPI)',
          'Translation to stable currency = Restated current-period FC amounts × Closing rate (all items)',
        ],
        steps: [
          'Leave monetary items unadjusted; restate historical non-monetary items and P&L under PAS 29 first.',
          'Translate ALL restated current-period items (including P&L) at the closing rate (PAS 21.42(a)).',
          'Do NOT retranslate prior-year comparatives when presenting in a stable currency (PAS 21.42(b)).',
        ],
        trap: 'Translating a hyperinflationary sub\'s income statement at average rate instead of restating first and using closing rate.',
        example: 'A hyperinflationary entity bought land for FC4,000,000 at GPI 125. At Dec 31, GPI is 300 and closing rate is ₱0.50 = FC1. Restated land = FC4,000,000 × (300 ÷ 125) = FC9,600,000. Translated to pesos = FC9,600,000 × ₱0.50 = ₱4,800,000.',
      },
      {
        id: 'afar-pas29-net-monetary-position',
        name: 'Gain or loss on net monetary position in hyperinflation',
        formulas: [
          'Historical ending NMA = Beginning NMA + Monetary inflows − Monetary outflows',
          'Restated NMA = (Beg NMA × (End GPI ÷ Beg GPI)) + (Net monetary inflows × (End GPI ÷ Avg GPI))',
          'Purchasing power gain or (loss) in P&L = Historical ending NMA − Restated NMA',
        ],
        steps: [
          'Compute beginning NMA (monetary assets minus monetary liabilities) and trace historical ending NMA.',
          'Restate beginning NMA and monetary changes to year-end purchasing power using GPI ratios.',
          'Report net purchasing power gain or loss in P&L (PAS 29.9, 27); net monetary assets cause a loss.',
        ],
        trap: 'Putting the purchasing power gain or loss in OCI instead of P&L, or flipping the loss sign on net monetary assets.',
        example: 'Jan 1 NMA is FC500,000 (GPI 100). During the year (avg GPI 120), monetary sales are FC900,000 and expenses FC600,000 (net +FC300,000). Dec 31 GPI is 150. Actual ending NMA = FC800,000. Restated NMA = (FC500,000 × 150 ÷ 100) + (FC300,000 × 150 ÷ 120) = FC1,125,000. Loss in P&L = FC800,000 − FC1,125,000 = −FC325,000.',
      },
    ],
  },
  {
    id: 'afar-not-for-profit-organizations',
    topic: 'Not-for-Profit Organizations',
    items: [
      {
        id: 'afar-npo-contributions-conditions',
        name: 'Contributions, board designations, pledges, and conditional grants',
        formulas: [
          'Revenue without donor restrictions = Unrestricted gifts + Board-designated gifts',
          'Revenue with donor restrictions = Donor time- or purpose-restricted gifts + Net unconditional future pledges',
          'Net unconditional pledge = Gross pledge − Uncollectibles (at PV if multi-year)',
          'Refundable advance (liability) = Cash received on conditional grant with unmet barrier and right of return',
        ],
        steps: [
          'If a grant has an unmet barrier plus a right of return, record ₱0 revenue and book a Refundable Advance.',
          'Classify internally board-designated funds as Without Donor Restrictions.',
          'Classify unconditional pledges collectible in future periods as With Donor Restrictions (implied time limit).',
        ],
        trap: 'Classifying board-designated funds as With Donor Restrictions or recognizing a conditional grant before its barrier is met.',
        example: 'Hope Foundation gets: ₱600,000 unrestricted cash (board-designated for building); ₱400,000 donor-restricted for next year; ₱500,000 conditional matching grant (unmet); ₱200,000 unconditional pledge due next year (5% uncollectible = ₱190,000). Without restrictions = ₱600,000; with = ₱590,000; liability = ₱500,000.',
      },
      {
        id: 'afar-npo-net-asset-reclassification',
        name: 'Net asset classes and net assets released from restrictions',
        formulas: [
          'Ending without donor restrictions = Beg balance + Unrestricted revenues + Released from restrictions − Total expenses',
          'Ending with donor restrictions = Beg balance + Restricted revenues + Restricted earnings − Released from restrictions',
        ],
        steps: [
          'Use the two net asset classes (ASU 2016-14 / ASC 958): Without Donor Restrictions and With Donor Restrictions.',
          'Record 100% of all expenses inside Net Assets Without Donor Restrictions.',
          'Reclassify via Released from Restrictions when limits are met or restricted assets are placed in service.',
        ],
        trap: 'Deducting program expenses directly from Net Assets With Donor Restrictions without reclassifying first.',
        example: 'NPO starts with ₱500,000 without and ₱300,000 with restrictions. It gets ₱400,000 unrestricted and ₱200,000 restricted donations, and spends ₱450,000 (₱180,000 meets donor limits). Released = ₱180,000. Ending without = ₱500,000 + ₱400,000 + ₱180,000 − ₱450,000 = ₱630,000; with = ₱320,000.',
      },
      {
        id: 'afar-npo-donated-services',
        name: 'Recognition of contributed (volunteer) services',
        formulas: [
          'Recognized services = FV of services creating/enhancing non-financial assets + FV of specialized skills otherwise bought',
        ],
        steps: [
          'Recognize services that create or enhance a non-financial asset (Dr Asset / Cr Contribution Revenue).',
          'Or recognize if ALL 3 hold: specialized skill, provider holds it, NPO would buy it (ASC 958-605-25-16).',
          'Exclude general unskilled volunteer hours from the financial statements.',
        ],
        trap: 'Recognizing unskilled fundraising or clerical volunteer hours as contribution revenue because a peso value was given.',
        example: 'A shelter receives free CPA audit services worth ₱120,000 (would be purchased), licensed carpenter labor worth ₱80,000 building a storage room, and student flyer volunteers worth ₱50,000. Recognized contribution revenue = ₱120,000 + ₱80,000 = ₱200,000 (₱50,000 excluded).',
      },
      {
        id: 'afar-npo-hospital-revenue',
        name: 'Not-for-profit hospital net patient service revenue',
        formulas: [
          'Net patient service revenue = Gross patient charges − Charity care − Contractual adjustments − Implicit price concessions',
          'Total operating revenue = Net patient service revenue + Other operating revenue (cafeteria, gift shop, parking)',
        ],
        steps: [
          'Exclude charity care from revenue and receivables entirely (disclose cost in notes).',
          'Deduct PhilHealth/HMO contractual adjustments and implicit price concessions from gross charges.',
          'Show cafeteria, gift shop, and parking separately as other operating revenue.',
        ],
        trap: 'Including cafeteria sales in net patient service revenue, or booking charity care as bad debt expense.',
        example: 'St. Claire Hospital bills ₱12,000,000 gross patient charges (including ₱800,000 charity care), gives ₱2,200,000 PhilHealth/HMO contractual adjustments, and earns ₱350,000 cafeteria sales. Net patient revenue = ₱12,000,000 − ₱800,000 − ₱2,200,000 = ₱9,000,000; other operating revenue = ₱350,000.',
      },
      {
        id: 'afar-npo-school-revenue',
        name: 'Not-for-profit college and university net tuition revenue',
        formulas: [
          'Net tuition revenue = Gross tuition and fees − Scholarships (no service required) − Implicit price concessions',
          'Compensation expense = Tuition remissions granted to graduate assistants or employees for services',
        ],
        steps: [
          'Deduct merit scholarships and grants requiring no service as contra-revenue.',
          'Book tuition waivers granted for teaching or employee services as compensation expense, not contra-revenue.',
        ],
        trap: 'Deducting graduate assistant tuition waivers from gross tuition revenue instead of booking compensation expense.',
        example: 'Pacific University assesses ₱25,000,000 gross tuition, grants ₱3,000,000 merit scholarships (no service), gives ₱1,200,000 waivers to graduate teaching assistants, and estimates ₱500,000 uncollectible. Net tuition revenue = ₱25,000,000 − ₱3,000,000 − ₱500,000 = ₱21,500,000; compensation expense = ₱1,200,000.',
      },
    ],
  },
  {
    id: 'afar-government-accounting',
    topic: 'Government Accounting — General Fund (GAM / IPSAS)',
    items: [
      {
        id: 'afar-gam-budget-registries',
        name: 'Budget registries (RAPAL and RAOD) balances',
        formulas: [
          'Unreleased appropriations = Approved appropriations − Allotments received',
          'Unobligated allotment = Allotments received − Obligations incurred',
          'Unpaid obligations = Obligations incurred − Disbursements',
        ],
        steps: [
          'Appropriations, allotments, and obligations are posted ONLY in registries (no journal entries under GAM).',
          'Track appropriations and allotments in RAPAL; track allotments, ORS obligations, and disbursements in RAOD.',
        ],
        trap: 'Computing unpaid obligations as Allotments minus Disbursements instead of Obligations minus Disbursements.',
        example: 'An agency has ₱50,000,000 appropriations, ₱45,000,000 allotments, ₱41,000,000 obligations, and ₱36,000,000 disbursements. Unreleased appropriations = ₱5,000,000; unobligated allotment = ₱4,000,000; unpaid obligations = ₱41,000,000 − ₱36,000,000 = ₱5,000,000.',
      },
      {
        id: 'afar-gam-nca-disbursement-entries',
        name: 'Notice of Cash Allocation, disbursements, and Tax Remittance Advice entries',
        formulas: [
          'NCA receipt: Dr Cash-MDS, Regular; Cr Subsidy from National Government',
          'Payment with tax withheld: Dr Accounts Payable (gross); Cr Cash-MDS, Regular (net); Cr Due to BIR (tax)',
          'TRA constructive receipt: Dr Cash-Tax Remittance Advice; Cr Subsidy from National Government',
          'TRA constructive remittance: Dr Due to BIR; Cr Cash-Tax Remittance Advice',
        ],
        steps: [
          'Journalize receipt of the NCA (received net of tax) by debiting Cash-MDS, Regular.',
          'When paying with withholding tax, credit Cash-MDS, Regular for net cash and Due to BIR for tax.',
          'Remit withheld taxes via two TRA entries using Cash-Tax Remittance Advice (never Cash-MDS, Regular).',
        ],
        trap: 'Journalizing receipt of an allotment (registries only) or crediting Cash-MDS, Regular on a TRA remittance.',
        example: 'Agency receives ₱9,500,000 NCA (Dr Cash-MDS, Regular / Cr Subsidy). Pays ₱1,000,000 AP net of ₱50,000 tax (Cr Cash-MDS ₱950,000; Cr Due to BIR ₱50,000). On TRA: (1) Dr Cash-TRA ₱50,000 / Cr Subsidy ₱50,000; (2) Dr Due to BIR ₱50,000 / Cr Cash-TRA ₱50,000.',
      },
      {
        id: 'afar-gam-unused-nca',
        name: 'Reversion of unused (lapsed) Notice of Cash Allocation at year-end',
        formulas: [
          'Unused (lapsed) NCA = Total regular NCA received − Total MDS disbursements charged against NCA',
          'Reversion entry: Dr Subsidy from National Government; Cr Cash-MDS, Regular',
        ],
        steps: [
          'Deduct MDS disbursements (net of cancelled checks, excluding TRA) from regular NCA received.',
          'At quarter- or year-end, reverse the unused balance so Cash-MDS, Regular returns to zero.',
        ],
        trap: 'Carrying unused regular NCA forward to next year or deducting TRA remittances from Cash-MDS, Regular.',
        example: 'An agency receives ₱38,000,000 regular NCA in 2026 and makes ₱36,000,000 in MDS disbursements. Unused NCA = ₱38,000,000 − ₱36,000,000 = ₱2,000,000. Dec 31 entry: Dr Subsidy from National Government ₱2,000,000; Cr Cash-MDS, Regular ₱2,000,000.',
      },
      {
        id: 'afar-gam-surplus-closing',
        name: 'Net subsidy, closing entries, and surplus or deficit for the period',
        formulas: [
          'Net subsidy = Regular NCA received + Constructive NCA via TRA − Unused NCA reverted',
          'Surplus or (deficit) = Total revenue + Net subsidy − Total accrual expenses (PS, MOOE, financial, depreciation)',
          'Ending Accumulated Surplus/(Deficit) = Beginning balance + Surplus/(deficit) − Cash-Treasury/Agency Deposit, Regular closed',
        ],
        steps: [
          'Close revenues and net Subsidy from National Government to Revenue and Expense Summary.',
          'Close accrual expenses to Revenue and Expense Summary, then close it to Accumulated Surplus/(Deficit).',
          'Close Cash-Treasury/Agency Deposit, Regular directly to Accumulated Surplus/(Deficit) (GAM Ch. 19).',
        ],
        trap: 'Using budget obligations instead of accrual expenses for surplus, or forgetting to close Cash-Treasury/Agency Deposit, Regular directly to Accumulated Surplus/(Deficit).',
        example: 'Agency receives ₱20,000,000 NCA, remits ₱1,000,000 TRA, reverts ₱1,500,000 unused NCA (net subsidy ₱19,500,000). Earns ₱500,000 fees and incurs ₱18,200,000 accrual expenses. Surplus for period = ₱500,000 + ₱19,500,000 − ₱18,200,000 = ₱1,800,000.',
      },
      {
        id: 'afar-gam-ppe-depreciation-threshold',
        name: 'Government PPE capitalization threshold and 5% residual depreciation',
        formulas: [
          'PPE threshold (COA Circular 2022-004) = ₱50,000 or more per individual item',
          'Residual value (GAM minimum) = Acquisition cost × 5%',
          'Annual straight-line depreciation = (Acquisition cost − Residual value) ÷ Useful life',
        ],
        steps: [
          'Test each individual item\'s unit cost against ₱50,000 (raised from ₱15,000 by COA Circular 2022-004).',
          'Items under ₱50,000 are Semi-Expendable Property (expensed on issue, tracked via Inventory Custodian Slip).',
          'Deduct at least 5% residual value before computing straight-line depreciation on PPE (GAM Ch. 10, Sec. 27).',
        ],
        trap: 'Using the old ₱15,000 threshold, testing invoice totals instead of unit cost, or forgetting the 5% residual value.',
        example: 'Agency buys 3 printers at ₱32,000 each (₱96,000 total) and 1 photocopier for ₱1,200,000 (5-year life). Printers are below ₱50,000 each, so ₱96,000 is Semi-Expendable. Photocopier 5% residual = ₱60,000; annual depreciation = (₱1,200,000 − ₱60,000) ÷ 5 = ₱228,000.',
      },
      {
        id: 'afar-gam-budget-actual-comparison',
        name: 'Statement of comparison of budget and actual amounts (IPSAS 24)',
        formulas: [
          'Final budget = Original approved budget + Supplemental appropriations ± Realignments',
          'Budget variance (expenditure) = Final budget − Actual amounts on comparable budget basis',
        ],
        steps: [
          'Present actuals on the SAME basis as the budget (obligation or cash basis, IPSAS 24.31), not accrual.',
          'Reconcile budget-basis actuals to accrual financial statements in the notes.',
        ],
        trap: 'Comparing the obligation-basis final budget directly against accrual-basis expenses.',
        example: 'Agency has an ₱80,000,000 original budget, a ₱5,000,000 supplemental budget, and ₱80,500,000 budget-basis actuals. Final budget = ₱85,000,000. Budget variance = ₱85,000,000 − ₱80,500,000 = ₱4,500,000 (under budget).',
      },
    ],
  },
  {
    id: 'afar-cost-accounting',
    topic: 'Cost Accounting (Job-Order, Process, ABC, JIT & Joint Costs)',
    items: [
      {
        id: 'afar-cost-job-order-overhead',
        name: 'Job-order costing and under- or overapplied overhead',
        formulas: [
          'Predetermined overhead rate = Budgeted factory overhead ÷ Budgeted activity base',
          'Applied overhead = Predetermined overhead rate × Actual activity used',
          'Total job cost = Direct materials + Direct labor + Applied overhead',
          'Underapplied (+) or overapplied (−) overhead = Actual overhead − Applied overhead',
        ],
        steps: [
          'Compute the predetermined rate using budgeted figures, then apply it using actual activity.',
          'Close immaterial overhead variances to COGS; prorate material variances across WIP, FG, and COGS.',
        ],
        trap: 'Comparing actual overhead with budgeted overhead instead of applied overhead.',
        example: 'Budgeted OH is ₱1,200,000 over 80,000 DLH (₱15/hr). Job 101 uses ₱20,000 DM, ₱30,000 DL, and 500 hrs (applied OH ₱7,500; job cost ₱57,500). With 82,000 total actual hrs (applied ₱1,230,000) and ₱1,250,000 actual OH, underapplied OH = ₱20,000.',
      },
      {
        id: 'afar-cost-job-spoilage-rework',
        name: 'Job-order spoilage and rework (specific vs. common vs. abnormal)',
        formulas: [
          'Net spoilage cost = Cost of spoiled units − Disposal (salvage) value',
          'Normal specific job: Revised job cost = Original cost − Spoiled disposal value (or + Rework cost)',
          'Normal common to all jobs: Revised job cost = Original cost − Full spoiled cost (net loss or rework to FOH Control)',
          'Abnormal spoilage or rework = Charged to Loss from Abnormal Spoilage or Rework (period loss)',
        ],
        steps: [
          'Keep normal specific-job net spoilage or rework inside that job\'s WIP.',
          'Charge normal common-to-all-jobs net spoilage or rework to Factory Overhead Control.',
          'Expense abnormal net spoilage or abnormal rework as a period loss.',
        ],
        trap: 'Charging common normal rework to the specific job\'s WIP when the overhead rate already allows for it.',
        example: 'Job 205 has ₱250,000 cost and ₱12,000 rework. If normal and specific to Job 205\'s specs, Job 205 = ₱262,000. If normal and common to all jobs, ₱12,000 goes to FOH Control (Job 205 stays ₱250,000). If abnormal, ₱12,000 is a period loss (Job 205 stays ₱250,000).',
      },
      {
        id: 'afar-cost-process-weighted-average',
        name: 'Process costing: weighted average equivalent units and cost',
        formulas: [
          'Units completed = Beginning WIP + Units started − Ending WIP',
          'Weighted average EUP = Units completed + (Ending WIP × Ending % complete)',
          'Cost per EUP = (Beginning WIP cost + Current cost) ÷ Weighted average EUP',
          'Ending WIP cost = Sum of (Ending WIP EUP × Cost per EUP)',
        ],
        steps: [
          'Compute EUP separately for materials and conversion; ignore beginning WIP % complete.',
          'Blend beginning WIP cost and current cost in the numerator, then assign costs to completed and ending WIP.',
        ],
        trap: 'Subtracting prior-period work done on beginning WIP when using the weighted average method.',
        example: 'Beg WIP 2,000 (DM ₱30,000; CC ₱12,000); started 8,000 (current DM ₱120,000; CC ₱164,000); completed 7,000; end WIP 3,000 (DM 100%, CC 60%). EUP: DM 10,000 (₱15/EUP), CC 8,800 (₱20/EUP). Ending WIP = (3,000 × ₱15) + (1,800 × ₱20) = ₱81,000; transferred out = 7,000 × ₱35 = ₱245,000.',
      },
      {
        id: 'afar-cost-process-fifo',
        name: 'Process costing: FIFO equivalent units and cost',
        formulas: [
          'Started and completed = Units completed − Beginning WIP units',
          'FIFO EUP = (Beg WIP × (100% − Beg %)) + Started and completed + (End WIP × End %)',
          'FIFO cost per EUP = Current period cost only ÷ FIFO EUP',
          'Transferred-out cost = Prior beg WIP cost + (Beg WIP EUP to complete × Current rate) + (Started & completed × Current rate)',
        ],
        steps: [
          'Count ONLY current-period work in FIFO EUP (remaining % on beg WIP, 100% started & completed, % on end WIP).',
          'Divide current-period costs ONLY by FIFO EUP; add prior beg WIP cost straight to transferred-out cost.',
        ],
        trap: 'Using Beginning WIP % complete instead of (100% − Beg %), or adding beg WIP cost into FIFO unit cost.',
        example: 'Beg WIP 4,000 (25% CC; prior cost ₱25,000); started 20,000; end WIP 6,000 (50% CC). Completed = 18,000; started & completed = 14,000. FIFO CC EUP = (4,000 × 75%) + 14,000 + (6,000 × 50%) = 20,000. At ₱400,000 current CC (₱20/EUP): transferred out = ₱25,000 + (17,000 × ₱20) = ₱365,000; end WIP = ₱60,000.',
      },
      {
        id: 'afar-cost-process-spoilage',
        name: 'Process costing spoilage (normal vs. abnormal)',
        formulas: [
          'WA EUP with spoilage = Good completed + (Normal spoiled × Insp. %) + (Abnormal spoiled × Insp. %) + (End WIP × End %)',
          'Normal spoilage cost = Normal spoiled EUP × Cost per EUP (added to good units passing inspection)',
          'Abnormal spoilage loss = Abnormal spoiled EUP × Cost per EUP (period loss)',
        ],
        steps: [
          'Split total spoiled into normal (% of good units passing inspection) and abnormal (the excess).',
          'Include both normal and abnormal spoiled units in EUP at inspection % (for FIFO, also deduct Beg WIP × Beg %).',
          'Assign normal spoilage only to completed units if ending WIP has not passed inspection; otherwise prorate.',
        ],
        trap: 'Allocating normal spoilage cost to ending WIP that has not yet reached the inspection point.',
        example: 'No beg WIP; 10,000 started (DM at start ₱100,000; CC ₱190,000). Good completed 8,500; end WIP 1,000 (50% CC); spoiled at 100% inspection: 500 (normal 3% of good = 255; abnormal = 245). EUP: DM 10,000 (₱10), CC 9,500 (₱20; total ₱30). Transferred = (8,500 + 255) × ₱30 = ₱262,650; abnormal loss = ₱7,350; end WIP = ₱20,000.',
      },
      {
        id: 'afar-cost-joint-allocation',
        name: 'Joint cost allocation methods',
        formulas: [
          'Physical units = Joint cost × (Product units produced ÷ Total units produced)',
          'Sales value at split-off = Joint cost × (Product split-off value ÷ Total split-off value)',
          'NRV = Final sales value (produced) − Separable costs; Allocated = Joint cost × (Product NRV ÷ Total NRV)',
          'Constant GP % NRV: Overall GP % = (Total final sales − Total costs) ÷ Total final sales',
          'Constant GP % allocated = Product final sales × (1 − Overall GP %) − Product separable costs',
        ],
        steps: [
          'Deduct by-product NRV from joint cost first if using the production method.',
          'Always compute sales values and NRVs using units PRODUCED, not units sold.',
          'Allocated joint costs are sunk; process further only if incremental revenue exceeds separable cost.',
        ],
        trap: 'Allocating joint cost by final sales value without deducting separable costs under NRV, or using units sold instead of produced.',
        example: 'Joint cost is ₱540,000 for 10,000 X (sells ₱60 after ₱100,000 separable) and 20,000 Y (sells ₱30 after ₱200,000 separable). NRV: X = ₱600,000 − ₱100,000 = ₱500,000; Y = ₱600,000 − ₱200,000 = ₱400,000 (total ₱900,000). Joint cost: X = ₱540,000 × (5 ÷ 9) = ₱300,000; Y = ₱240,000.',
      },
      {
        id: 'afar-cost-by-products',
        name: 'By-product accounting: production method versus sales method',
        formulas: [
          'By-product NRV = (By-product units produced × Selling price) − Separable and disposal costs',
          'Production method: Net joint cost to main products = Total joint cost − By-product NRV',
          'Sales method: By-product net proceeds = (By-product units sold × Selling price) − Disposal costs on units sold',
        ],
        steps: [
          'Production method: book by-product inventory at NRV when produced and reduce main-product joint cost.',
          'Sales method: give 100% of joint cost to main products and book net proceeds as income or COGS cut when sold.',
        ],
        trap: 'Using by-product units SOLD instead of units PRODUCED when reducing joint cost under the production method.',
        example: 'Joint cost ₱500,000 yields 10,000 main units and 2,000 by-product units at ₱15 selling price and ₱2.50/unit disposal cost (₱5,000 total); 1,500 sold. Production method: NRV = ₱30,000 − ₱5,000 = ₱25,000; main joint cost = ₱475,000. Sales method: main gets ₱500,000; net proceeds = 1,500 × ₱12.50 = ₱18,750.',
      },
      {
        id: 'afar-cost-abc',
        name: 'Activity-based costing (ABC) overhead assignment',
        formulas: [
          'Activity rate = Estimated activity cost pool ÷ Total estimated cost driver quantity',
          'Assigned overhead = Sum of (Product driver usage × Activity rate across all pools)',
          'ABC overhead per unit = Assigned overhead ÷ Product units produced',
        ],
        steps: [
          'Match each cost pool to its cost-hierarchy driver (unit, batch, product-sustaining, facility).',
          'Multiply each activity rate by the product\'s driver usage and sum across all pools.',
        ],
        trap: 'Dividing a batch-level setup cost pool by total units instead of total setups.',
        example: 'Pools: setups ₱300,000 (150 setups = ₱2,000/setup) and machining ₱900,000 (30,000 hrs = ₱30/hr). Product A uses 40 setups and 6,000 hrs for 2,000 units. Assigned OH = (40 × ₱2,000) + (6,000 × ₱30) = ₱260,000 (₱130/unit).',
      },
      {
        id: 'afar-cost-backflush-jit',
        name: 'Backflush (JIT) costing and Raw and In Process inventory',
        formulas: [
          'Ending RIP = Beg RIP + Materials purchased − (Units completed (or sold, if no completion trigger) × Std DM/unit)',
          'Applied conversion = Units completed (or sold, per trigger) × Standard conversion cost per unit',
          'Ending Finished Goods = (Units completed − Units sold) × Standard total manufacturing cost per unit',
        ],
        steps: [
          'Check the trigger points (commonly 3: purchase, completion, sale; or 2: purchase and sale).',
          'Debit RIP on material purchase; accumulate actual conversion costs in Conversion Cost Control (never RIP).',
          'Close under- or overapplied conversion cost to COGS.',
        ],
        trap: 'Adding actual conversion costs to Raw and In Process (RIP); RIP tracks direct materials only.',
        example: 'Triggers: purchase, completion, sale. Std cost: ₱40 DM, ₱60 CC (₱100 total). No beg stock; buys ₱220,000 DM, incurs ₱310,000 actual CC, completes 5,000, sells 4,600. End RIP = ₱220,000 − (5,000 × ₱40) = ₱20,000. End FG = 400 × ₱100 = ₱40,000. Underapplied CC = ₱310,000 − ₱300,000 = ₱10,000.',
      },
      {
        id: 'afar-cost-service-allocation',
        name: 'Service department cost allocation (direct, step-down, reciprocal)',
        formulas: [
          'Direct method share = Production dept usage ÷ Sum of production depts\' usage only',
          'Step-down second dept total = Direct cost + Allocation from first service dept (allocated to production only)',
          'Reciprocal equations: S1 = Direct_1 + (p_21 × S2); S2 = Direct_2 + (p_12 × S1)',
        ],
        steps: [
          'Direct: ignore inter-service usage and re-base strictly on production departments.',
          'Step-down: allocate first service dept to all others, close it, then allocate second to production only.',
          'Reciprocal: solve simultaneous equations first, then apply original production % to reciprocated totals.',
        ],
        trap: 'Allocating costs back to an already-closed service department under step-down, or forgetting to re-base percentages.',
        example: 'IT (₱200,000) serves 20% HR, 80% Prod; HR (₱112,000) serves 25% IT, 75% Prod. Reciprocal: IT = ₱200,000 + 0.25(₱112,000 + 0.20 × IT) = ₱228,000 + 0.05 × IT, so IT = ₱240,000 and HR = ₱160,000. Prod gets (80% × ₱240,000) + (75% × ₱160,000) = ₱312,000.',
      },
    ],
  },
  {
    id: 'afar-other-special-topics',
    topic: 'Other Special Topics (PFRS 17 & IFRIC 12)',
    items: [
      {
        id: 'afar-ifric12-financial-vs-intangible',
        name: 'IFRIC 12 service concession models: financial, intangible, and bifurcated',
        formulas: [
          'Construction profit (PFRS 15) = Fair value of construction services − Construction cost incurred',
          'Financial asset = Present value of unconditional cash guaranteed by grantor',
          'Intangible asset (bifurcated) = Fair value of construction services − Financial asset recognized',
        ],
        steps: [
          'Do NOT recognize public infrastructure as PPE because the grantor controls it (IFRIC 12.11).',
          'Recognize a Financial Asset for guaranteed grantor cash (IFRIC 12.16) and Intangible for toll rights (12.17).',
        ],
        trap: 'Recording a BOT expressway or water plant as the operator\'s PPE or recognizing zero construction profit.',
        example: 'Metro Infra builds a tollway costing ₱800,000,000 (construction services FV ₱920,000,000) for a 20-year toll license plus a guaranteed payment (PV ₱350,000,000). Construction profit = ₱120,000,000. Financial Asset = ₱350,000,000; Intangible Asset = ₱920,000,000 − ₱350,000,000 = ₱570,000,000.',
      },
      {
        id: 'afar-ifric12-subsequent-measurement',
        name: 'IFRIC 12 subsequent accounting, borrowing costs, and resurfacing provision',
        formulas: [
          'Ending financial asset = Beg balance + (Beg balance × Effective rate) − Cash allocable to construction asset',
          'Annual intangible amortization = Intangible cost (incl. PAS 23 borrowing costs) ÷ Operating period',
          'Annual resurfacing provision (undiscounted) = Estimated resurfacing cost ÷ Years in cycle',
        ],
        steps: [
          'Financial asset: accrete interest (PFRS 9), split operating fees, and EXPENSE borrowing costs (IFRIC 12.22).',
          'Intangible asset: CAPITALIZE construction borrowing costs (PAS 23) and amortize over operations (PAS 38).',
          'Accrue contractual resurfacing obligations (non-upgrades) progressively under PAS 37 (IFRIC 12.21).',
        ],
        trap: 'Capitalizing borrowing costs under the financial asset model, or not separating operating-service fees from annual receipts.',
        example: 'Luzon Water holds a ₱550,000,000 IFRIC 12 financial asset (9% effective rate). Year 1 cash receipt is ₱100,000,000, including ₱20,000,000 for Year 1 operating services (₱80,000,000 for the asset). Interest = ₱49,500,000. Ending asset = ₱550,000,000 + ₱49,500,000 − ₱80,000,000 = ₱519,500,000.',
      },
      {
        id: 'afar-pfrs17-gmm-initial-csm',
        name: 'PFRS 17 General Measurement Model: initial fulfillment cash flows and CSM',
        formulas: [
          'Fulfillment cash flows (FCF) = PV of future outflows − PV of future inflows + Risk adjustment',
          'Initial contractual service margin (CSM) = −FCF (when FCF < 0, profitable group)',
          'Initial insurance contract liability (before cash receipt) = FCF + CSM = ₱0',
        ],
        steps: [
          'Philippine mandatory date: Jan 1, 2027 (deferred from 2025 by FSRSC, BOA, and IC; early adoption allowed).',
          'Offset negative FCF (net inflow) with an equal positive CSM so ₱0 day-one profit is booked (PFRS 17.38).',
        ],
        trap: 'Recognizing day-one profit on profitable insurance contracts or forgetting to add the risk adjustment to outflows.',
        example: 'Jan 1, 2027: Insurer issues contracts with PV of future premiums ₱1,200,000, PV of claims and costs ₱980,000, and risk adjustment ₱70,000. FCF = ₱980,000 − ₱1,200,000 + ₱70,000 = −₱150,000. Initial CSM = ₱150,000; day-one profit = ₱0; initial liability = ₱0.',
      },
      {
        id: 'afar-pfrs17-onerous-contracts',
        name: 'PFRS 17 onerous insurance contracts and loss component',
        formulas: [
          'Fulfillment cash flows (FCF) = PV of future outflows + Risk adjustment − PV of future inflows',
          'Day-one loss in P&L = FCF (when FCF > 0)',
          'Initial CSM = ₱0 (never negative); Loss component = FCF',
        ],
        steps: [
          'If initial FCF (including risk adjustment) is positive (net outflow), the group is onerous (PFRS 17.47).',
          'Set CSM to ₱0, recognize the full net outflow immediately in P&L, and track it as the Loss Component.',
        ],
        trap: 'Recording a negative CSM or omitting the risk adjustment when measuring the immediate onerous loss.',
        example: 'Jan 1, 2027: Insurer issues contracts with PV of future premiums ₱800,000, PV of claims and costs ₱860,000, and risk adjustment ₱40,000. FCF = ₱860,000 + ₱40,000 − ₱800,000 = +₱100,000 (onerous). CSM = ₱0; day-one loss in P&L = ₱100,000; loss component = ₱100,000.',
      },
      {
        id: 'afar-pfrs17-csm-subsequent',
        name: 'PFRS 17 subsequent contractual service margin roll-forward and revenue release',
        formulas: [
          'Interest accreted on CSM = Opening CSM × Locked-in discount rate',
          'CSM before release = Opening CSM + New contracts + Interest accreted + Favorable (or − Unfavorable) future-service FCF changes',
          'CSM released to revenue = CSM before release × (Current coverage units ÷ (Current + Future coverage units))',
          'Closing CSM = CSM before release − CSM released to revenue',
        ],
        steps: [
          'Accrete interest using the locked-in discount rate from initial recognition (PFRS 17.44(b)).',
          'Adjust CSM for future-service FCF changes (measured at locked-in rates; drops to ₱0 before hitting P&L).',
          'Release updated CSM to revenue LAST using current over total coverage units (PFRS 17.B119).',
        ],
        trap: 'Releasing CSM before interest accretion and future-service updates, or using current rates instead of locked-in rates.',
        example: 'Opening CSM is ₱200,000 (5% locked-in rate). Future outflows drop ₱30,000 (favorable); coverage units are 25 current and 75 future (100 total). Interest = ₱10,000. CSM before release = ₱200,000 + ₱10,000 + ₱30,000 = ₱240,000. Released = ₱240,000 × 25% = ₱60,000; closing CSM = ₱180,000.',
      },
      {
        id: 'afar-pfrs17-paa',
        name: 'PFRS 17 Premium Allocation Approach (PAA) for short-duration contracts',
        formulas: [
          'Initial LRC = Premiums received − Acquisition cash flows (or Premiums received if expensed immediately)',
          'Insurance revenue (passage of time) = Total expected premiums × (Coverage elapsed ÷ Total coverage)',
          'Closing LRC = Initial LRC − Insurance revenue recognized (+ Amortization of deferred acquisition costs, if deferred)',
        ],
        steps: [
          'Confirm PAA eligibility: coverage is 1 year or less, or PAA closely approximates GMM (PFRS 17.53).',
          'For coverage of 1 year or less, you may expense acquisition cash flows immediately (PFRS 17.59(a)).',
          'Recognize revenue over time (or by risk release pattern if significantly different) and reduce LRC.',
        ],
        trap: 'Deducting acquisition cash flows from LRC even when the insurer elected to expense them immediately.',
        example: 'Oct 1, 2027: Island Insurance issues 1-year policies for ₱1,200,000 cash under PAA and expenses ₱60,000 acquisition costs immediately. Initial LRC = ₱1,200,000. Oct to Dec revenue (3 months) = ₱1,200,000 × (3 ÷ 12) = ₱300,000. Dec 31 closing LRC = ₱1,200,000 − ₱300,000 = ₱900,000.',
      },
    ],
  },
];
