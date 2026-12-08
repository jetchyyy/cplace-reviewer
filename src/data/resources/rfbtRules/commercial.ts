import type { LawGroup } from '../types';

export const COMMERCIAL_RULES: LawGroup[] = [
  {
    id: 'corporations-securities',
    topic: 'Corporations & Securities Regulation (RA 11232, RA 8799)',
    rules: [
      {
        rule: 'A corporation has a personality separate from its stockholders, directors and officers.',
        exceptions: [
          'The corporate form is used to defeat public convenience, such as to evade an existing obligation.',
          'The corporate form is used to justify a wrong, protect fraud or defend a crime.',
          'The corporation is a mere alter ego or conduit of a person or another corporation.',
        ],
        basis: 'RA 11232 Sec. 2; Civil Code Art. 44; PNB v. Hydro Resources',
      },
      {
        rule: 'Stockholders have a pre-emptive right to subscribe to all share issues in proportion to their holdings.',
        exceptions: [
          'The articles of incorporation or an amendment denies the right.',
          'The shares are issued to comply with laws requiring stock offerings or minimum public ownership.',
          'The shares are issued in good faith, with two-thirds stockholder approval, for property the corporation needs.',
          'The shares are issued in good faith, with two-thirds stockholder approval, to pay a previously contracted debt.',
        ],
        basis: 'RA 11232 Sec. 38',
      },
      {
        rule: 'Holders of non-voting preferred or redeemable shares cannot vote on corporate matters.',
        exceptions: [
          'Amendment of the articles of incorporation.',
          'Adoption and amendment of bylaws.',
          'Sale, lease, exchange, mortgage, pledge or other disposition of all or substantially all corporate property.',
          'Incurring, creating or increasing bonded indebtedness.',
          'Increase or decrease of authorized capital stock.',
          'Merger or consolidation.',
          'Investment of corporate funds in another corporation or business.',
          'Dissolution of the corporation.',
        ],
        basis: 'RA 11232 Sec. 6',
      },
      {
        rule: 'A stock corporation may not retain surplus profits above 100% of its paid-in capital stock.',
        exceptions: [
          'Definite expansion projects or programs approved by the board justify it.',
          'A loan agreement bars dividends without the creditor’s consent, and consent has not yet been secured.',
          'Special circumstances clearly require it, such as a reserve for probable contingencies.',
        ],
        basis: 'RA 11232 Sec. 42',
      },
      {
        rule: 'Under the trust fund doctrine, a corporation cannot distribute its capital to stockholders.',
        exceptions: [
          'The authorized capital stock is reduced by amending the articles.',
          'Redeemable shares are redeemed, even without unrestricted retained earnings.',
          'The corporation is dissolved and liquidated, after its debts are paid.',
        ],
        basis: 'RA 11232 Secs. 8, 37, 139; Ong Yong v. Tiu',
      },
      {
        rule: 'A corporation may exercise only the powers given by law or its articles; other acts are ultra vires.',
        exceptions: [
          'It may also exercise powers necessary or incidental to its given powers.',
          'An ultra vires act that is not illegal becomes binding once the stockholders ratify it.',
        ],
        basis: 'RA 11232 Sec. 44; Pirovano v. De la Rama Steamship',
      },
      {
        rule: 'Any natural person, trust or estate may form a One Person Corporation (OPC).',
        exceptions: [
          'An OPC cannot be a bank, quasi-bank, pre-need, trust or insurance company.',
          'An OPC cannot be a public or publicly listed company, or a non-chartered GOCC.',
          'Licensed professionals cannot form an OPC to practice their profession, unless a special law allows it.',
        ],
        basis: 'RA 11232 Sec. 116',
      },
      {
        rule: 'A majority of the board seats in the articles is a quorum, and a majority of that quorum can decide.',
        exceptions: [
          'The articles or bylaws require a greater majority.',
          'Electing officers needs the vote of a majority of all board members.',
        ],
        basis: 'RA 11232 Sec. 52',
      },
      {
        rule: 'A contract between a corporation and its director, trustee or officer is voidable at the corporation’s option.',
        exceptions: [
          'All the conditions for a valid self-dealing contract under Sec. 31 are present.',
          'Two-thirds of the stock or members ratify a director’s fair contract after full disclosure of the adverse interest.',
        ],
        basis: 'RA 11232 Sec. 31',
      },
      {
        rule: 'Securities cannot be sold or offered in the Philippines without an SEC-approved registration statement.',
        exceptions: [
          'Exempt securities, such as government securities and bank-issued securities other than the bank’s own shares.',
          'Exempt transactions, such as judicial sales and isolated sales by the owner.',
          'Sales by an issuer to fewer than 20 persons in the Philippines in any 12-month period.',
          'Sales to qualified buyers, such as banks and insurance companies.',
        ],
        basis: 'RA 8799 Secs. 8.1, 9, 10',
      },
      {
        rule: 'An insider may not buy or sell the issuer’s securities while holding material nonpublic information.',
        exceptions: [
          'The insider proves that the information did not come from the insider relationship.',
          'The other party is identified, and the insider proves they disclosed the information to that party.',
          'The other party is identified, and the insider proves they had reason to believe that party also had the information.',
        ],
        basis: 'RA 8799 Sec. 27.1',
      },
      {
        rule: 'Anyone acquiring 35% of a public company’s voting shares, or board control, within 12 months must make a tender offer.',
        exceptions: [
          'Purchase of unissued shares that gives the buyer neither 50% or more ownership nor control of the board.',
          'Purchase from an increase in authorized capital stock.',
          'Foreclosure of a duly constituted pledge or security, where the debtor or creditor acquires the shares.',
          'Privatization by the Philippine government.',
          'Corporate rehabilitation under court supervision.',
          'Open-market purchase at the prevailing market price.',
          'Merger or consolidation.',
        ],
        basis: 'RA 8799 Sec. 19; 2015 SRC Rules, Rule 19',
      },
    ],
    requisites: [
      {
        what: 'Existence of a de facto corporation',
        items: [
          'There is a valid law under which the corporation may be organized.',
          'There is a good faith attempt to incorporate under that law.',
          'Corporate powers are actually used.',
        ],
        note: 'Only the Solicitor General may question its existence, in a quo warranto case.',
        basis: 'RA 11232 Sec. 19',
      },
      {
        what: 'Liability as a corporation by estoppel',
        items: [
          'Persons act as a corporation knowing it has no authority to do so.',
          'A third party deals with the group as if it were a corporation.',
        ],
        note: 'Those persons are liable as general partners, and the group cannot use its lack of personality as a defense.',
        basis: 'RA 11232 Sec. 20',
      },
      {
        what: 'Piercing the corporate veil under the alter ego test',
        items: [
          'Control: complete domination of finances, policy and business practice.',
          'Wrong: the control was used to commit fraud, breach a legal duty or do an unjust act.',
          'Causation: the control and breach caused the injury or unjust loss.',
        ],
        note: 'Owning nearly all the shares or having common directors is not enough by itself.',
        basis: 'PNB v. Hydro Resources',
      },
      {
        what: 'Valid self-dealing contract with a director, trustee or officer',
        items: [
          'The director’s or trustee’s presence was not needed for a quorum.',
          'The director’s or trustee’s vote was not needed for approval.',
          'The contract is fair and reasonable.',
          'If vested with public interest: two-thirds of the board and a majority of independent directors approve material contracts.',
          'If with an officer: the board authorized the contract beforehand.',
        ],
        note: 'The same rule covers contracts with their spouses and relatives within the fourth civil degree.',
        basis: 'RA 11232 Sec. 31',
      },
      {
        what: 'Grounds for the appraisal right',
        items: [
          'An amendment of the articles changes or restricts stockholder or share rights, or creates superior preferences.',
          'An amendment of the articles extends or shortens the corporate term.',
          'All or substantially all corporate property is sold or otherwise disposed of.',
          'The corporation merges or consolidates.',
          'Corporate funds are invested for a purpose other than the primary purpose.',
        ],
        basis: 'RA 11232 Sec. 80',
      },
      {
        what: 'Exercise of a dissenting stockholder’s appraisal right',
        items: [
          'There is a legal ground for the appraisal right.',
          'The stockholder voted against the corporate action.',
          'The stockholder demands payment in writing within 30 days from the vote.',
          'The stockholder submits the stock certificates for notation within 10 days after the demand.',
          'The corporation has unrestricted retained earnings to cover the payment.',
        ],
        note: 'Failing to demand payment within 30 days waives the right.',
        basis: 'RA 11232 Secs. 80, 81, 85',
      },
      {
        what: 'Filing a derivative suit',
        items: [
          'The plaintiff was a stockholder or member when the acts occurred and when the case was filed.',
          'The plaintiff made all reasonable efforts to exhaust internal remedies, and the complaint details them.',
          'No appraisal right is available for the acts complained of.',
          'The suit is not a nuisance or harassment suit.',
          'The suit is brought in the name of the corporation.',
        ],
        note: 'The corporation is the real party in interest.',
        basis: 'A.M. No. 01-2-04-SC Rule 8 Sec. 1; Villamor v. Umale',
      },
      {
        what: 'Valid declaration of dividends',
        items: [
          'The corporation has unrestricted retained earnings.',
          'The board of directors declares the dividend.',
          'For stock dividends, stockholders holding two-thirds of the outstanding capital stock approve at a meeting.',
        ],
        note: 'Cash and property dividends need no stockholder approval.',
        basis: 'RA 11232 Sec. 42',
      },
      {
        what: 'Forming a One Person Corporation',
        items: [
          'The single stockholder is a natural person of legal age, a trust or an estate.',
          'The business is not one that the law bars from being an OPC.',
          'Articles of incorporation are filed with the SEC.',
          'The articles name a nominee and an alternate nominee.',
          'The corporate name shows the letters "OPC".',
        ],
        note: 'The stockholder is solidarily liable for OPC debts if they cannot prove that OPC property is separate from their own.',
        basis: 'RA 11232 Secs. 116, 118, 120, 130',
      },
      {
        what: 'Lawful consideration for shares',
        items: [
          'Actual cash paid to the corporation.',
          'Property actually received, needed or convenient for its use, at a fair valuation.',
          'Labor performed or services actually rendered to the corporation.',
          'Debts the corporation previously incurred.',
          'Amounts transferred from unrestricted retained earnings to stated capital.',
          'Outstanding shares exchanged in a reclassification or conversion.',
          'Shares of stock in another corporation.',
          'Other generally accepted forms of consideration.',
        ],
        note: 'Shares cannot be issued below par or issued price, or for promissory notes or future services.',
        basis: 'RA 11232 Sec. 61',
      },
      {
        what: 'Elements of unlawful insider trading',
        items: [
          'The person is an insider, such as the issuer, a director, an officer or someone tipped by an insider.',
          'The insider has material information about the issuer or security that is not public.',
          'The insider buys or sells the issuer’s security while holding that information.',
        ],
        note: 'Trading on nonpublic tender offer information from the offeror, issuer or insiders is also unlawful.',
        basis: 'RA 8799 Secs. 3.8, 27',
      },
    ],
  },

  {
    id: 'cooperatives-insurance',
    topic: 'Cooperatives & Insurance Code (RA 9520, RA 10607)',
    rules: [
      {
        rule: 'Each cooperative member has only one vote, regardless of shares owned.',
        exceptions: [
          'Members of secondary or tertiary cooperatives have one basic vote plus incentive votes under the bylaws, up to the five-vote limit.',
          'Associate members cannot vote or be voted for.',
        ],
        basis: 'RA 9520 Arts. 26, 36',
      },
      {
        rule: 'No member of a primary cooperative may hold more than 10% of its share capital.',
        exceptions: [
          'The 10% limit does not cover a member that is itself a cooperative.',
        ],
        basis: 'RA 9520 Art. 73',
      },
      {
        rule: 'Only members with the right to vote may become directors of a cooperative.',
        exceptions: [
          'The board may admit a non-member appointed by a financing institution, only to give technical help members lack.',
        ],
        basis: 'RA 9520 Art. 39',
      },
      {
        rule: 'Registered cooperatives are exempt from national and local taxes.',
        exceptions: [
          'If they deal with non-members and have over ₱10,000,000 in reserves and net savings, VAT applies to non-member sales unless exempt.',
          'Those same cooperatives pay income tax on the amount allocated for interest on capital.',
        ],
        basis: 'RA 9520 Arts. 60, 61',
      },
      {
        rule: 'Insurable interest must exist both when the insurance takes effect and when the loss occurs.',
        exceptions: [
          'In life or health insurance, it needs to exist only when the insurance takes effect.',
        ],
        basis: 'RA 10607 Sec. 19',
      },
      {
        rule: 'The insured may change the beneficiary named in a life insurance policy.',
        exceptions: [
          'The insured expressly waived this right in the policy, so the beneficiary is irrevocable.',
        ],
        basis: 'RA 10607 Sec. 11',
      },
      {
        rule: 'Each party to an insurance contract must disclose known material facts, even if not asked.',
        exceptions: [
          'Facts the other party already knows.',
          'Facts the other party ought to know with ordinary care, if there is no reason to think they do not.',
          'Facts the other party waived.',
          'Facts showing a risk excluded by a warranty, if not otherwise material.',
          'Facts about a risk excepted from the policy, if not otherwise material.',
        ],
        basis: 'RA 10607 Secs. 28, 30',
      },
      {
        rule: 'An insurer may rescind the policy for concealment or a false material representation.',
        exceptions: [
          'An action on the contract has already been filed.',
          'A life policy payable on death has been in force for two years during the insured’s lifetime, from issue or last reinstatement.',
        ],
        basis: 'RA 10607 Secs. 27, 45, 48',
      },
      {
        rule: 'An insurance policy is not valid and binding until the premium is paid (cash-and-carry rule).',
        exceptions: [
          'The grace period of a life or industrial life policy applies.',
          'The policy acknowledges receipt of the premium.',
          'A credit extension of up to 90 days is given under agreements with licensed brokers or agents.',
          'The parties agreed on installments, and part was paid before the loss.',
          'The insurer is in estoppel because it regularly gave the insured credit for premiums.',
        ],
        basis: 'RA 10607 Secs. 77, 79; UCPB General Insurance v. Masagana Telamart',
      },
      {
        rule: 'An insured who is over-insured by double insurance may claim from the insurers in any order.',
        exceptions: [
          'The policy provides otherwise.',
          'The rule does not cover life insurance, where each policy may be collected in full.',
        ],
        basis: 'RA 10607 Sec. 96',
      },
    ],
    requisites: [
      {
        what: 'Organizing and registering a primary cooperative',
        items: [
          'There are at least 15 organizers who are natural persons, Filipino citizens and of legal age.',
          'They share a common bond of interest and live or work in the area of operation.',
          'They completed a Pre-Membership Education Seminar.',
          'At least 25% of authorized share capital is subscribed, and at least 25% of the subscription is paid.',
          'Paid-up share capital is at least ₱15,000.',
          'The articles, bylaws, general statement, economic survey and bonds of accountable officers are filed with the CDA.',
        ],
        note: 'Juridical personality begins when the CDA issues the certificate of registration.',
        basis: 'RA 9520 Arts. 10, 11, 14–16',
      },
      {
        what: 'Distribution of cooperative net surplus',
        items: [
          'Reserve fund: at least 10%, or at least 50% in the first five years of operation.',
          'Education and training fund: not more than 10%.',
          'Community development fund: not less than 3%.',
          'Optional fund, such as for land and building: not more than 7%.',
          'The rest goes to members as interest on share capital and patronage refunds.',
        ],
        note: 'Net surplus is not profit; it is treated as excess payments by members.',
        basis: 'RA 9520 Arts. 85, 86',
      },
      {
        what: 'Insurable interest in life and health',
        items: [
          'Oneself, one’s spouse and one’s children.',
          'A person one depends on for education or support, or in whom one has a pecuniary interest.',
          'A person who owes one money, property or services, if death or illness might delay or prevent performance.',
          'A person on whose life one’s vested estate or interest depends.',
        ],
        note: 'Any one of these is enough.',
        basis: 'RA 10607 Sec. 10',
      },
      {
        what: 'Insurable interest in property',
        items: [
          'An existing interest.',
          'An inchoate interest founded on an existing interest.',
          'An expectancy coupled with an existing interest in its source.',
        ],
        note: 'Any one is enough, but a mere expectancy without an actual right or valid contract is not insurable.',
        basis: 'RA 10607 Secs. 14, 16',
      },
      {
        what: 'Elements of concealment in insurance',
        items: [
          'A party knows a fact and ought to disclose it.',
          'The party does not disclose it.',
          'The fact is material to the contract.',
          'The party makes no warranty about the fact.',
          'The other party has no means of finding out the fact.',
        ],
        note: 'Even unintentional concealment lets the injured party rescind.',
        basis: 'RA 10607 Secs. 26–28',
      },
      {
        what: 'Application of the incontestability clause',
        items: [
          'The policy is a life insurance policy.',
          'It is payable on the death of the insured.',
          'It has been in force for two years during the insured’s lifetime, from issue or last reinstatement.',
        ],
        note: 'The insurer can then no longer use fraudulent concealment or misrepresentation to avoid the policy.',
        basis: 'RA 10607 Sec. 48',
      },
      {
        what: 'Existence of double insurance',
        items: [
          'The same person is insured.',
          'Two or more insurers insure separately.',
          'The subject matter is the same.',
          'The interest insured is the same.',
          'The risk or peril insured against is the same.',
        ],
        note: 'Double insurance is lawful, but a policy clause may require notice to or consent of the insurer.',
        basis: 'RA 10607 Sec. 95',
      },
    ],
  },

  {
    id: 'fria',
    topic: 'Financial Rehabilitation & Insolvency (FRIA, RA 10142)',
    rules: [
      {
        rule: 'FRIA covers insolvent sole proprietorships, partnerships, corporations and individual debtors.',
        exceptions: [
          'Banks and quasi-banks.',
          'Insurance companies.',
          'Pre-need companies.',
          'National and local government agencies or units.',
        ],
        basis: 'RA 10142 Secs. 4(k), 5',
      },
      {
        rule: 'In rehabilitation, a Stay or Suspension Order suspends all actions to enforce claims against the debtor.',
        exceptions: [
          'Cases already on appeal in the Supreme Court on the commencement date.',
          'Cases in a specialized court or agency that the court finds can resolve the claim more quickly, fairly and efficiently.',
          'Claims against sureties, solidary co-debtors and issuers of letters of credit.',
          'Claims against third-party mortgagors, unless the mortgaged property is needed for the rehabilitation.',
          'Customers’ actions to recover money or securities entrusted to a securities market participant.',
          'A licensed broker’s or dealer’s sale of securities pledged under a pledge or margin agreement.',
          'Clearing and settlement of financial transactions through authorized clearing agencies.',
          'Criminal actions against the individual debtor, or the debtor’s owner, partners, directors or officers.',
        ],
        basis: 'RA 10142 Secs. 16, 18',
      },
      {
        rule: 'A rehabilitation plan is rejected unless every adversely affected creditor class approves it by over 50% of its claims.',
        exceptions: [
          'The court may still confirm a rejected plan if all the cramdown conditions in Sec. 64 are present.',
        ],
        basis: 'RA 10142 Sec. 64',
      },
      {
        rule: 'Creditors cannot sue to collect while an individual debtor’s petition for suspension of payments is pending.',
        exceptions: [
          'Claims from the last 60 days before filing for labor, maintenance, or last illness and funeral of the debtor’s wife or children.',
          'Claims of secured creditors.',
        ],
        basis: 'RA 10142 Sec. 96',
      },
      {
        rule: 'A standstill agreement in out-of-court restructuring talks binds only the creditors who agreed to it.',
        exceptions: [
          'It binds all creditors if over 50% of total liabilities approve, notice is published weekly for two weeks, and it lasts up to 120 days.',
        ],
        basis: 'RA 10142 Sec. 85; Civil Code Art. 1311',
      },
      {
        rule: 'A Liquidation Order terminates all contracts of the debtor.',
        exceptions: [
          'The liquidator declares otherwise within 90 days from assuming office, and the other party agrees.',
        ],
        basis: 'RA 10142 Sec. 113(c)',
      },
      {
        rule: 'After a Liquidation Order, no separate action to collect an unsecured claim is allowed.',
        exceptions: [
          'A contested case already on appeal may proceed to judgment.',
        ],
        basis: 'RA 10142 Sec. 113(d)',
      },
      {
        rule: 'A Liquidation Order does not affect a secured creditor’s right to enforce the lien.',
        exceptions: [
          'No foreclosure is allowed for 180 days from the Liquidation Order.',
        ],
        basis: 'RA 10142 Secs. 113(e), 114',
      },
    ],
    requisites: [
      {
        what: 'Voluntary court-supervised rehabilitation petition',
        items: [
          'The debtor is insolvent: generally unable to pay debts as they fall due, or with liabilities greater than assets.',
          'For a sole proprietorship, the owner approves.',
          'For a partnership, a majority of the partners approve.',
          'For a corporation, a majority of the board and two-thirds of the outstanding capital stock (or members) approve.',
          'A verified petition shows insolvency and viability of rehabilitation, and includes a rehabilitation plan.',
        ],
        note: 'If the petition is sufficient, the court issues a Commencement Order within five working days from filing.',
        basis: 'RA 10142 Secs. 4(p), 12, 15',
      },
      {
        what: 'Involuntary court-supervised rehabilitation petition',
        items: [
          'The creditors’ claims total at least ₱1,000,000 or 25% of subscribed capital or partners’ contributions, whichever is higher.',
          'Either the claim is undisputed and unpaid for 60 days (or the debtor generally fails to pay), or the foreclosure ground applies.',
          'The debtor has a substantial likelihood of being rehabilitated.',
        ],
        note: 'Foreclosure ground: another creditor’s foreclosure will stop the debtor from paying debts or make it insolvent.',
        basis: 'RA 10142 Secs. 13, 14',
      },
      {
        what: 'Court cramdown of a rejected rehabilitation plan',
        items: [
          'The plan complies with FRIA.',
          'The rehabilitation receiver recommends confirmation.',
          'The shareholders, owners or partners lose at least their controlling interest under the plan.',
          'The plan would likely give objecting creditors a higher net present value than liquidation.',
        ],
        note: 'All four conditions must be present.',
        basis: 'RA 10142 Sec. 64',
      },
      {
        what: 'Pre-negotiated rehabilitation plan',
        items: [
          'The insolvent debtor, alone or with any creditor, files a verified petition.',
          'Creditors holding at least two-thirds of total liabilities approve the plan.',
          'They include secured creditors holding more than 50% of secured claims.',
          'They include unsecured creditors holding more than 50% of unsecured claims.',
        ],
        note: 'The plan is deemed approved if the court does not act within 120 days from filing.',
        basis: 'RA 10142 Secs. 76, 81',
      },
      {
        what: 'Out-of-court restructuring agreement',
        items: [
          'The debtor agrees.',
          'Creditors representing at least 67% of secured obligations approve.',
          'Creditors representing at least 75% of unsecured obligations approve.',
          'Creditors holding at least 85% of total liabilities approve.',
          'Notice is published once a week for at least three consecutive weeks in a newspaper of general circulation.',
        ],
        note: 'It takes effect 15 days after the last publication and binds even creditors who did not agree.',
        basis: 'RA 10142 Secs. 84, 86',
      },
      {
        what: 'Approval of an individual debtor’s suspension of payments agreement',
        items: [
          'The debtor has enough property to cover all debts but foresees being unable to pay them when due.',
          'Creditors holding at least three-fifths of the liabilities attend the meeting.',
          'Two-thirds of the creditors voting agree on the same proposal.',
          'The claims of that majority are at least three-fifths of total liabilities.',
        ],
        note: 'If the quorum or either majority is missing, the proceeding ends and creditors may enforce their claims.',
        basis: 'RA 10142 Secs. 94, 97, 99',
      },
    ],
  },

  {
    id: 'banking-bouncing-checks',
    topic: 'Banking Laws & Bouncing Checks (PDIC, Bank Secrecy, Truth in Lending, BP 22)',
    rules: [
      {
        rule: 'PDIC adds up a depositor’s accounts in one bank and insures them up to ₱1,000,000.',
        exceptions: [
          'Joint accounts are insured separately from individually owned accounts.',
          'Investment products, such as bonds, securities and trust accounts, are not insured.',
          'Fictitious or fraudulent accounts are not insured.',
          'Accounts found to constitute unsafe and unsound banking, after notice, hearing and a published BSP order, are not insured.',
          'Proceeds of unlawful activity under the Anti-Money Laundering Act are not insured.',
        ],
        basis: 'RA 3591 Sec. 5(g), (k), as amended by RA 11840; PDIC Memorandum No. 2025-01',
      },
      {
        rule: 'A depositor who files no PDIC claim within two years from the closed bank’s takeover can no longer collect from PDIC.',
        exceptions: [
          'PDIC waives the deadline.',
          'The depositor may still claim against the closed bank and its assets.',
        ],
        basis: 'RA 3591 Sec. 21(e), as renumbered by RA 10846',
      },
      {
        rule: 'Bank deposits and investments in government bonds are confidential and may not be examined.',
        exceptions: [
          'The depositor gives written permission.',
          'Impeachment cases.',
          'A court orders it in cases of bribery or dereliction of duty of public officials.',
          'The money deposited or invested is the subject matter of the litigation.',
          'The AMLC conducts an authorized bank inquiry under AMLA Sec. 11.',
          'The CIR makes an authorized inquiry under NIRC Sec. 6(F).',
          'Unexplained wealth cases under RA 3019 Sec. 8.',
          'PDIC or the BSP examines deposits after a finding of unsafe or unsound banking practice.',
          'The BSP investigates accounts under the Anti-Financial Account Scamming Act (RA 12010).',
        ],
        basis: 'RA 1405 Sec. 2; RA 9160 Sec. 11; NIRC Sec. 6(F)',
      },
      {
        rule: 'Bank deposits may be garnished to satisfy a money judgment without violating bank secrecy.',
        exceptions: [
          'Foreign currency deposits are exempt from attachment, garnishment and other court or government processes.',
        ],
        basis: 'RA 1405 Sec. 2; RA 6426 Sec. 8; China Banking Corp. v. Ortega',
      },
      {
        rule: 'Foreign currency deposits are absolutely confidential and may not be examined.',
        exceptions: [
          'The depositor gives written permission.',
          'The AMLC conducts an authorized bank inquiry under AMLA Sec. 11.',
          'The CIR makes an authorized inquiry under NIRC Sec. 6(F).',
          'PDIC or the BSP examines deposits after a finding of unsafe or unsound banking practice.',
          'The BSP investigates accounts under the Anti-Financial Account Scamming Act (RA 12010).',
        ],
        basis: 'RA 6426 Sec. 8; RA 9160 Sec. 11; NIRC Sec. 6(F)',
      },
      {
        rule: 'A creditor who fails to give the Truth in Lending Act disclosures is liable for penalties.',
        exceptions: [
          'The penalties do not apply to the Philippine government, its agencies or its political subdivisions.',
        ],
        basis: 'RA 3765 Sec. 6',
      },
      {
        rule: 'A check dishonored for lack of funds within 90 days from its date is prima facie evidence that the drawer knew.',
        exceptions: [
          'The drawer pays or arranges full payment within five banking days after receiving notice of dishonor.',
          'There is no proof that the drawer received a written notice of dishonor.',
        ],
        basis: 'BP 22 Sec. 2',
      },
      {
        rule: 'Knowingly issuing a check without enough funds violates BP 22, even without intent to defraud.',
        exceptions: [
          'The drawer pays in full within five banking days after receiving notice of dishonor.',
          'Payment was stopped for a valid reason, not to hide a lack of funds.',
        ],
        basis: 'BP 22 Secs. 1, 2; Lozano v. Martinez',
      },
    ],
    requisites: [
      {
        what: 'Elements of violation of BP 22 (first mode)',
        items: [
          'A person makes, draws and issues a check to apply on account or for value.',
          'They know at the time of issue that they lack enough funds or credit with the bank to pay it in full.',
          'The bank dishonors the check for lack of funds or credit, or would have if not for a stop-payment order without valid reason.',
        ],
        note: 'A BP 22 case does not bar a separate case for estafa.',
        basis: 'BP 22 Secs. 1, 5',
      },
      {
        what: 'Presumption of knowledge under BP 22',
        items: [
          'The check is presented within 90 days from its date.',
          'The bank dishonors it for lack of funds or credit.',
          'The drawer receives a written notice of dishonor.',
          'The drawer does not pay or arrange full payment within five banking days from the notice.',
        ],
        note: 'Without proof that the drawer received the written notice, the presumption does not arise.',
        basis: 'BP 22 Sec. 2',
      },
      {
        what: 'Splitting of deposits under the PDIC Charter',
        items: [
          'A deposit account has a balance above the maximum deposit insurance coverage.',
          'It is broken down and transferred into two or more accounts.',
          'The new account holders have no beneficial ownership of the transferred deposits.',
          'This happens within 120 days before or during a bank-declared holiday, or before a Monetary Board closure order.',
          'The purpose is to avail of the maximum deposit insurance coverage.',
        ],
        note: 'The penalty is 6 to 12 years in prison, a fine of ₱50,000 to ₱10,000,000, or both.',
        basis: 'RA 3591 Sec. 26, as amended by RA 10846 and RA 11840',
      },
      {
        what: 'Written disclosures before credit is given (Truth in Lending Act)',
        items: [
          'Cash price or delivered price of the property or service.',
          'Amounts credited as down payment or trade-in.',
          'Difference between the price and the down payment or trade-in.',
          'Itemized charges not incident to the extension of credit.',
          'Total amount to be financed.',
          'Finance charge in pesos and centavos.',
          'Finance charge as a simple annual rate on the unpaid balance.',
        ],
        note: 'Failure to disclose does not void the contract, but the creditor faces penalties.',
        basis: 'RA 3765 Secs. 4, 6',
      },
      {
        what: 'Escheat of unclaimed bank balances',
        items: [
          'The depositor is known to be dead, or has made no deposit or withdrawal for 10 years or more.',
          'The bank contacts the depositor at the last known address before filing its report.',
          'The bank files a sworn statement with the Treasurer of the Philippines.',
          'The bank posts a copy in its premises for at least 60 days.',
          'The Solicitor General files a case in the RTC, with summons and notice by publication.',
        ],
        note: 'If no one proves a claim in court, the balances go to the government.',
        basis: 'Act No. 3936 Secs. 1–3, as amended by PD 679',
      },
      {
        what: 'Grounds for a CIR inquiry into bank deposits',
        items: [
          'To determine a decedent’s gross estate.',
          'The taxpayer applied for a tax compromise due to financial incapacity.',
          'A foreign tax authority requests a specific taxpayer’s information under a tax treaty or agreement.',
        ],
        note: 'A compromise application needs the taxpayer’s written waiver of bank secrecy.',
        basis: 'NIRC Sec. 6(F), as amended by RA 10021',
      },
    ],
  },
];
