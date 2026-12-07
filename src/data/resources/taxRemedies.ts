import type { Flow, KeyDate } from './types';

export const TAX_REMEDY_FLOWS: Flow[] = [
  {
    id: 'bir-assessment',
    title: 'BIR assessment and protest',
    intro:
      'How the Bureau of Internal Revenue (BIR) audits a return, issues a deficiency assessment, and handles protests up to the Court of Tax Appeals (CTA) and the Supreme Court under the National Internal Revenue Code (NIRC).',
    nodes: [
      {
        kind: 'step',
        title: 'Letter of Authority (LOA) issued',
        detail:
          'Revenue officers need a valid electronic Letter of Authority (eLA) naming them before examining your books; an assessment without one is void. Under the 2026 single-instance audit framework, you generally receive one eLA per taxable year.',
        deadline: '10 calendar days from eLA receipt to submit records',
        basis: 'NIRC Secs. 6(A) and 13; RMO 1-2026 and RMO 22-2026; Medicard Philippines v. CIR',
      },
      {
        kind: 'step',
        title: 'Notice of Discrepancy (NOD) and discussion',
        detail:
          'If the audit finds unpaid tax, the BIR sends a Notice of Discrepancy so you can explain and submit reconciliation documents. If discrepancies remain, the office endorses the case for assessment within 10 days after the discussion.',
        deadline: '30 days from receipt of NOD for discussion and documents',
        basis: 'RR 12-99, as amended by RR 22-2020',
      },
      {
        kind: 'step',
        title: 'Preliminary Assessment Notice (PAN)',
        detail:
          'The BIR sends a PAN stating the facts and law behind the proposed tax. No PAN is required for math errors on the return, unremitted withheld tax, double-claimed tax credits, unpaid excise tax, or exempt goods sold to non-exempt buyers.',
        deadline: '15 days from receipt of PAN to reply',
        basis: 'NIRC Sec. 228; RR 12-99, as amended by RR 18-2013',
      },
      {
        kind: 'step',
        title: 'Formal Letter of Demand and Final Assessment Notice',
        detail:
          'If you do not reply to the PAN or the BIR rejects your reply, it issues a Formal Letter of Demand and Final Assessment Notice (FLD/FAN). It must state the facts and law or it is void.',
        deadline: '30 days from receipt of FLD/FAN to protest',
        basis: 'NIRC Sec. 228; RR 12-99, as amended by RR 18-2013',
      },
      {
        kind: 'decision',
        question: 'Do you file a valid protest within 30 days?',
        branches: [
          {
            label: 'No protest filed',
            nodes: [
              {
                kind: 'end',
                title: 'Assessment becomes final and demandable',
                detail:
                  'Missing the 30-day protest window makes the FLD/FAN final, executory, and demandable. The BIR may proceed to collect.',
              },
            ],
          },
          {
            label: 'Request for reconsideration',
            nodes: [
              {
                kind: 'step',
                title: 'Re-evaluation based on existing records',
                detail:
                  'Ask the BIR to review the assessment using records already on file. No new evidence is submitted, so the 60-day document period does not apply.',
                deadline: '180 days from filing protest for BIR to decide',
                basis: 'NIRC Sec. 228; RR 18-2013',
              },
            ],
          },
          {
            label: 'Request for reinvestigation',
            nodes: [
              {
                kind: 'step',
                title: 'Submit relevant supporting documents',
                detail:
                  'Ask the BIR to re-examine the assessment using new or additional evidence. A granted reinvestigation also suspends the prescriptive period to collect.',
                deadline: '60 days from filing protest to submit documents',
                basis: 'NIRC Secs. 223 and 228; RR 18-2013',
              },
              {
                kind: 'decision',
                question: 'Documents submitted within 60 days?',
                branches: [
                  {
                    label: 'No',
                    nodes: [
                      {
                        kind: 'end',
                        title: 'Assessment becomes final and demandable',
                        detail:
                          'Failing to submit relevant supporting documents within 60 days makes the assessment final, executory, and demandable.',
                      },
                    ],
                  },
                  {
                    label: 'Yes',
                    nodes: [
                      {
                        kind: 'step',
                        title: 'BIR evaluates complete protest',
                        detail:
                          'The BIR counts its 180-day decision period from the date you submitted the supporting documents.',
                        deadline: '180 days from submission of documents',
                        basis: 'NIRC Sec. 228; RR 18-2013',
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
        kind: 'decision',
        question: 'How does the Commissioner of Internal Revenue (CIR) act?',
        branches: [
          {
            label: 'Denied by CIR representative',
            nodes: [
              {
                kind: 'step',
                title: 'Representative issues denial',
                detail:
                  'A regional director or other authorized representative issues a Final Decision on Disputed Assessment (FDDA) denying the protest in whole or in part.',
                deadline: '30 days from receipt of FDDA to act',
                basis: 'RR 18-2013; PAGCOR v. BIR (G.R. No. 208731)',
              },
              {
                kind: 'decision',
                question: 'Choose one remedy within 30 days',
                branches: [
                  {
                    label: 'Appeal to CTA Division',
                    nodes: [
                      {
                        kind: 'step',
                        title: 'Go directly to CTA Division',
                        detail:
                          'Skip administrative appeal to the CIR and file a petition for review straight with the CTA Division.',
                        deadline: '30 days from receipt of FDDA',
                        basis: 'RA 1125 Sec. 11, as amended by RA 9282; RR 18-2013',
                      },
                    ],
                  },
                  {
                    label: 'Elevate to the CIR',
                    nodes: [
                      {
                        kind: 'step',
                        title: 'Request reconsideration by the CIR',
                        detail:
                          'Elevate only by request for reconsideration on existing issues; no reinvestigation is allowed. If the CIR denies it, appeal to the CTA Division within 30 days from receipt.',
                        deadline: '30 days from representative FDDA; 30 days to CTA from CIR FDDA',
                        basis: 'RR 18-2013',
                      },
                    ],
                  },
                  {
                    label: 'Do nothing',
                    nodes: [
                      {
                        kind: 'end',
                        title: 'Assessment becomes final and demandable',
                        detail:
                          'Failing to elevate to the CIR or appeal to the CTA within 30 days makes the FDDA final, executory, and demandable.',
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            label: 'Denied by the CIR',
            nodes: [
              {
                kind: 'step',
                title: 'CIR issues final denial decision',
                detail:
                  'The CIR issues a Final Decision on Disputed Assessment (FDDA). A motion for reconsideration with the CIR does not stop the 30-day appeal clock, and missing it makes the assessment final.',
                deadline: '30 days from receipt of CIR FDDA',
                basis: 'NIRC Sec. 228; RR 18-2013; Fishwealth Canning Corp. v. CIR',
              },
            ],
          },
          {
            label: '180 days pass with no decision',
            nodes: [
              {
                kind: 'decision',
                question: 'Choose one mutually exclusive option',
                branches: [
                  {
                    label: 'Appeal inaction now',
                    nodes: [
                      {
                        kind: 'step',
                        title: 'Treat inaction as denial and go to CTA',
                        detail:
                          'Appeal directly to the CTA Division after the 180-day period expires. You cannot appeal a representative inaction to the CIR.',
                        deadline: '30 days after the 180-day period lapses',
                        basis: 'NIRC Sec. 228; Lascona Land Co. v. CIR; PAGCOR v. BIR',
                      },
                    ],
                  },
                  {
                    label: 'Wait for the decision',
                    nodes: [
                      {
                        kind: 'step',
                        title: 'Await final decision, then appeal',
                        detail:
                          'Wait for the Final Decision on Disputed Assessment (FDDA), then appeal to the CTA Division (or elevate a representative denial to the CIR). Choosing one option bars the other.',
                        deadline: '30 days from receipt of eventual FDDA',
                        basis: 'NIRC Sec. 228; RR 18-2013; Lascona Land Co. v. CIR',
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
        title: 'Petition for review with CTA Division',
        detail:
          'File a petition for review with a CTA Division. The appeal does not stop tax collection unless the CTA suspends it upon a cash deposit or surety bond up to double the tax.',
        deadline: '30 days from FDDA receipt or 180-day lapse',
        basis: 'RA 1125 Sec. 11, as amended by RA 9282; Revised Rules of the CTA Rule 8 Sec. 3(a)',
      },
      {
        kind: 'step',
        title: 'Motion for reconsideration with CTA Division',
        detail:
          'If the CTA Division rules against you, you must first file a motion for reconsideration (MR) or new trial with the same Division before appealing to the CTA En Banc.',
        deadline: '15 days from receipt of CTA Division decision',
        basis: 'Revised Rules of the CTA Rule 8 Sec. 1 and Rule 15 Sec. 1',
      },
      {
        kind: 'step',
        title: 'Petition for review with CTA En Banc',
        detail:
          'If the CTA Division denies your MR, appeal to the full court (CTA En Banc). The court may grant one 15-day extension for meritorious reasons.',
        deadline: '15 days from receipt of resolution denying MR',
        basis: 'RA 1125 Sec. 18, as amended by RA 9282; Revised Rules of the CTA Rule 8 Sec. 3(b)',
      },
      {
        kind: 'step',
        title: 'Appeal to the Supreme Court (Rule 45)',
        detail:
          'File a petition for review on certiorari with the Supreme Court on questions of law. Missing any court appeal deadline makes the judgment final and executory.',
        deadline: '15 days from CTA En Banc decision or MR denial',
        basis: 'RA 1125 Sec. 19; Rules of Court Rule 45 Sec. 2',
      },
      {
        kind: 'end',
        title: 'Assessment cancelled or enforced',
        detail:
          'Once the Supreme Court ruling becomes final and executory, the assessment is either cancelled or collected by the BIR.',
      },
    ],
  },
  {
    id: 'tax-refund-229',
    title: 'Refund of erroneously or illegally collected tax',
    intro:
      'How to recover national internal revenue tax or penalty paid by mistake or collected without authority from the Bureau of Internal Revenue (BIR), under Sections 204(C) and 229 of the National Internal Revenue Code (NIRC) as amended by the Ease of Paying Taxes (EOPT) Act.',
    nodes: [
      {
        kind: 'step',
        title: 'File written administrative claim with BIR',
        detail:
          'Submit a written refund or tax credit claim with complete documents to the Commissioner of Internal Revenue (CIR). Payment under protest is not required, and a return showing overpayment counts as a claim.',
        deadline: '2 years from payment (or final return for income tax)',
        basis: 'NIRC Secs. 204(C) and 229, as amended by RA 11976; RR 5-2024',
      },
      {
        kind: 'step',
        title: 'CIR decides claim within 180 days',
        detail:
          'Under EOPT, the CIR has 180 days from complete document submission to act and must state the facts and law for any denial. You cannot go to the Court of Tax Appeals (CTA) before a denial or the lapse of 180 days.',
        deadline: '180 days from submission of complete documents',
        basis: 'NIRC Secs. 204(C) and 229, as amended by RA 11976; RR 5-2024',
      },
      {
        kind: 'decision',
        question: 'How does the CIR act within 180 days?',
        branches: [
          {
            label: 'Claim granted',
            nodes: [
              {
                kind: 'end',
                title: 'Refund or tax credit certificate issued',
                detail: 'The BIR releases the approved cash refund or tax credit certificate.',
              },
            ],
          },
          {
            label: 'Full or partial denial',
            nodes: [
              {
                kind: 'step',
                title: 'Appeal denial to CTA Division',
                detail:
                  'File a petition for review with a CTA Division, even if the original 2-year period from payment has already passed.',
                deadline: '30 days from receipt of denial',
                basis: 'NIRC Sec. 229, as amended by RA 11976; RR 5-2024',
              },
            ],
          },
          {
            label: '180 days pass with no action',
            nodes: [
              {
                kind: 'decision',
                question: 'What do you do after 180-day inaction?',
                branches: [
                  {
                    label: 'Appeal inaction to CTA',
                    nodes: [
                      {
                        kind: 'step',
                        title: 'File petition for review with CTA Division',
                        detail:
                          'Appeal to the CTA Division within 30 days after the 180-day period expires, even if beyond 2 years from payment. The BIR then stops processing the administrative claim.',
                        deadline: '30 days after the 180-day period lapses',
                        basis: 'NIRC Sec. 229, as amended by RA 11976; RR 5-2024',
                      },
                    ],
                  },
                  {
                    label: 'Wait for CIR decision',
                    nodes: [
                      {
                        kind: 'step',
                        title: 'Await CIR decision, then appeal if denied',
                        detail:
                          'Under Revenue Regulations (RR) No. 5-2024, you may forego immediate judicial appeal and wait for the CIR decision. If later denied, appeal to the CTA Division within 30 days from receipt.',
                        deadline: '30 days from receipt of eventual denial',
                        basis: 'RR 5-2024',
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
        title: 'Further appeals if CTA Division denies',
        detail:
          'File a motion for reconsideration with the CTA Division, then appeal to the CTA En Banc, and then to the Supreme Court under Rule 45.',
        deadline: '15 days at each appeal stage',
        basis: 'RA 1125 Secs. 18 and 19, as amended by RA 9282; Revised Rules of the CTA',
      },
      {
        kind: 'end',
        title: 'Refund ordered or claim barred',
        detail:
          'Missing the 2-year administrative deadline or the 30-day CTA appeal window permanently bars recovery.',
      },
    ],
  },
  {
    id: 'vat-refund-112',
    title: 'Refund of excess input VAT from zero-rated sales',
    intro:
      'How a Value-Added Tax (VAT)-registered taxpayer claims a refund of unutilized input VAT from zero-rated sales with the Bureau of Internal Revenue (BIR), updated for the Ease of Paying Taxes (EOPT) Act and the CREATE MORE Act (Republic Act No. 12066).',
    nodes: [
      {
        kind: 'step',
        title: 'File administrative claim with complete documents',
        detail:
          'File with the BIR within 2 years after the close of the taxable quarter when the zero-rated sales were made. Under CREATE MORE, certified true copies of invoices and required documents are accepted.',
        deadline: '2 years after close of taxable quarter',
        basis: 'NIRC Sec. 112(A) and (C), as amended by RA 12066; RR 10-2025',
      },
      {
        kind: 'step',
        title: 'BIR classifies risk and decides in 90 days',
        detail:
          'Under EOPT, the BIR classifies claims as low-, medium-, or high-risk for verification. The Commissioner of Internal Revenue (CIR) must grant or deny the claim in writing within 90 days.',
        deadline: '90 days from submission of complete documents',
        basis: 'NIRC Sec. 112(C), as amended by RA 11976 and RA 12066; RR 5-2024',
      },
      {
        kind: 'decision',
        question: 'How does the CIR act within 90 days?',
        branches: [
          {
            label: 'Claim granted',
            nodes: [
              {
                kind: 'end',
                title: 'Input VAT refund released',
                detail: 'The BIR pays the approved input VAT refund. No further appeal is needed.',
              },
            ],
          },
          {
            label: 'Full or partial denial',
            nodes: [
              {
                kind: 'step',
                title: 'Request reconsideration from the CIR',
                detail:
                  'Under CREATE MORE (for claims filed from April 1, 2025), file a request for reconsideration on questions of law only using existing records. Missing 15 days makes the denial final.',
                deadline: '15 days from receipt of denial (non-extendible)',
                basis: 'NIRC Sec. 112(C), as amended by RA 12066; RR 8-2025',
              },
              {
                kind: 'decision',
                question: 'How does the CIR act within 15 days?',
                branches: [
                  {
                    label: 'Granted',
                    nodes: [
                      {
                        kind: 'end',
                        title: 'Input VAT refund approved',
                        detail: 'The CIR reverses the denial and grants the refund.',
                      },
                    ],
                  },
                  {
                    label: 'Denied or 15-day inaction',
                    nodes: [
                      {
                        kind: 'step',
                        title: 'Appeal to Court of Tax Appeals (CTA) Division',
                        detail:
                          'File a petition for review with a CTA Division. A second request for reconsideration is not allowed and does not stop the 30-day clock.',
                        deadline: '30 days from denial receipt or 15-day lapse',
                        basis: 'NIRC Sec. 112(C), as amended by RA 12066; RR 8-2025',
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            label: '90 days pass with no action',
            nodes: [
              {
                kind: 'decision',
                question: 'How is 90-day inaction treated now?',
                branches: [
                  {
                    label: 'Appeal inaction now',
                    nodes: [
                      {
                        kind: 'step',
                        title: 'Appeal directly to CTA Division',
                        detail:
                          'EOPT restored judicial appeal on 90-day inaction, which the Tax Reform for Acceleration and Inclusion (TRAIN) Law had removed. Appeal to the Court of Tax Appeals (CTA) Division within 30 days.',
                        deadline: '30 days after the 90-day period lapses',
                        basis: 'NIRC Sec. 112(C), as amended by RA 11976 and RA 12066; RR 5-2024',
                      },
                    ],
                  },
                  {
                    label: 'Wait for CIR decision',
                    nodes: [
                      {
                        kind: 'step',
                        title: 'Await BIR decision, then contest if denied',
                        detail:
                          'Under Revenue Regulations (RR) No. 5-2024, you may forego immediate appeal and wait for the BIR decision. If later denied, follow the 15-day reconsideration and 30-day CTA appeal deadlines.',
                        deadline: '15 days to seek reconsideration after eventual denial',
                        basis: 'RR 5-2024; RR 8-2025',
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
        title: 'Further appeals after CTA Division',
        detail:
          'File a motion for reconsideration with the CTA Division, then appeal to the CTA En Banc, and then to the Supreme Court under Rule 45.',
        deadline: '15 days at each appeal stage',
        basis: 'RA 1125 Secs. 18 and 19, as amended by RA 9282; Revised Rules of the CTA',
      },
      {
        kind: 'end',
        title: 'Refund ordered or claim barred',
        detail:
          'Missing the 2-year claim deadline, the 15-day reconsideration window, or the 30-day CTA appeal window permanently bars recovery.',
      },
    ],
  },
  {
    id: 'gov-remedies',
    title: 'Government remedies and prescription',
    intro:
      'Time limits for the Bureau of Internal Revenue (BIR) and the Commissioner of Internal Revenue (CIR) to assess and collect national internal revenue taxes under the National Internal Revenue Code (NIRC), what pauses those clocks, and how collection is enforced.',
    nodes: [
      {
        kind: 'decision',
        question: 'Which prescriptive period applies to assessment?',
        branches: [
          {
            label: 'Regular return filed',
            nodes: [
              {
                kind: 'step',
                title: 'Assess within 3 years',
                detail:
                  'Counted from the last day prescribed by law for filing, or from actual filing if filed late. Early returns count from the statutory deadline.',
                deadline: '3 years from due date or late filing',
                basis: 'NIRC Sec. 203',
              },
              {
                kind: 'step',
                title: 'Collect within 3 years from assessment',
                detail:
                  'For assessments issued within the regular 3-year period without a waiver or fraud, the BIR has 3 years from mailing of the assessment to collect.',
                deadline: '3 years from mailing of assessment',
                basis: 'NIRC Sec. 203; CIR v. QL Development (G.R. No. 258947)',
              },
            ],
          },
          {
            label: 'Written waiver signed',
            nodes: [
              {
                kind: 'step',
                title: 'Assess within agreed extended date',
                detail:
                  'The Commissioner of Internal Revenue (CIR) and taxpayer may agree in writing to extend assessment to a definite date before the original 3-year period expires.',
                deadline: 'Must be signed before original 3 years expire',
                basis: 'NIRC Sec. 222(b); RMO 14-2016',
              },
              {
                kind: 'step',
                title: 'Collect within 5 years or agreed period',
                detail:
                  'Taxes assessed within the waived period may be collected within 5 years from assessment, or within an extended collection period agreed in writing before those 5 years expire.',
                deadline: '5 years from assessment (extendible in writing)',
                basis: 'NIRC Sec. 222(c) and (d)',
              },
            ],
          },
          {
            label: 'False, fraudulent, or no return',
            nodes: [
              {
                kind: 'step',
                title: 'Assess within 10 years from discovery',
                detail:
                  'Applies to a false return, a fraudulent return with intent to evade tax, or failure to file a return. The BIR may also sue in court without prior assessment within 10 years.',
                deadline: '10 years from discovery of fraud or non-filing',
                basis: 'NIRC Sec. 222(a)',
              },
              {
                kind: 'step',
                title: 'Collect within 5 years from assessment',
                detail:
                  'Once assessed within the 10-year extraordinary period, the BIR may collect by distraint, levy, or court proceeding within 5 years.',
                deadline: '5 years following the assessment',
                basis: 'NIRC Sec. 222(c)',
              },
            ],
          },
        ],
      },
      {
        kind: 'step',
        title: 'Grounds that suspend prescription',
        detail:
          'Both assessment and collection periods pause when: (1) the CIR is barred from acting (plus 60 days after), (2) a reinvestigation request is granted, (3) the taxpayer cannot be found at the return address, (4) a warrant finds no property, or (5) the taxpayer is out of the Philippines.',
        deadline: 'Clock pauses while the ground exists',
        basis: 'NIRC Sec. 223',
      },
      {
        kind: 'step',
        title: 'Statutory tax lien attaches',
        detail:
          'A tax lien covers all property and rights of a delinquent taxpayer from assessment until paid. It binds mortgagees, buyers, and judgment creditors once filed with the Register of Deeds.',
        basis: 'NIRC Sec. 219',
      },
      {
        kind: 'decision',
        question: 'How does the BIR enforce collection?',
        branches: [
          {
            label: 'Distraint (personal property)',
            nodes: [
              {
                kind: 'step',
                title: 'Actual or constructive distraint and sale',
                detail:
                  'Actual distraint seizes personal property or garnishes bank accounts when delinquent; constructive distraint stops disposal even before delinquency if the taxpayer hides assets or plans to leave. Not allowed if tax is ₱100 or less.',
                deadline: 'At least 20 days notice before public auction',
                basis: 'NIRC Secs. 205 to 209',
              },
              {
                kind: 'end',
                title: 'Tax paid from personal property sale',
                detail:
                  'Proceeds pay the tax, penalties, and costs; any excess goes back to the taxpayer.',
              },
            ],
          },
          {
            label: 'Levy (real property)',
            nodes: [
              {
                kind: 'step',
                title: 'Levy and advertise real property sale',
                detail:
                  'The BIR may levy real property before, with, or after distraint. It advertises the public auction once a week for 3 consecutive weeks.',
                deadline: 'Advertise within 20 days after levy',
                basis: 'NIRC Secs. 207(B) and 213',
              },
              {
                kind: 'step',
                title: 'Redemption or forfeiture to Government',
                detail:
                  'The taxpayer may redeem sold property by paying taxes, penalties, and 15% annual interest on the purchase price. If there is no sufficient bid, the property is forfeited to the Government and remains redeemable for 1 year.',
                deadline: '1 year from date of sale or forfeiture',
                basis: 'NIRC Secs. 214 and 215',
              },
              {
                kind: 'end',
                title: 'Property redeemed, sold, or forfeited',
                detail:
                  'If not redeemed within 1 year, title vests permanently in the buyer or the Government.',
              },
            ],
          },
          {
            label: 'Civil and criminal action',
            nodes: [
              {
                kind: 'step',
                title: 'File civil collection or criminal case',
                detail:
                  'Judicial action requires CIR approval. Cases with principal tax of ₱1,000,000 or more go to the Court of Tax Appeals (CTA); below ₱1,000,000 go to regular trial courts with appeal to the CTA.',
                deadline: 'Within 3-year or 5-year collection period (civil)',
                basis: 'NIRC Secs. 205 and 220; RA 1125 Sec. 7, as amended by RA 9282',
              },
              {
                kind: 'step',
                title: 'Prescription for criminal tax offenses',
                detail:
                  'Criminal prosecution for Tax Code violations prescribes in 5 years from commission, or if unknown, from discovery and institution of judicial proceedings.',
                deadline: '5 years from commission or discovery',
                basis: 'NIRC Sec. 281',
              },
              {
                kind: 'end',
                title: 'Court judgment enforced',
                detail:
                  'Civil judgment collects the tax; criminal conviction imposes fines and imprisonment without extinguishing civil tax liability.',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'local-business-tax',
    title: 'Local business tax remedies',
    intro:
      'Taxpayer remedies under the Local Government Code (LGC, Republic Act No. 7160) for deficiency local business tax (LBT) assessments, refunds, and challenges to tax ordinances. Local government units (LGUs) generally have 5 years from due date to assess (10 years for fraud) and 5 years to collect (LGC Sec. 194).',
    nodes: [
      {
        kind: 'decision',
        question: 'What local tax issue are you contesting?',
        branches: [
          {
            label: 'Deficiency assessment (Sec. 195)',
            nodes: [
              {
                kind: 'step',
                title: 'File written protest with local treasurer',
                detail:
                  'Contest the notice of assessment in writing with the local treasurer; prior payment is not required. Missing 60 days makes the assessment final and executory.',
                deadline: '60 days from receipt of assessment',
                basis: 'LGC Sec. 195',
              },
              {
                kind: 'step',
                title: 'Local treasurer decides the protest',
                detail:
                  'The treasurer has 60 days from filing to cancel or uphold the assessment. If denied or unacted upon after 60 days, go to court.',
                deadline: '60 days from filing of protest',
                basis: 'LGC Sec. 195',
              },
              {
                kind: 'step',
                title: 'Appeal to competent trial court',
                detail:
                  'File in the Municipal Trial Court (MTC) if the claim is ₱2,000,000 or less, or the Regional Trial Court (RTC) if over ₱2,000,000. Missing 30 days makes the assessment final.',
                deadline: '30 days from denial receipt or 60-day lapse',
                basis: 'LGC Sec. 195; BP 129, as amended by RA 11576',
              },
              {
                kind: 'step',
                title: 'Appeal to Court of Tax Appeals (CTA)',
                detail:
                  'Appeal an RTC original decision to a CTA Division, or an RTC appellate decision (from MTC) directly to the CTA En Banc. Further appeal goes to the Supreme Court within 15 days under Rule 45.',
                deadline: '30 days from receipt of RTC decision',
                basis: 'RA 1125 Secs. 7(a)(3) and 11, as amended by RA 9282',
              },
              {
                kind: 'end',
                title: 'Local assessment cancelled or enforced',
                detail:
                  'A final judgment either cancels the LBT assessment or allows the LGU to collect it.',
              },
            ],
          },
          {
            label: 'Tax refund or credit (Sec. 196)',
            nodes: [
              {
                kind: 'step',
                title: 'File written claim with local treasurer',
                detail:
                  'File a written claim for refund or tax credit of erroneously or illegally collected local tax with the local treasurer before suing in court.',
                deadline: 'Within 2 years from payment or entitlement',
                basis: 'LGC Sec. 196',
              },
              {
                kind: 'step',
                title: 'File court case within the same 2 years',
                detail:
                  'Both the written claim with the treasurer and the court suit (in the Municipal Trial Court or Regional Trial Court (RTC) based on amount) must be filed within the same 2-year window.',
                deadline: '2 years from payment or entitlement (strict ceiling)',
                basis: 'LGC Sec. 196',
              },
              {
                kind: 'step',
                title: 'Appeal to Court of Tax Appeals (CTA)',
                detail:
                  'Appeal an adverse RTC decision to the CTA within 30 days (Division if RTC original; En Banc if RTC appellate), then to the Supreme Court within 15 days.',
                deadline: '30 days from receipt of RTC decision',
                basis: 'RA 1125 Secs. 7(a)(3) and 11, as amended by RA 9282',
              },
              {
                kind: 'end',
                title: 'Refund granted, credited, or barred',
                detail:
                  'Failing to file both the administrative claim and the court suit within 2 years permanently bars recovery.',
              },
            ],
          },
          {
            label: 'Question a tax ordinance (Sec. 187)',
            nodes: [
              {
                kind: 'step',
                title: 'Appeal to the Secretary of Justice',
                detail:
                  'Raise questions on the constitutionality or legality of a local tax ordinance before the Secretary of Justice. The appeal does not suspend the ordinance or tax collection.',
                deadline: '30 days from effectivity of ordinance',
                basis: 'LGC Sec. 187',
              },
              {
                kind: 'step',
                title: 'Secretary of Justice decides appeal',
                detail:
                  'The Secretary of Justice has 60 days from receipt of the appeal to render a decision.',
                deadline: '60 days from receipt of appeal',
                basis: 'LGC Sec. 187',
              },
              {
                kind: 'step',
                title: 'File action in competent court',
                detail:
                  'If aggrieved by the decision, or if 60 days lapse without action, file an action in the proper Regional Trial Court (RTC).',
                deadline: '30 days from decision receipt or 60-day lapse',
                basis: 'LGC Sec. 187',
              },
              {
                kind: 'end',
                title: 'Ordinance upheld or declared void',
                detail:
                  'The 30-day, 60-day, and 30-day periods are mandatory; missing any step bars the challenge.',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'real-property-tax',
    title: 'Real property tax remedies',
    intro:
      'How a property owner contests a real property tax (RPT) valuation, pays under protest, or claims an RPT refund under the Local Government Code (LGC, Republic Act No. 7160). Appealing an RPT assessment never suspends collection (LGC Sec. 231).',
    nodes: [
      {
        kind: 'decision',
        question: 'What real property tax action are you contesting?',
        branches: [
          {
            label: 'Assessor valuation (Sec. 226)',
            nodes: [
              {
                kind: 'step',
                title: 'Appeal to Local Board of Assessment Appeals',
                detail:
                  'If you disagree with the assessor valuation or classification, file an appeal under oath with the provincial or city Local Board of Assessment Appeals (LBAA).',
                deadline: '60 days from receipt of written notice of assessment',
                basis: 'LGC Secs. 226 and 231',
              },
            ],
          },
          {
            label: 'Payment under protest (Sec. 252)',
            nodes: [
              {
                kind: 'step',
                title: 'Pay tax first and file written protest',
                detail:
                  'Pay the RPT first and have "paid under protest" written on the receipt, or the protest will not be entertained. Then file a written protest with the local treasurer.',
                deadline: '30 days from payment of tax',
                basis: 'LGC Sec. 252(a); Camp John Hay Dev. Corp. v. CBAA',
              },
              {
                kind: 'decision',
                question: 'How does the treasurer act within 60 days?',
                branches: [
                  {
                    label: 'Protest granted',
                    nodes: [
                      {
                        kind: 'end',
                        title: 'Tax refunded or credited',
                        detail:
                          'The disputed portion is refunded or applied as a tax credit against existing or future RPT.',
                      },
                    ],
                  },
                  {
                    label: 'Denied or 60-day inaction',
                    nodes: [
                      {
                        kind: 'step',
                        title: 'Appeal to Local Board of Assessment Appeals',
                        detail:
                          'If the treasurer denies the protest or fails to act within 60 days, elevate the protest to the Local Board of Assessment Appeals (LBAA).',
                        deadline: '60 days from denial receipt or 60-day lapse',
                        basis: 'LGC Secs. 252(a), 252(d), and 226',
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            label: 'Refund of excessive RPT (Sec. 253)',
            nodes: [
              {
                kind: 'step',
                title: 'File written refund claim with treasurer',
                detail:
                  'When an RPT assessment is found illegal or erroneous and reduced, file a written claim for refund or tax credit with the local treasurer.',
                deadline: '2 years from date entitled to reduction or adjustment',
                basis: 'LGC Sec. 253',
              },
              {
                kind: 'decision',
                question: 'How does the treasurer act within 60 days?',
                branches: [
                  {
                    label: 'Claim granted',
                    nodes: [
                      {
                        kind: 'end',
                        title: 'Excess RPT refunded or credited',
                        detail:
                          'The local treasurer refunds or credits the excess real property tax paid.',
                      },
                    ],
                  },
                  {
                    label: 'Denied or 60-day inaction',
                    nodes: [
                      {
                        kind: 'step',
                        title: 'Appeal to Local Board of Assessment Appeals',
                        detail:
                          'If the treasurer denies the refund claim or fails to act within 60 days, appeal to the Local Board of Assessment Appeals (LBAA).',
                        deadline: '60 days from denial receipt or 60-day lapse',
                        basis: 'LGC Secs. 253 and 226',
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
        title: 'LBAA decides the appeal',
        detail:
          'The LBAA hears evidence and must decide the appeal based on substantial evidence.',
        deadline: '120 days from receipt of appeal',
        basis: 'LGC Sec. 229(a)',
      },
      {
        kind: 'step',
        title: 'Appeal to Central Board of Assessment Appeals (CBAA)',
        detail:
          'Either the property owner or the assessor may appeal an adverse LBAA decision to the CBAA.',
        deadline: '30 days from receipt of LBAA decision',
        basis: 'LGC Sec. 229(c)',
      },
      {
        kind: 'step',
        title: 'Appeal directly to Court of Tax Appeals En Banc',
        detail:
          'CBAA decisions go straight to the Court of Tax Appeals (CTA) En Banc by petition for review, skipping the CTA Division.',
        deadline: '30 days from receipt of CBAA decision',
        basis: 'RA 1125 Secs. 7(a)(5) and 11, as amended by RA 9282; Revised Rules of the CTA Rule 8 Sec. 3(c)',
      },
      {
        kind: 'step',
        title: 'Appeal to the Supreme Court (Rule 45)',
        detail:
          'File a petition for review on certiorari with the Supreme Court on questions of law.',
        deadline: '15 days from receipt of CTA En Banc decision',
        basis: 'RA 1125 Sec. 19; Rules of Court Rule 45 Sec. 2',
      },
      {
        kind: 'end',
        title: 'RPT assessment adjusted or final',
        detail:
          'Missing any appeal deadline renders the assessment or ruling final and executory.',
      },
    ],
  },
];

export const TAX_REMEDY_DATES: KeyDate[] = [
  {
    what: 'BIR ordinary period to assess',
    deadline: '3 years',
    countedFrom: 'From the last day prescribed by law to file the return, or actual filing date if filed late.',
    basis: 'NIRC Sec. 203',
  },
  {
    what: 'BIR extraordinary period to assess (fraud or non-filing)',
    deadline: '10 years',
    countedFrom: 'From discovery of the false return, fraudulent return, or failure to file.',
    basis: 'NIRC Sec. 222(a)',
  },
  {
    what: 'BIR period to collect after regular assessment',
    deadline: '3 years',
    countedFrom: 'From mailing or issuance of an assessment made within the ordinary 3-year period.',
    basis: 'NIRC Sec. 203; CIR v. QL Development (G.R. No. 258947)',
  },
  {
    what: 'BIR period to collect after extraordinary or waived assessment',
    deadline: '5 years',
    countedFrom: 'From the date of assessment made under the 10-year period or a valid waiver.',
    basis: 'NIRC Sec. 222(c)',
  },
  {
    what: 'Discussion of Discrepancy after Notice of Discrepancy (NOD)',
    deadline: '30 days',
    countedFrom: 'From receipt of the NOD to hold the discussion and submit reconciliation documents.',
    basis: 'RR 12-99, as amended by RR 22-2020',
  },
  {
    what: 'Reply to Preliminary Assessment Notice (PAN)',
    deadline: '15 days',
    countedFrom: 'From receipt of the PAN.',
    basis: 'NIRC Sec. 228; RR 18-2013',
  },
  {
    what: 'Protest of Final Assessment Notice (FLD/FAN)',
    deadline: '30 days',
    countedFrom: 'From receipt of the Formal Letter of Demand and Final Assessment Notice.',
    basis: 'NIRC Sec. 228; RR 18-2013',
  },
  {
    what: 'Submit supporting documents (reinvestigation only)',
    deadline: '60 days',
    countedFrom: 'From filing the request for reinvestigation; does not apply to reconsideration.',
    basis: 'NIRC Sec. 228; RR 18-2013',
  },
  {
    what: 'BIR decision on disputed assessment protest',
    deadline: '180 days',
    countedFrom: 'From filing (reconsideration) or from submitting complete documents (reinvestigation).',
    basis: 'NIRC Sec. 228; RR 18-2013',
  },
  {
    what: 'Appeal assessment denial or inaction to CTA Division',
    deadline: '30 days',
    countedFrom: 'From receipt of the Final Decision on Disputed Assessment (FDDA) or lapse of 180 days.',
    basis: 'NIRC Sec. 228; RA 1125 Sec. 11, as amended by RA 9282',
  },
  {
    what: 'CTA Division MR, CTA En Banc, and Supreme Court appeals',
    deadline: '15 days',
    countedFrom: 'At each stage: MR with CTA Division, petition to CTA En Banc, then Rule 45 to the Supreme Court.',
    basis: 'RA 1125 Secs. 18 and 19; Revised Rules of the CTA',
  },
  {
    what: 'Erroneously paid tax refund claim (Sec. 229)',
    deadline: '2 years',
    countedFrom: 'From date of tax payment (or filing of final return for income tax) to file with the BIR.',
    basis: 'NIRC Secs. 204(C) and 229, as amended by RA 11976',
  },
  {
    what: 'BIR decision on Sec. 229 refund claim (after EOPT)',
    deadline: '180 days',
    countedFrom: 'From submission of complete documents; then 30 days to appeal denial or inaction to the CTA.',
    basis: 'NIRC Secs. 204(C) and 229, as amended by RA 11976; RR 5-2024',
  },
  {
    what: 'Administrative claim for excess input VAT refund (Sec. 112)',
    deadline: '2 years',
    countedFrom: 'After the close of the taxable quarter when the zero-rated sales were made.',
    basis: 'NIRC Sec. 112(A)',
  },
  {
    what: 'BIR decision on input VAT refund claim',
    deadline: '90 days',
    countedFrom: 'From submission of complete documents; 30 days to appeal 90-day inaction to the CTA.',
    basis: 'NIRC Sec. 112(C), as amended by RA 11976 and RA 12066; RR 5-2024',
  },
  {
    what: 'Reconsideration of denied input VAT refund (CREATE MORE)',
    deadline: '15 days',
    countedFrom: 'From receipt of denial (non-extendible); BIR decides in 15 days, then 30 days to CTA.',
    basis: 'NIRC Sec. 112(C), as amended by RA 12066; RR 8-2025',
  },
  {
    what: 'Redemption of real property levied or forfeited by BIR',
    deadline: '1 year',
    countedFrom: 'From the date of public auction sale or the date of forfeiture to the Government.',
    basis: 'NIRC Secs. 214 and 215',
  },
  {
    what: 'Criminal action for Tax Code violations',
    deadline: '5 years',
    countedFrom: 'From commission of the offense, or from discovery and judicial filing if unknown.',
    basis: 'NIRC Sec. 281',
  },
  {
    what: 'Local business tax protest and treasurer decision',
    deadline: '60 days',
    countedFrom: '60 days from assessment receipt to protest; 60 days for treasurer to decide; 30 days to court.',
    basis: 'LGC Sec. 195',
  },
  {
    what: 'Local business tax refund (treasurer claim and court case)',
    deadline: '2 years',
    countedFrom: 'From payment or date entitled to refund; both written claim and court suit must fall within 2 years.',
    basis: 'LGC Sec. 196',
  },
  {
    what: 'Questioning a local tax ordinance (Sec. 187)',
    deadline: '30/60/30 days',
    countedFrom: '30 days from effectivity to Secretary of Justice; 60 days to decide; 30 days to court.',
    basis: 'LGC Sec. 187',
  },
  {
    what: 'Real property tax protest after payment under protest',
    deadline: '30 days',
    countedFrom: 'From payment (receipt marked paid under protest) to protest with treasurer; 60 days to decide, then 60 days to LBAA, 30 days to CBAA, and 30 days to CTA En Banc.',
    basis: 'LGC Secs. 226, 229, and 252; RA 9282 Sec. 7(a)(5)',
  },
];
