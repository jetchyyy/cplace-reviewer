import type { ChecklistGroup, Flow } from './types';

export const AUDIT_FLOWS: Flow[] = [
  {
    id: 'audit-process',
    title: 'The audit process from start to finish',
    intro:
      'Follow a financial statement audit from accepting the client to archiving the file after the report is signed.',
    nodes: [
      {
        kind: 'step',
        title: 'Evaluate client acceptance or continuance',
        detail:
          'Check client integrity, firm independence, competence, and available resources. For a new client, ask permission to communicate with the predecessor auditor.',
        basis: 'PSQM 1, PSA 220 (Revised)',
      },
      {
        kind: 'decision',
        question: 'Are the preconditions for an audit met?',
        branches: [
          {
            label: 'No',
            nodes: [
              {
                kind: 'end',
                title: 'Decline the engagement',
                detail:
                  'Do not accept if the reporting framework is unacceptable or management refuses to acknowledge its responsibilities under PSA 210.',
              },
            ],
          },
          {
            label: 'Yes',
            nodes: [
              {
                kind: 'step',
                title: 'Agree on terms in an engagement letter',
                detail:
                  'Document the objective, scope, responsibilities of management and the auditor, reporting framework, and expected report form before work begins.',
                basis: 'PSA 210',
              },
            ],
          },
        ],
      },
      {
        kind: 'step',
        title: 'Plan the audit and set materiality',
        detail:
          'Build an overall audit strategy and detailed audit plan. Set overall materiality, performance materiality, and any lower materiality for specific items.',
        basis: 'PSA 300, PSA 320',
      },
      {
        kind: 'step',
        title: 'Assess risks of material misstatement',
        detail:
          'Understand the entity, its environment, and internal control through inquiry, analytics, observation, and inspection. Identify risks at the financial statement and assertion levels, including fraud and non-compliance risks.',
        basis: 'PSA 315 (Revised 2019), PSA 240, PSA 250 (Revised)',
      },
      {
        kind: 'step',
        title: 'Design responses to assessed risks',
        detail:
          'Match overall responses to financial statement level risks and design further audit procedures whose nature, timing, and extent respond to assertion level risks.',
        basis: 'PSA 330',
      },
      {
        kind: 'step',
        title: 'Perform tests of controls (when required)',
        detail:
          'Test operating effectiveness if you plan to rely on controls or if substantive procedures alone cannot give enough evidence. Combine inquiry with inspection, observation, or reperformance.',
        basis: 'PSA 330, PSA 500',
      },
      {
        kind: 'step',
        title: 'Perform substantive procedures',
        detail:
          'Run tests of details and substantive analytical procedures for every material class of transactions, account balance, and disclosure, including estimates, confirmations, and physical counts.',
        basis: 'PSA 330, PSA 500, PSA 501, PSA 505, PSA 520, PSA 530, PSA 540 (Revised)',
      },
      {
        kind: 'step',
        title: 'Complete the audit',
        detail:
          'Review subsequent events, going concern, litigation, related parties, and uncorrected misstatements. Run final analytical procedures, obtain written representations dated as near as practicable to the report date, and finish any required engagement quality review.',
        basis: 'PSA 450, PSA 520, PSA 560, PSA 570 (Revised), PSA 580, PSQM 2',
      },
      {
        kind: 'step',
        title: 'Form the opinion and issue the report',
        detail:
          'Evaluate whether sufficient appropriate evidence supports the financial statements and issue an unmodified or modified report. Date the report no earlier than when all required evidence is obtained and any required EQR is complete.',
        basis: 'PSA 700 (Revised), PSA 701, PSA 705 (Revised), PSA 706 (Revised), PSQM 2',
      },
      {
        kind: 'step',
        title: 'Assemble and retain the final audit file',
        detail:
          'Finish administrative assembly of the audit file without adding new conclusions, and respond to any post-report facts that become known. Do not delete working papers before retention ends.',
        deadline: 'Assemble within 60 days after report date; retain at least 5 years',
        basis: 'PSA 230, PSA 560, PSQM 1',
      },
      {
        kind: 'end',
        title: 'Audit file archived',
        detail:
          'If rare changes are made after assembly, document the specific reasons and when and by whom they were made and reviewed.',
      },
    ],
  },
  {
    id: 'controls-vs-substantive',
    title: 'Tests of controls or straight to substantive procedures?',
    intro:
      'Decide whether to test how controls operate or go straight to substantive testing, and see how test results change your work.',
    nodes: [
      {
        kind: 'step',
        title: 'Evaluate control design and implementation',
        detail:
          'Check whether relevant controls are designed well enough to prevent or detect misstatements and are actually in use before deciding to rely on them.',
        basis: 'PSA 315 (Revised 2019)',
      },
      {
        kind: 'decision',
        question: 'Will you rely on controls, or are substantive tests alone not enough?',
        branches: [
          {
            label: 'No (substantive approach)',
            nodes: [
              {
                kind: 'step',
                title: 'Skip tests of controls',
                detail:
                  'Assess control risk at maximum when controls are weak, not implemented, or less efficient to test than going straight to substantive work.',
                basis: 'PSA 330',
              },
              {
                kind: 'step',
                title: 'Plan extensive substantive procedures',
                detail:
                  'Rely on persuasive tests of details, usually done at period end with larger sample sizes, to reduce detection risk.',
                basis: 'PSA 330',
              },
            ],
          },
          {
            label: 'Yes (test controls)',
            nodes: [
              {
                kind: 'step',
                title: 'Test operating effectiveness of controls',
                detail:
                  'Test that controls worked consistently during the period using inquiry plus inspection, observation, or reperformance. Controls for significant risks must be tested in the current period.',
                basis: 'PSA 330',
              },
              {
                kind: 'decision',
                question: 'Did the controls operate effectively?',
                branches: [
                  {
                    label: 'Yes (tests pass)',
                    nodes: [
                      {
                        kind: 'step',
                        title: 'Rely on controls to reduce substantive work',
                        detail:
                          'Keep the lower assessed control risk. You can use smaller sample sizes, shift some tests to interim dates, or rely more on substantive analytical procedures.',
                        basis: 'PSA 330',
                      },
                    ],
                  },
                  {
                    label: 'No (deviations found)',
                    nodes: [
                      {
                        kind: 'step',
                        title: 'Raise risk assessment and expand testing',
                        detail:
                          'Investigate deviations and test any compensating controls. Otherwise raise control risk and expand substantive tests, or consider modifying the opinion if substantive tests alone cannot give enough evidence.',
                        basis: 'PSA 330, PSA 265, PSA 705 (Revised)',
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        kind: 'step',
        title: 'Run substantive procedures for every material item',
        detail:
          'No matter how strong internal control is, you must always perform substantive procedures for each material class of transactions, account balance, and disclosure.',
        basis: 'PSA 330',
      },
      {
        kind: 'end',
        title: 'Combine evidence for the assertion',
        detail:
          'Evaluate whether your control and substantive evidence together reduce audit risk to an acceptably low level.',
      },
    ],
  },
  {
    id: 'which-opinion',
    title: 'Which audit opinion?',
    intro:
      'Choose between an unmodified, qualified, adverse, or disclaimer of opinion. Effects are pervasive if they are not confined to specific items, affect a substantial part of the statements, or are fundamental to users.',
    nodes: [
      {
        kind: 'step',
        title: 'Evaluate misstatements and scope limitations',
        detail:
          'Compare uncorrected misstatements against materiality and check whether you obtained sufficient appropriate evidence. Ask management to fix misstatements or remove scope limits first.',
        basis: 'PSA 450, PSA 700 (Revised), PSA 705 (Revised)',
      },
      {
        kind: 'decision',
        question: 'Are there unresolved material issues?',
        branches: [
          {
            label: 'No material issues',
            nodes: [
              {
                kind: 'step',
                title: 'Check if extra report sections are needed',
                detail:
                  'Consider whether Key Audit Matters (for listed entities), a Material Uncertainty Related to Going Concern section, or an Emphasis of Matter or Other Matter paragraph is needed.',
                basis: 'PSA 701, PSA 570 (Revised), PSA 706 (Revised)',
              },
              {
                kind: 'end',
                title: 'Unmodified opinion',
                detail:
                  'State that the financial statements present fairly, in all material respects, in accordance with the reporting framework (PSA 700 (Revised)).',
              },
            ],
          },
          {
            label: 'Material misstatement',
            nodes: [
              {
                kind: 'decision',
                question: 'Is the misstatement pervasive?',
                branches: [
                  {
                    label: 'Material, not pervasive',
                    nodes: [
                      {
                        kind: 'end',
                        title: 'Qualified opinion ("except for")',
                        detail:
                          'State that except for the effects of the matter described in the Basis for Qualified Opinion section, the statements present fairly (PSA 705 (Revised)).',
                      },
                    ],
                  },
                  {
                    label: 'Material and pervasive',
                    nodes: [
                      {
                        kind: 'end',
                        title: 'Adverse opinion',
                        detail:
                          'State that because of the significance of the matter described in the Basis for Adverse Opinion section, the statements do not present fairly (PSA 705 (Revised)).',
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            label: 'Lack of audit evidence',
            nodes: [
              {
                kind: 'decision',
                question: 'Could the possible effects be pervasive?',
                branches: [
                  {
                    label: 'Material, not pervasive',
                    nodes: [
                      {
                        kind: 'end',
                        title: 'Qualified opinion ("except for")',
                        detail:
                          'State that except for the possible effects of the matter described in the Basis for Qualified Opinion section, the statements present fairly (PSA 705 (Revised)).',
                      },
                    ],
                  },
                  {
                    label: 'Material and pervasive',
                    nodes: [
                      {
                        kind: 'end',
                        title: 'Disclaimer of opinion (or withdraw)',
                        detail:
                          'State that you do not express an opinion because you could not obtain sufficient appropriate evidence. If management imposed the scope limit, withdraw if practicable and legally allowed. Disclaim only if you cannot withdraw (PSA 705 (Revised)).',
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'going-concern',
    title: 'Going concern evaluation and reporting',
    intro:
      'Trace going concern from events or conditions to the auditor report under PSA 570 (Revised) in force as of December 7, 2026. Note: PSA 570 (Revised 2024) takes effect for periods beginning on or after December 15, 2026.',
    nodes: [
      {
        kind: 'step',
        title: 'Identify events or conditions and review assessment',
        detail:
          'Check for financial, operating, or other signs casting significant doubt and evaluate management assessment covering at least 12 months from the financial statement date. If management refuses to make or extend its assessment, consider a qualified or disclaimer opinion.',
        basis: 'PSA 570 (Revised)',
      },
      {
        kind: 'step',
        title: 'Run extra procedures if significant doubt exists',
        detail:
          'When events or conditions cast significant doubt, evaluate management plans, test cash flow forecasts, check subsequent facts, and obtain written representations on those plans.',
        basis: 'PSA 570 (Revised)',
      },
      {
        kind: 'decision',
        question: 'What is your conclusion on going concern?',
        branches: [
          {
            label: 'Basis appropriate, no material uncertainty',
            nodes: [
              {
                kind: 'step',
                title: 'Check close-call disclosures',
                detail:
                  'If significant doubt existed but was mitigated, confirm that the notes explain the key events, conditions, and management judgments.',
                basis: 'PSA 570 (Revised)',
              },
              {
                kind: 'end',
                title: 'Unmodified opinion',
                detail:
                  'Issue a standard unmodified report with no separate going concern section. For a listed entity, consider if a close-call judgment is a Key Audit Matter.',
              },
            ],
          },
          {
            label: 'Basis appropriate, material uncertainty exists',
            nodes: [
              {
                kind: 'decision',
                question: 'Are the financial statement disclosures adequate?',
                branches: [
                  {
                    label: 'Yes',
                    nodes: [
                      {
                        kind: 'end',
                        title: 'Unmodified opinion + going concern section',
                        detail:
                          'Keep the opinion unmodified and add a separate "Material Uncertainty Related to Going Concern" section pointing to the note and stating that the opinion is not modified.',
                      },
                    ],
                  },
                  {
                    label: 'No',
                    nodes: [
                      {
                        kind: 'end',
                        title: 'Qualified or adverse opinion',
                        detail:
                          'Modify the opinion depending on pervasiveness, and state in the Basis section that a material uncertainty exists and is not adequately disclosed (PSA 570 (Revised), PSA 705 (Revised)).',
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            label: 'Going concern basis inappropriate',
            nodes: [
              {
                kind: 'decision',
                question: 'Are statements prepared on an acceptable alternate basis?',
                branches: [
                  {
                    label: 'No (still on going concern basis)',
                    nodes: [
                      {
                        kind: 'end',
                        title: 'Adverse opinion',
                        detail:
                          'Issue an adverse opinion regardless of whether the notes explain why the going concern basis is inappropriate (PSA 570 (Revised)).',
                      },
                    ],
                  },
                  {
                    label: 'Yes (alternate basis, e.g. liquidation)',
                    nodes: [
                      {
                        kind: 'end',
                        title: 'Unmodified opinion + Emphasis of Matter',
                        detail:
                          'If the alternate basis is acceptable and adequately disclosed, express an unmodified opinion and consider an Emphasis of Matter paragraph to alert users (PSA 570 (Revised), PSA 706 (Revised)).',
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'subsequent-events',
    title: 'Subsequent events',
    intro:
      'Your duty changes once the report is dated: active search up to the report date, and passive response only to facts that become known afterward.',
    nodes: [
      {
        kind: 'decision',
        question: 'When did the event or fact come to light?',
        branches: [
          {
            label: 'Before the report date',
            nodes: [
              {
                kind: 'step',
                title: 'Perform active subsequent events procedures',
                detail:
                  'Ask management, read post-year-end board minutes and interim financials, and review management procedures to catch adjusting and non-adjusting events.',
                basis: 'PSA 560',
              },
              {
                kind: 'step',
                title: 'Confirm proper adjustment or disclosure',
                detail:
                  'Verify that adjusting events update the amounts and material non-adjusting events are disclosed, and obtain written representations.',
                basis: 'PSA 560, PAS 10',
              },
              {
                kind: 'end',
                title: 'Issue report (modify if unresolved)',
                detail:
                  'Issue an unmodified report if properly reflected, or modify the opinion under PSA 705 (Revised) if management refuses needed changes.',
              },
            ],
          },
          {
            label: 'After report date, before issue',
            nodes: [
              {
                kind: 'step',
                title: 'Discuss the newly known fact with management',
                detail:
                  'You have no duty to search after the report date, but if a fact becomes known that could have changed your report, discuss it with management and those charged with governance to see if amendment is needed.',
                basis: 'PSA 560',
              },
              {
                kind: 'decision',
                question: 'Does management amend the financial statements?',
                branches: [
                  {
                    label: 'Yes',
                    nodes: [
                      {
                        kind: 'end',
                        title: 'Audit amendment and re-date or dual-date',
                        detail:
                          'Extend subsequent events procedures to a new report date, or where permitted restrict procedures to the amendment and dual-date or issue a restricted new report (PSA 560).',
                      },
                    ],
                  },
                  {
                    label: 'No',
                    nodes: [
                      {
                        kind: 'end',
                        title: 'Modify report or tell management not to issue',
                        detail:
                          'If the report is not yet provided, modify the opinion. If already provided, notify management and those charged with governance not to issue; if issued anyway, take action to prevent reliance (PSA 560).',
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            label: 'After statements are issued',
            nodes: [
              {
                kind: 'step',
                title: 'Discuss the fact and management response',
                detail:
                  'You have no duty to search after issue, but if a pre-existing fact becomes known that could have changed your report, discuss with management and those charged with governance whether amendment is needed.',
                basis: 'PSA 560',
              },
              {
                kind: 'decision',
                question: 'Does management amend and inform prior users?',
                branches: [
                  {
                    label: 'Yes',
                    nodes: [
                      {
                        kind: 'end',
                        title: 'Issue a new report explaining the change',
                        detail:
                          'Audit the amendment, review steps to inform prior recipients, and issue a new report with an Emphasis of Matter or Other Matter paragraph explaining the revision (PSA 560).',
                      },
                    ],
                  },
                  {
                    label: 'No',
                    nodes: [
                      {
                        kind: 'end',
                        title: 'Take action to prevent reliance on report',
                        detail:
                          'Notify management and those charged with governance that you will seek to prevent future reliance on the auditor report, and take appropriate legal or regulatory steps if they still fail to act (PSA 560).',
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];

export const AUDIT_CHECKLISTS: ChecklistGroup[] = [
  {
    id: 'cash',
    title: 'Cash and cash equivalents',
    items: [
      {
        procedure:
          'Conduct a simultaneous surprise count of petty cash and undeposited collections with the custodian present, and compare with book balances.',
        assertion: 'Existence',
      },
      {
        procedure:
          'Send standard bank confirmations directly to all banks, including accounts closed during the year, to confirm year-end balances.',
        assertion: 'Existence',
      },
      {
        procedure:
          'Trace prenumbered official receipts and validated deposit slips forward to the cash receipts journal and bank statements.',
        assertion: 'Completeness',
      },
      {
        procedure:
          'Reperform year-end bank reconciliations and verify deposits in transit, outstanding checks, and book adjustments against a cutoff bank statement sent directly by the bank.',
        assertion: 'Accuracy, valuation and allocation',
      },
      {
        procedure:
          'Prepare an interbank transfer schedule comparing book and bank dates around year-end to detect check kiting.',
        assertion: 'Cutoff',
      },
      {
        procedure:
          'Inspect bank confirmations and loan agreements for compensating balances, liens, or restrictions on the use of cash.',
        assertion: 'Rights and obligations',
      },
      {
        procedure:
          'Verify that customer postdated checks, restricted funds, and bank overdrafts without a right of offset are reported in the proper accounts.',
        assertion: 'Classification',
      },
    ],
  },
  {
    id: 'receivables-revenue',
    title: 'Receivables and revenue',
    items: [
      {
        procedure:
          'Send positive confirmations directly to a sample of customers to verify year-end balances, and run alternative procedures for non-responses.',
        assertion: 'Existence',
      },
      {
        procedure:
          'Compare dates, customer names, and amounts on validated deposit slips against remittance advices and customer ledger postings to detect lapping.',
        assertion: 'Existence',
      },
      {
        procedure:
          'Vouch a sample of recorded sales entries in the sales journal back to approved customer orders, sales invoices, and bills of lading.',
        assertion: 'Occurrence',
      },
      {
        procedure:
          'Trace a sample of prenumbered shipping documents forward to sales invoices and the sales journal.',
        assertion: 'Completeness',
      },
      {
        procedure:
          'Inspect shipping documents, sales invoices, and post-year-end credit memos around the reporting date to verify sales are recorded in the right period.',
        assertion: 'Cutoff',
      },
      {
        procedure:
          'Test the aging schedule of accounts receivable, inspect subsequent collections after year-end, and evaluate the expected credit loss allowance.',
        assertion: 'Accuracy, valuation and allocation',
      },
      {
        procedure:
          'Inspect loan agreements, board minutes, and factoring contracts to identify receivables pledged as collateral or transferred with recourse.',
        assertion: 'Rights and obligations',
      },
      {
        procedure:
          'Review related-party receivables, credit balances in customer accounts, and PFRS 15 revenue disaggregation disclosures.',
        assertion: 'Presentation',
      },
    ],
  },
  {
    id: 'inventories-cos',
    title: 'Inventories and cost of sales',
    items: [
      {
        procedure:
          'Attend the physical inventory count, select items from the perpetual inventory records, and locate and count them on the warehouse floor.',
        assertion: 'Existence',
      },
      {
        procedure:
          'During count observation, select items from the warehouse floor and trace test counts forward to the final inventory summary.',
        assertion: 'Completeness',
      },
      {
        procedure:
          'Confirm inventory held by third-party warehouses directly, and verify that consigned goods held for others are excluded from inventory.',
        assertion: 'Rights and obligations',
      },
      {
        procedure:
          'Inspect receiving reports, shipping documents, and FOB shipping point or FOB destination terms around year-end to test cutoff and goods in transit.',
        assertion: 'Cutoff',
      },
      {
        procedure:
          'Test unit costs against supplier invoices and recompute inventory costing under FIFO or weighted average cost formulas.',
        assertion: 'Accuracy, valuation and allocation',
      },
      {
        procedure:
          'Compare inventory cost against net realizable value using post-year-end selling prices less costs to complete and sell, and check for obsolete or damaged stock.',
        assertion: 'Accuracy, valuation and allocation',
      },
      {
        procedure:
          'Vouch a sample of cost of sales entries back to shipping documents and perpetual inventory cost records.',
        assertion: 'Occurrence',
      },
      {
        procedure:
          'Verify that inventories are grouped into raw materials, work in process, and finished goods, and that pledged stock and write-downs are disclosed.',
        assertion: 'Presentation',
      },
    ],
  },
  {
    id: 'ppe',
    title: 'Property, plant and equipment',
    items: [
      {
        procedure:
          'Select recorded assets from the PPE register and physically inspect them on site to confirm they exist and spot unrecorded retirements.',
        assertion: 'Existence',
      },
      {
        procedure:
          'Vouch current-year PPE additions back to board approvals, purchase contracts, and supplier invoices.',
        assertion: 'Occurrence',
      },
      {
        procedure:
          'Inspect Transfer Certificates of Title, deeds of sale, and LTO registrations in the entity name, checking for annotated mortgages or liens.',
        assertion: 'Rights and obligations',
      },
      {
        procedure:
          'Analyze the repairs and maintenance expense account and inspect large vendor invoices to detect capitalizable PPE costs improperly expensed.',
        assertion: 'Completeness',
      },
      {
        procedure:
          'Recompute depreciation expense and review useful lives, residual values, and borrowing cost capitalization under PAS 16 and PAS 23.',
        assertion: 'Accuracy, valuation and allocation',
      },
      {
        procedure:
          'Evaluate signs of impairment under PAS 36 and review independent expert appraisals for revalued property.',
        assertion: 'Accuracy, valuation and allocation',
      },
      {
        procedure:
          'Check that PPE carrying amounts, depreciation methods, pledged assets, and capital commitments are clearly disclosed in the notes.',
        assertion: 'Presentation',
      },
    ],
  },
  {
    id: 'intangibles',
    title: 'Intangible assets',
    items: [
      {
        procedure:
          'Vouch current-year intangible asset additions back to purchase contracts, license agreements, and payment records.',
        assertion: 'Occurrence',
      },
      {
        procedure:
          'Inspect patent certificates, trademark registrations, franchise contracts, and copyright filings to confirm legal title and remaining legal life.',
        assertion: 'Rights and obligations',
      },
      {
        procedure:
          'Trace qualifying acquired or internally developed intangible assets from board minutes and project records forward to the intangible asset register.',
        assertion: 'Completeness',
      },
      {
        procedure:
          'Review research and development expenses to verify research costs are expensed and capitalized development costs meet PAS 38 criteria.',
        assertion: 'Classification',
      },
      {
        procedure:
          'Recompute amortization for finite-life intangibles and confirm that goodwill and indefinite-life intangibles are not amortized.',
        assertion: 'Accuracy, valuation and allocation',
      },
      {
        procedure:
          'Test goodwill, indefinite-life intangibles, and assets not yet ready for use for annual impairment under PAS 36 by checking cash flow and discount rate assumptions.',
        assertion: 'Accuracy, valuation and allocation',
      },
      {
        procedure:
          'Verify that the notes separate finite-life from indefinite-life intangibles, state amortization methods, and disclose impairment assumptions.',
        assertion: 'Presentation',
      },
    ],
  },
  {
    id: 'investments',
    title: 'Investments',
    items: [
      {
        procedure:
          'Count security certificates on hand simultaneously with cash, or confirm securities held by independent custodians and brokers directly.',
        assertion: 'Existence',
      },
      {
        procedure:
          'Inspect security certificates, bond indentures, and custodian statements to confirm ownership in the entity name and check for pledges.',
        assertion: 'Rights and obligations',
      },
      {
        procedure:
          'Trace broker advices, board investment approvals, and dividend declarations forward to investment and investment income accounts.',
        assertion: 'Completeness',
      },
      {
        procedure:
          'Recompute amortized cost, effective interest income, and fair values against active market quotes or valuation models under PFRS 9 and PFRS 13.',
        assertion: 'Accuracy, valuation and allocation',
      },
      {
        procedure:
          'For equity-method associates, obtain the investee audited financial statements and recompute the entity share of profit or loss.',
        assertion: 'Accuracy, valuation and allocation',
      },
      {
        procedure:
          'Evaluate the business model and cash flow characteristics tests to verify classification as FVTPL, FVOCI, or amortized cost.',
        assertion: 'Classification',
      },
      {
        procedure:
          'Verify that fair value hierarchy levels (Levels 1 to 3), investment income, and pledged securities are properly disclosed.',
        assertion: 'Presentation',
      },
    ],
  },
  {
    id: 'payables-purchases',
    title: 'Accounts payable and purchases',
    items: [
      {
        procedure:
          'Search for unrecorded liabilities by examining post-year-end cash disbursements, unpaid vendor invoices, and unmatched receiving reports.',
        assertion: 'Completeness',
      },
      {
        procedure:
          'Send confirmations to major suppliers, including accounts with zero or small balances, and reconcile replies against vendor statements.',
        assertion: 'Completeness',
      },
      {
        procedure:
          'Trace a sample of prenumbered receiving reports forward to vendor invoices and the purchases journal.',
        assertion: 'Completeness',
      },
      {
        procedure:
          'Vouch a sample of recorded purchases back to approved purchase orders, receiving reports, and vendor invoices (three-way match).',
        assertion: 'Occurrence',
      },
      {
        procedure:
          'Inspect receiving reports and supplier invoices for several days before and after year-end to verify purchases are recorded in the right period.',
        assertion: 'Cutoff',
      },
      {
        procedure:
          'Foot the accounts payable subsidiary ledger, agree it to the general ledger control account, and check closing exchange rates on foreign payables.',
        assertion: 'Accuracy, valuation and allocation',
      },
      {
        procedure:
          'Review supplier accounts for material debit balances needing reclassification and verify separate disclosure of related-party payables.',
        assertion: 'Presentation',
      },
    ],
  },
  {
    id: 'loans-liabilities',
    title: 'Loans and other liabilities',
    items: [
      {
        procedure:
          'Confirm loan balances, interest rates, maturities, collateral, and covenant status directly with lenders and bond trustees.',
        assertion: 'Existence',
      },
      {
        procedure:
          'Trace new borrowings and guarantees from board minutes, bank confirmations, and interest expense records forward to the debt schedule.',
        assertion: 'Completeness',
      },
      {
        procedure:
          'Send inquiry letters to external legal counsel and review legal expense accounts to identify unrecorded litigation, claims, and contingencies.',
        assertion: 'Completeness',
      },
      {
        procedure:
          'Inspect loan agreements, bond indentures, and lease contracts to verify terms, pledged assets, and the entity obligation to pay.',
        assertion: 'Rights and obligations',
      },
      {
        procedure:
          'Recompute interest expense, accrued interest, bond amortization, lease liabilities under PFRS 16, and provisions under PAS 37.',
        assertion: 'Accuracy, valuation and allocation',
      },
      {
        procedure:
          'Test debt covenant compliance at the reporting date to verify that loans with breached covenants are current liabilities, unless the lender agreed to a grace period of at least 12 months by that date.',
        assertion: 'Classification',
      },
      {
        procedure:
          'Verify that debt maturity schedules, pledged collateral, lease commitments, and contingent liabilities are clearly disclosed in the notes.',
        assertion: 'Presentation',
      },
    ],
  },
  {
    id: 'payroll',
    title: 'Payroll',
    items: [
      {
        procedure:
          'Vouch a sample of entries in the payroll register back to HR personnel files and supervisor-approved time cards.',
        assertion: 'Occurrence',
      },
      {
        procedure:
          'Perform a surprise observation of wage distribution and check employee IDs to detect ghost employees.',
        assertion: 'Occurrence',
      },
      {
        procedure:
          'Trace a sample of approved time cards forward to the payroll register and payroll expense ledger.',
        assertion: 'Completeness',
      },
      {
        procedure:
          'Recompute gross pay, withholding tax, and employee and employer shares of SSS, PhilHealth, and Pag-IBIG contributions using authorized rates.',
        assertion: 'Accuracy',
      },
      {
        procedure:
          'Inspect payroll periods straddling year-end to verify that salaries and 13th-month pay earned up to the reporting date are accrued in the right period.',
        assertion: 'Cutoff',
      },
      {
        procedure:
          'Trace post-year-end remittance returns for SSS, PhilHealth, Pag-IBIG, and withholding tax to year-end accrued liability accounts.',
        assertion: 'Completeness',
      },
      {
        procedure:
          'Verify that payroll costs are properly split across direct labor, manufacturing overhead, selling, and administrative expense accounts.',
        assertion: 'Classification',
      },
    ],
  },
  {
    id: 'equity',
    title: 'Equity',
    items: [
      {
        procedure:
          'Confirm shares authorized, issued, and outstanding directly with the stock transfer agent or registrar (or inspect the stock and transfer book) and agree to the ledger.',
        assertion: 'Existence',
      },
      {
        procedure:
          'Vouch recorded share issuances, treasury share buybacks, and dividend declarations back to board and shareholder minutes and the articles of incorporation.',
        assertion: 'Occurrence',
      },
      {
        procedure:
          'Trace all equity authorizations in board and shareholder minutes forward to share capital, share premium, treasury share, and retained earnings accounts.',
        assertion: 'Completeness',
      },
      {
        procedure:
          'Verify par value allocation, deduction of direct share issue costs from share premium, and proper accounting for treasury share reissuances under PAS 32.',
        assertion: 'Accuracy, valuation and allocation',
      },
      {
        procedure:
          'Inspect treasury share certificates held by the entity (or confirm with the custodian) and verify that treasury shares are deducted from equity rather than reported as assets.',
        assertion: 'Classification',
      },
      {
        procedure:
          'Recompute dividends declared and verify retained earnings appropriations, share option terms, and earnings per share disclosures in the notes.',
        assertion: 'Presentation',
      },
    ],
  },
];
