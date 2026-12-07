import type { LawGroup } from '../types';

export const COMMERCIAL_RULES: LawGroup[] = [
  {
    id: 'corporations-securities',
    topic: 'Corporations & Securities Regulation (RA 11232, RA 8799)',
    rules: [
      {
        rule: 'A corporation has a legal personality separate and distinct from its stockholders, directors, and officers.',
        exceptions: [
          'The corporate veil is pierced when the corporate fiction is used to defeat public convenience, justify wrong, protect fraud, or defend crime.',
          'The veil is pierced when the corporation is used as a mere alter ego, conduit, or business instrumentality of an individual or parent company.',
          'The veil is pierced when used to evade lawful obligations such as taxes or labor awards.',
        ],
        basis: 'RA 11232 Sec. 2; Civil Code Art. 44',
      },
      {
        rule: 'All stockholders of a stock corporation have a pre-emptive right to subscribe to all issues or dispositions of shares of any class in proportion to their holdings.',
        exceptions: [
          'The right is denied by the articles of incorporation or an amendment thereto.',
          'Shares are issued in compliance with laws requiring stock offerings or minimum stock ownership by the public.',
          'Shares are issued in good faith with the approval of stockholders representing two-thirds of the outstanding capital stock in exchange for property needed for corporate purposes.',
          'Shares are issued in good faith with two-thirds stockholder approval in payment of a previously contracted debt.',
        ],
        basis: 'RA 11232 Sec. 38',
      },
      {
        rule: 'Preferred or redeemable shares may be deprived of voting rights in the articles of incorporation.',
        exceptions: [
          'Holders of non-voting shares remain entitled to vote on amendment of articles, adoption or amendment of bylaws, sale of all or substantially all corporate property, incurring or increasing bonded debt, increase or decrease of capital stock, merger or consolidation, investment of funds in another business, and dissolution.',
        ],
        basis: 'RA 11232 Sec. 6',
      },
      {
        rule: 'Stock corporations are prohibited from retaining surplus profits in excess of 100% of their paid-in capital stock.',
        exceptions: [
          'Retention is justified by definite corporate expansion projects or programs approved by the board of directors.',
          'The corporation is prohibited under a loan agreement with financial institutions or creditors from declaring dividends without their consent, and such consent has not yet been secured.',
          'Retention is clearly necessary under special circumstances, such as a special reserve for probable contingencies.',
        ],
        basis: 'RA 11232 Sec. 42',
      },
      {
        rule: 'Under the trust fund doctrine, corporate capital stock is held in trust for creditors and cannot be distributed to stockholders or used to reacquire shares.',
        exceptions: [
          'Dividends may be declared and distributed out of unrestricted retained earnings.',
          'Shares may be reacquired using unrestricted retained earnings for legitimate corporate purposes such as eliminating fractional shares, collecting delinquent subscriptions, or paying dissenting stockholders.',
          'Capital stock may be validly decreased with SEC approval without prejudicing corporate creditors.',
          'Remaining corporate assets may be distributed upon dissolution after all debts and liabilities are paid.',
        ],
        basis: 'RA 11232 Secs. 37, 40, 42, 139',
      },
      {
        rule: 'No corporation shall possess or exercise corporate powers other than those conferred by the Revised Corporation Code or its articles of incorporation (ultra vires rule).',
        exceptions: [
          'A corporation may exercise powers necessary or incidental to the exercise of its conferred powers.',
          'An act that is merely ultra vires and not illegal per se may be ratified by the stockholders when no creditors or public interests are prejudiced.',
        ],
        basis: 'RA 11232 Sec. 44',
      },
      {
        rule: 'A single stockholder may incorporate a One Person Corporation (OPC) and enjoy limited liability.',
        exceptions: [
          'Only a natural person, trust, or estate may form an OPC; corporations and partnerships cannot.',
          'Banks, quasi-banks, pre-need, trust, insurance, public and publicly listed companies, and non-chartered GOCCs cannot incorporate as OPCs.',
          'A natural person licensed to exercise a profession may not organize an OPC for the practice of that profession unless otherwise provided by special laws.',
        ],
        basis: 'RA 11232 Sec. 116',
      },
      {
        rule: 'A majority of the directors or trustees stated in the articles constitutes a quorum, and a majority vote of those present constituting a quorum makes a valid corporate act.',
        exceptions: [
          'The articles of incorporation or bylaws provide for a greater majority.',
          'The election of corporate officers requires the affirmative vote of a majority of all the members of the board.',
        ],
        basis: 'RA 11232 Sec. 52',
      },
      {
        rule: 'A contract of a corporation with one or more of its directors, trustees, officers, or their close relatives is voidable at the option of the corporation.',
        exceptions: [
          'The director’s presence was not needed for quorum, his vote was not needed for approval, the contract is fair and reasonable, officer contracts were board-authorized, and for public-interest corporations material contracts were approved by two-thirds of the entire board with a majority of independent directors.',
          'If quorum or vote conditions are absent, the contract is ratified by stockholders representing at least two-thirds of the outstanding capital stock (or two-thirds of members) after full disclosure.',
        ],
        basis: 'RA 11232 Sec. 31',
      },
      {
        rule: 'Securities shall not be sold or offered for sale or distribution within the Philippines without a registration statement duly filed with and approved by the SEC.',
        exceptions: [
          'Exempt securities under Sec. 9, such as Philippine government securities, bank-issued securities other than shares of stock, and receiver or trustee certificates.',
          'Exempt transactions under Sec. 10, such as judicial sales, isolated transactions, private placements to fewer than 20 persons in any 12-month period, and sales to qualified buyers.',
        ],
        basis: 'RA 8799 Secs. 8.1, 9, 10',
      },
      {
        rule: 'It is unlawful for an insider to sell or buy a security of the issuer while in possession of material information not generally available to the public.',
        exceptions: [
          'The insider proves that the information was not gained from the insider relationship.',
          'If the other party is identified, the insider proves that he disclosed the information to the other party or had reason to believe the other party also possessed it.',
        ],
        basis: 'RA 8799 Sec. 27.1',
      },
      {
        rule: 'Any person or group acting in concert intending to acquire 35% of equity shares of a public company within 12 months, or acquiring shares resulting in over 50% ownership, must make a mandatory tender offer to all remaining shareholders.',
        exceptions: [
          'Purchase of shares from unissued capital stock that does not result in more than 50% ownership.',
          'Purchase of shares from an increase in authorized capital stock.',
          'Purchases in connection with foreclosure proceedings, mergers or consolidations, or court- or SEC-approved corporate rehabilitation.',
          'Open-market purchases at prevailing market prices under conditions allowed by SEC rules.',
        ],
        basis: 'RA 8799 Sec. 19; SRC Rule 19.2',
      },
    ],
    requisites: [
      {
        what: 'Existence of a de facto corporation',
        items: [
          'There is a valid law under which the corporation may be organized.',
          'There is an attempt in good faith to incorporate under that law (colorable compliance).',
          'There is an actual exercise or user of corporate powers.',
        ],
        note: 'A de facto corporation’s existence cannot be questioned collaterally in a private suit and may only be challenged by the Solicitor General in quo warranto.',
        basis: 'RA 11232 Sec. 19',
      },
      {
        what: 'Liability as a corporation by estoppel',
        items: [
          'Persons assume to act as a corporation knowing it to be without authority to do so.',
          'A third party deals with the ostensible corporation as if it had valid corporate personality.',
        ],
        note: 'Active participants are liable as general partners for all debts and damages, and the ostensible corporation cannot raise lack of incorporation as a defense.',
        basis: 'RA 11232 Sec. 20',
      },
      {
        what: 'Piercing the corporate veil under the alter ego test',
        items: [
          'Control consisting of complete domination not only of finances but of policy and business practice so the entity has no separate mind or will.',
          'Such control was used to commit fraud or wrong, perpetrate the violation of a legal duty, or commit a dishonest and unjust act.',
          'The control and breach of duty proximately caused the injury or unjust loss complained of.',
        ],
        note: 'Mere ownership of all or nearly all shares by one stockholder or interlocking directors alone is not enough to pierce the veil.',
        basis: 'RA 11232 Sec. 2; Philippine National Bank v. Hydro Resources Contractors Corp.',
      },
      {
        what: 'Exercise of a dissenting stockholder’s appraisal right',
        items: [
          'The corporate act falls under Sec. 80 grounds: articles amendment restricting rights or changing term, sale of all or substantially all assets, merger or consolidation, or investing funds outside the primary purpose.',
          'The stockholder voted against the proposed corporate action.',
          'The stockholder makes a written demand for payment of fair value within 30 days from the date of the vote.',
          'The stockholder submits stock certificates for notation within 10 days after demanding payment.',
          'The corporation has unrestricted retained earnings to cover the fair value payment.',
        ],
        note: 'Without unrestricted retained earnings, no payment can be made to the dissenting stockholder under the trust fund doctrine.',
        basis: 'RA 11232 Secs. 80–82, 85',
      },
      {
        what: 'Filing a derivative suit',
        items: [
          'The plaintiff was a stockholder or member at the time the questioned acts occurred and at the time the action was filed.',
          'The plaintiff exerted all reasonable efforts, alleged with particularity in the complaint, to exhaust all remedies available under the articles, bylaws, or laws.',
          'No appraisal rights are available for the act or acts complained of.',
          'The suit is not a nuisance or harassment suit.',
          'The action is brought in the name of the corporation as the real party in interest.',
        ],
        note: 'Failure to allege exhaustion of intra-corporate remedies with particularity is a ground for outright dismissal.',
        basis: 'A.M. No. 01-2-04-SC Rule 8 Sec. 1',
      },
      {
        what: 'Valid declaration of dividends',
        items: [
          'The corporation has unrestricted retained earnings.',
          'The board of directors approves the dividend declaration.',
          'For stock dividends, stockholders representing at least two-thirds of the outstanding capital stock approve the declaration at a regular or special meeting.',
        ],
        note: 'Declaring dividends without unrestricted retained earnings violates the trust fund doctrine and exposes directors to liability.',
        basis: 'RA 11232 Sec. 42',
      },
      {
        what: 'Formation and limited liability of a One Person Corporation',
        items: [
          'The single stockholder is an eligible natural person of legal age, trust, or estate not in a prohibited sector.',
          'Articles of incorporation are filed with the SEC designating a nominee and alternate nominee, with "OPC" in the corporate name (no bylaws required).',
          'Corporate officers are appointed within 15 days from issuance of the certificate of incorporation (the single stockholder cannot be corporate secretary, and must post a bond if self-appointed treasurer).',
          'The single stockholder affirmatively proves adequate financing and strict separation of OPC assets from personal assets.',
        ],
        note: 'If the single stockholder cannot prove that OPC property is independent of personal property, the stockholder is jointly and severally liable for OPC debts.',
        basis: 'RA 11232 Secs. 116–124, 130',
      },
      {
        what: 'Valid consideration for issuance of shares',
        items: [
          'Consideration consists of actual cash, property actually received, labor performed or services actually rendered, previously incurred indebtedness, amounts transferred from unrestricted retained earnings, or exchanged or reclassified shares.',
          'The value of the consideration is not less than the par or issued price of the shares.',
          'Non-cash consideration is fairly valued by the stockholders or board subject to SEC approval.',
        ],
        note: 'Promissory notes and future services are prohibited as consideration, and issuing shares below par creates solidary liability for watered stock.',
        basis: 'RA 11232 Secs. 61, 64',
      },
      {
        what: 'Elements of unlawful insider trading',
        items: [
          'The offender is an insider (issuer, director, officer, person with a relationship giving access, government or exchange official, or tippee).',
          'The insider possesses material information about the issuer or security that is not generally available to the public.',
          'The insider buys or sells a security of the issuer while in possession of that information.',
          'None of the Sec. 27.1 defenses (independent source, prior disclosure, or counterparty knowledge) applies.',
        ],
        note: 'Trading by an insider after a substantial step toward a tender offer has begun is also prohibited under Sec. 27.4.',
        basis: 'RA 8799 Secs. 3.8, 27',
      },
      {
        what: 'SEC mandatory AFS and Beneficial Ownership reporting (2025–2026 rules)',
        items: [
          'Stock and non-stock corporations (including OPCs) with total assets or total liabilities exceeding ₱3,000,000 must submit Audited Financial Statements (replacing the old ₱600,000 threshold).',
          'Corporations at or below ₱3,000,000 (unless vested with public interest) submit unaudited financial statements accompanied by a sworn Statement of Management’s Responsibility.',
          'Natural persons owning or controlling at least 20% of voting rights, shares, or capital must be disclosed as beneficial owners through the SEC HARBOR portal, with changes reported within 7 calendar days.',
        ],
        note: 'Noncompliance or late beneficial ownership disclosure exposes corporations and responsible officers to SEC administrative fines.',
        basis: 'SEC MC No. 4, s. 2026; SEC MC No. 15, s. 2025',
      },
    ],
  },

  {
    id: 'cooperatives-insurance',
    topic: 'Cooperatives & Insurance Code (RA 9520, RA 10607)',
    rules: [
      {
        rule: 'Each regular member of a primary cooperative has only one vote regardless of the number of shares owned.',
        exceptions: [
          'In secondary or tertiary cooperatives, each member has one basic vote plus up to five incentive votes as provided in the bylaws.',
          'Associate members have no right to vote or be voted upon.',
        ],
        basis: 'RA 9520 Arts. 26, 36',
      },
      {
        rule: 'No member of a primary cooperative may own or hold more than 10% of the cooperative’s share capital.',
        exceptions: [
          'Another cooperative is not bound by the 10% individual member ceiling.',
        ],
        basis: 'RA 9520 Art. 73',
      },
      {
        rule: 'Members of a cooperative’s board of directors must be voting members and cannot hold any other position directly involved in the day-to-day operation and management of the cooperative.',
        exceptions: [
          'By board resolution, a cooperative may admit as a director or committee member a representative of a financing institution providing financial assistance solely to contribute technical knowledge unavailable among members.',
        ],
        basis: 'RA 9520 Art. 39',
      },
      {
        rule: 'Duly registered cooperatives are exempt from national and local taxes on their transactions with members.',
        exceptions: [
          'Cooperatives transacting with both members and non-members whose accumulated reserves and undivided net savings exceed ₱10,000,000 pay income tax on allocations for interest on capital and VAT and other internal revenue taxes on non-member transactions.',
        ],
        basis: 'RA 9520 Arts. 60, 61',
      },
      {
        rule: 'In property insurance, insurable interest must exist both when the insurance takes effect and when the loss occurs.',
        exceptions: [
          'In life or health insurance, insurable interest need exist only when the insurance takes effect and need not exist thereafter or when the loss occurs.',
        ],
        basis: 'RA 10607 Sec. 19',
      },
      {
        rule: 'The insured has the right to change the beneficiary designated in a life insurance policy at any time.',
        exceptions: [
          'The insured has expressly waived the right to change the beneficiary in the policy (irrevocable beneficiary).',
          'If the insured does not change the beneficiary during his lifetime, the designation is deemed irrevocable upon death.',
        ],
        basis: 'RA 10607 Sec. 11',
      },
      {
        rule: 'Each party to an insurance contract must communicate in good faith all material facts within his knowledge that the other has no means of ascertaining.',
        exceptions: [
          'Facts which the other party already knows need not be communicated unless inquired about.',
          'Facts which, in the exercise of ordinary care, the other party ought to know.',
          'Facts of which the other party waives communication.',
          'Facts proving a risk excluded by a warranty or relating to a waived exception.',
        ],
        basis: 'RA 10607 Secs. 28, 30',
      },
      {
        rule: 'Concealment, whether intentional or unintentional, or material misrepresentation entitles the insurer to rescind the insurance contract before an action on the contract is commenced.',
        exceptions: [
          'Under the incontestability clause, after a life insurance policy payable on death has been in force during the insured’s lifetime for two years from issue or last reinstatement, the insurer cannot void or rescind it for concealment or misrepresentation.',
          'Defenses not barred by incontestability, such as lack of insurable interest, nonpayment of premium, or excluded risks, may still be raised.',
        ],
        basis: 'RA 10607 Secs. 27, 45, 48',
      },
      {
        rule: 'No insurance policy or contract is valid and binding unless and until the premium has been paid (cash-and-carry rule).',
        exceptions: [
          'A life or industrial life policy whenever the grace period provision applies.',
          'A written acknowledgment of receipt of the premium in the policy, which is conclusive evidence of payment to make the policy binding.',
          'A 90-day credit extension granted under broker and agency agreements with duly licensed intermediaries.',
          'An agreed installment payment arrangement where partial payment was made before the loss.',
          'Estoppel where the insurer’s established credit practice led the insured to rely in good faith on coverage.',
        ],
        basis: 'RA 10607 Secs. 77, 78; UCPB General Insurance v. Masagana Telamart',
      },
      {
        rule: 'Double insurance is lawful, and in case of loss the insured may claim payment from the insurers in such order as he may select.',
        exceptions: [
          'The policy contains an "other insurance" clause requiring prior notice or consent from the insurer.',
          'In property insurance, the insured can never recover more than the actual loss suffered under the principle of indemnity, and insurers contribute ratably.',
        ],
        basis: 'RA 10607 Secs. 95, 96',
      },
    ],
    requisites: [
      {
        what: 'Organizing and registering a primary cooperative',
        items: [
          'At least 15 Filipino natural persons of legal age with a common bond of interest organize the cooperative.',
          'At least 25% of authorized share capital is subscribed and at least 25% of total subscription is paid, in no case less than ₱15,000.',
          'Articles of cooperation, bylaws, economic survey, and accountable officers’ bonds are filed with the CDA.',
          'To convert from single-purpose to multi-purpose, the cooperative must have operated for at least two years.',
        ],
        note: 'Juridical personality begins only upon issuance of the Certificate of Registration by the CDA.',
        basis: 'RA 9520 Arts. 10, 14–16',
      },
      {
        what: 'Mandatory allocation of cooperative net surplus',
        items: [
          'Reserve Fund of at least 10% of net surplus (at least 50% during the first five years of operation).',
          'Cooperative Education and Training Fund of not more than 10% of net surplus.',
          'Community Development Fund of not less than 3% of net surplus.',
          'Optional Fund (land, building, and other funds) of not more than 7% of net surplus.',
          'The remaining balance is distributed as limited interest on share capital and patronage refunds.',
        ],
        note: 'Net surplus is excess savings rather than commercial profit and cannot be distributed before deducting mandatory statutory funds.',
        basis: 'RA 9520 Arts. 85, 86',
      },
      {
        what: 'Insurable interest in life and in property',
        items: [
          'In life: self, spouse and children; any person depended on for education or support or in whom one has a pecuniary interest; a debtor or obligor; or a person on whose life a vested estate depends.',
          'In property: an existing interest, an inchoate interest founded on an existing interest, or an expectancy coupled with an existing interest.',
          'Life insurable interest must exist when the policy takes effect; property insurable interest must exist both when the policy takes effect and when the loss occurs.',
        ],
        note: 'Any stipulation for payment of loss without insurable interest is void as a gaming or wagering policy.',
        basis: 'RA 10607 Secs. 10, 13, 14, 19, 25',
      },
      {
        what: 'Elements of concealment in insurance',
        items: [
          'A party knows a fact that he ought to communicate.',
          'The party neglects to communicate that fact to the other party.',
          'The fact is material to the contract, judged by its probable and reasonable influence on the insurer’s estimate of risk.',
          'The party makes no warranty as to the fact and the other party has no means of ascertaining it.',
        ],
        note: 'Even unintentional concealment entitles the injured party to rescind the insurance contract.',
        basis: 'RA 10607 Secs. 26–28, 31',
      },
      {
        what: 'Application of the incontestability clause',
        items: [
          'The contract is a life insurance policy.',
          'The policy is payable on the death of the insured.',
          'The policy has been in force during the lifetime of the insured for a period of two years from its date of issue or last reinstatement.',
        ],
        note: 'If the insured dies within the two-year period, the insurer may still rescind the policy for concealment or misrepresentation.',
        basis: 'RA 10607 Sec. 48',
      },
      {
        what: 'Existence of double insurance',
        items: [
          'The same person is insured.',
          'There are two or more insurers insuring separately.',
          'The same subject matter is covered.',
          'The same interest is insured.',
          'The same risk or peril is insured against.',
        ],
        note: 'Where total coverage exceeds actual property value, over-insurance occurs and recovery is capped at actual loss.',
        basis: 'RA 10607 Secs. 95, 96',
      },
    ],
  },

  {
    id: 'fria',
    topic: 'Financial Rehabilitation & Insolvency (FRIA, RA 10142)',
    rules: [
      {
        rule: 'Any insolvent individual, sole proprietorship, partnership, or corporation may undergo rehabilitation or liquidation proceedings under FRIA.',
        exceptions: [
          'Banks are excluded and governed by the New Central Bank Act and PDIC Charter.',
          'Insurance companies and pre-need companies are excluded and governed by their special regulators.',
          'National and local government agencies or units are excluded from the definition of debtor.',
        ],
        basis: 'RA 10142 Sec. 5',
      },
      {
        rule: 'A Commencement Order with a Stay or Suspension Order suspends all actions or proceedings in court or otherwise for the enforcement of claims against the debtor.',
        exceptions: [
          'Cases already pending appeal in the Supreme Court as of the commencement date.',
          'Cases pending or filed at a specialized court or quasi-judicial agency determined by the rehabilitation court to be capable of resolving the claim more quickly and efficiently.',
          'Enforcement of claims against sureties, solidary co-debtors, issuers of letters of credit, and third-party or accommodation mortgagors, unless the mortgaged property is necessary for rehabilitation.',
          'Actions of customers of a securities market participant or actions of clearing houses regulated by special laws.',
          'Criminal actions against individual debtor officers or directors.',
        ],
        basis: 'RA 10142 Sec. 18',
      },
      {
        rule: 'A court-supervised rehabilitation plan is deemed rejected unless approved by all classes of creditors whose rights are adversely modified (more than 50% of total claims in each class).',
        exceptions: [
          'The rehabilitation court may confirm the plan over creditor objections (cramdown) when the statutory fairness and liquidation-value standards of Sec. 64 are met.',
        ],
        basis: 'RA 10142 Sec. 64',
      },
      {
        rule: 'An individual debtor who possesses sufficient property to cover all debts but foresees inability to pay as they fall due may obtain a suspension of payments binding on creditors.',
        exceptions: [
          'Creditors holding valid mortgages, pledges, or other security interests are not bound unless they waive their security or participate.',
          'Claims for personal labor, maintenance, expense of last illness, and funeral of the debtor’s spouse or children incurred within 60 days before filing are not stayed.',
        ],
        basis: 'RA 10142 Secs. 94, 96, 98',
      },
      {
        rule: 'During informal restructuring talks, creditors remain free to enforce their claims against a distressed debtor.',
        exceptions: [
          'A standstill agreement approved by creditors representing more than 50% of total liabilities and published once a week for two consecutive weeks binds all creditors for a maximum of 120 days.',
        ],
        basis: 'RA 10142 Sec. 85',
      },
      {
        rule: 'A Liquidation Order dissolves a juridical debtor, terminates pending contracts, and prohibits separate collection suits or foreclosures.',
        exceptions: [
          'A pending contract continues if the liquidator affirms it within 90 days and the other party agrees.',
          'Secured creditors retain the right to enforce their liens once the 180-day stay on foreclosure expires or upon leave of court.',
        ],
        basis: 'RA 10142 Secs. 113, 114',
      },
      {
        rule: 'In individual insolvency liquidation, an insolvent individual debtor may be granted a discharge releasing him from remaining unpaid pre-liquidation debts.',
        exceptions: [
          'Debts for taxes and assessments due the government are not discharged.',
          'Debts created by fraud, embezzlement, or defalcation while acting in a fiduciary capacity, or for support, are not discharged.',
          'Debts omitted from the debtor’s schedule owed to creditors who had no notice of the proceedings are not discharged.',
        ],
        basis: 'RA 10142 Sec. 105',
      },
    ],
    requisites: [
      {
        what: 'Voluntary court-supervised rehabilitation petition',
        items: [
          'The business debtor is insolvent, meaning generally unable to pay maturing debts or having liabilities greater than assets.',
          'Filing is approved by the sole proprietor, a majority of partners, or a majority of the board plus stockholders representing at least two-thirds of outstanding capital stock (or two-thirds of members).',
          'A verified petition is filed with the RTC alleging insolvency, viability of rehabilitation, and attaching the proposed rehabilitation plan.',
        ],
        note: 'If sufficient in form and substance, the court issues a Commencement Order with a Stay Order within five working days from filing.',
        basis: 'RA 10142 Secs. 4(p), 12, 16',
      },
      {
        what: 'Involuntary court-supervised rehabilitation petition',
        items: [
          'Filed by any creditor or group of creditors with aggregate claims of at least ₱1,000,000 or at least 25% of subscribed capital stock or partners’ contributions, whichever is higher.',
          'There is no genuine issue of fact or law on the claim and the debtor failed to pay for at least 60 days (or failed generally to meet liabilities), or a creditor initiated foreclosure that will prevent payment or render the debtor insolvent.',
          'There is a substantial likelihood that the debtor may be rehabilitated.',
        ],
        note: 'If rehabilitation is not feasible, creditors must instead petition for involuntary liquidation under Sec. 91 (requiring at least three creditors).',
        basis: 'RA 10142 Secs. 13, 91',
      },
      {
        what: 'Court cramdown of a rejected rehabilitation plan',
        items: [
          'The rehabilitation plan complies with the requirements specified in FRIA.',
          'The rehabilitation receiver recommends the confirmation of the plan.',
          'The shareholders, owners, or partners of the juridical debtor lose at least their controlling interest as a result of the plan.',
          'The plan would likely provide the objecting class of creditors with compensation having a net present value greater than what they would receive in liquidation.',
        ],
        note: 'All four conditions must concur before the court can override creditor rejection.',
        basis: 'RA 10142 Sec. 64',
      },
      {
        what: 'Pre-negotiated rehabilitation plan',
        items: [
          'The insolvent debtor, by itself or jointly with any creditor, files a verified petition with the court.',
          'The plan is already endorsed or approved by creditors holding at least two-thirds of the total liabilities of the debtor.',
          'Approval includes creditors holding more than 50% of the total secured claims.',
          'Approval includes creditors holding more than 50% of the total unsecured claims.',
        ],
        note: 'If no valid objection is sustained, the court approves the pre-negotiated plan within 120 days from filing.',
        basis: 'RA 10142 Secs. 76, 81',
      },
      {
        what: 'Out-of-Court Restructuring Agreement (OCRA)',
        items: [
          'The debtor agrees to the out-of-court restructuring agreement or rehabilitation plan.',
          'Creditors representing at least 67% of secured obligations approve it.',
          'Creditors representing at least 75% of unsecured obligations approve it.',
          'Creditors holding at least 85% of total liabilities (secured and unsecured combined) approve it.',
          'Notice of the agreement is published once a week for three consecutive weeks in a newspaper of general circulation.',
        ],
        note: 'Once effective, a compliant OCRA binds even non-consenting creditors with the same cramdown effect as a court-confirmed plan.',
        basis: 'RA 10142 Secs. 84, 86',
      },
      {
        what: 'Approval of an individual debtor’s suspension of payments agreement',
        items: [
          'The petitioner is an individual debtor with sufficient property to cover all debts who foresees inability to pay as they fall due.',
          'Creditors representing at least three-fifths of the total liabilities stated in the petition attend the creditors’ meeting to form a quorum.',
          'At least two-thirds of the creditors voting unite upon the proposed agreement.',
          'The approving creditors represent at least three-fifths of the debtor’s total liabilities.',
        ],
        note: 'If the required double majority is not reached, the proceeding terminates and creditors may enforce their claims individually.',
        basis: 'RA 10142 Secs. 94, 97',
      },
    ],
  },

  {
    id: 'banking-bouncing-checks',
    topic: 'Banking Laws & Bouncing Checks (PDIC, Bank Secrecy, Truth in Lending, BP 22)',
    rules: [
      {
        rule: 'PDIC insures legitimate bank deposits up to ₱1,000,000 per depositor per bank (effective March 15, 2025), combining all individual accounts in the same right and capacity without netting out the depositor’s loans.',
        exceptions: [
          'Joint accounts are insured separately up to ₱1,000,000 and divided equally among co-depositors unless a different sharing is stipulated.',
          'Investment products such as UITFs, bonds, securities, and trust funds are not deposits and are excluded.',
          'Fictitious or fraudulent accounts, deposits resulting from unsafe and unsound banking practices, and deposits determined to be proceeds of AMLA unlawful activities are excluded.',
        ],
        basis: 'RA 3591 Sec. 5(g), (k) as amended by RA 9576, RA 10846, RA 11840; PDIC RI No. 2025-01',
      },
      {
        rule: 'A depositor must file a claim for insured deposits with the PDIC within two years from actual takeover of the closed bank or lose the right to recover from the PDIC.',
        exceptions: [
          'Even after the two-year PDIC claim period expires, the depositor retains the right to file a claim against the closed bank’s assets during liquidation.',
        ],
        basis: 'RA 3591 Sec. 21(e) as amended by RA 10846',
      },
      {
        rule: 'All peso bank deposits and investments in Philippine government bonds are absolutely confidential and may not be examined or inquired into by any person or official.',
        exceptions: [
          'Upon written permission of the depositor.',
          'In cases of impeachment.',
          'Upon order of a competent court in cases of bribery or dereliction of duty of public officials.',
          'In cases where the money deposited or invested is the subject matter of the litigation.',
          'Under special statutory exceptions including AMLA Sec. 11, CIR inquiries under NIRC Sec. 6(F), unexplained wealth cases under RA 3019, and PDIC or BSP statutory examinations.',
        ],
        basis: 'RA 1405 Sec. 2; NIRC Sec. 6(F); RA 9160 Sec. 11',
      },
      {
        rule: 'Garnishment of a peso bank deposit to satisfy a final money judgment does not violate RA 1405 because it does not require disclosure of the account details.',
        exceptions: [
          'Foreign currency deposits under RA 6426 are strictly exempt from attachment, garnishment, or any other order or process of any court or government agency.',
        ],
        basis: 'RA 1405 Sec. 2; RA 6426 Sec. 8; China Banking Corp. v. Ortega',
      },
      {
        rule: 'Foreign currency deposits in Foreign Currency Deposit Units (FCDUs) are absolutely confidential and cannot be examined or inquired into.',
        exceptions: [
          'Upon written permission of the depositor.',
          'Upon AMLC bank inquiry under AMLA Sec. 11.',
          'Upon CIR inquiry under NIRC Sec. 6(F) for a decedent’s gross estate, tax compromise due to financial incapacity, or foreign tax treaty exchange of information.',
          'Upon PDIC or BSP examination for unsafe and unsound banking practices or fraud.',
        ],
        basis: 'RA 6426 Sec. 8; RA 9160 Sec. 11; NIRC Sec. 6(F)',
      },
      {
        rule: 'A creditor who fails to provide the required written disclosure of finance charges before extending credit under the Truth in Lending Act is liable for civil and criminal penalties.',
        exceptions: [
          'Non-disclosure does not invalidate or impair the enforceability of the underlying loan or credit contract itself.',
        ],
        basis: 'RA 3765 Secs. 4, 6',
      },
      {
        rule: 'Dishonor of a check presented within 90 days from its date for insufficient funds creates prima facie evidence that the drawer knew of the insufficiency under BP 22.',
        exceptions: [
          'The drawer pays the holder or arranges full payment with the drawee bank within five banking days after receiving written notice of dishonor.',
          'The prosecution fails to prove that the drawer actually received a written notice of dishonor.',
        ],
        basis: 'BP 22 Sec. 2',
      },
      {
        rule: 'Issuing a worthless check to apply on account or for value violates BP 22 regardless of intent to defraud, even if issued merely as a guarantee (malum prohibitum).',
        exceptions: [
          'No BP 22 violation occurs if the drawer stopped payment for a valid cause and actually had sufficient funds in the account to cover the check.',
        ],
        basis: 'BP 22 Sec. 1; Lozano v. Martinez',
      },
    ],
    requisites: [
      {
        what: 'Elements of violation of BP 22 (first mode)',
        items: [
          'The accused makes, draws, or issues any check to apply on account or for value.',
          'The accused knows at the time of issue that he does not have sufficient funds in or credit with the drawee bank for full payment upon presentment.',
          'The check is subsequently dishonored by the drawee bank for insufficiency of funds or credit, or would have been dishonored absent an unjustified stop-payment order.',
        ],
        note: 'Criminal prosecution under BP 22 prescribes in four years under Act No. 3326, and does not bar a separate estafa case if deceit is also present.',
        basis: 'BP 22 Secs. 1, 5; Act No. 3326',
      },
      {
        what: 'Prima facie presumption of knowledge under BP 22',
        items: [
          'The check is presented for payment within 90 days from the date appearing on the check.',
          'The drawee bank dishonors the check for insufficient funds or credit.',
          'The drawer actually receives a written notice of dishonor.',
          'The drawer fails to pay the holder or arrange full payment with the drawee bank within five banking days from receipt of the notice.',
        ],
        note: 'Without proof of actual receipt of a written notice of dishonor, the statutory presumption does not arise and the accused is generally acquitted of criminal liability.',
        basis: 'BP 22 Sec. 2',
      },
      {
        what: 'Prohibited splitting of deposits under the PDIC Charter',
        items: [
          'A deposit account holds an outstanding balance exceeding the statutory maximum deposit insurance coverage.',
          'The balance is broken down and transferred into two or more accounts.',
          'The nominal transferees have no beneficial ownership over the transferred funds.',
          'The transfer is made within 120 days immediately preceding or during a bank-declared bank holiday, or immediately preceding a Monetary Board closure order.',
          'The transfer is made for the purpose of availing of the maximum deposit insurance coverage multiple times.',
        ],
        note: 'Split accounts are consolidated back to the true beneficial owner and participants face imprisonment of 6 to 12 years and fines of ₱50,000 to ₱10,000,000.',
        basis: 'RA 3591 Sec. 26(f) as amended by RA 10846, RA 11840',
      },
      {
        what: 'Mandatory prior written disclosures under the Truth in Lending Act',
        items: [
          'The cash price or delivered price of the property or service to be acquired.',
          'The amounts, if any, to be credited as down payment or trade-in.',
          'The difference between the cash price and the down payment or trade-in.',
          'The itemized charges not incident to the extension of credit.',
          'The total amount to be financed.',
          'The finance charge expressed in terms of pesos and centavos.',
          'The percentage that the finance charge bears to the total amount to be financed, expressed as a simple annual rate (effective interest rate).',
        ],
        note: 'Omission triggers a civil penalty of ₱100 or twice the finance charge (capped at ₱2,000) claimable within one year, plus criminal penalties if willful.',
        basis: 'RA 3765 Secs. 4, 6',
      },
      {
        what: 'Escheat of unclaimed bank balances',
        items: [
          'Deposits or credits held by a bank have had no deposit or withdrawal for 10 years or more.',
          'The bank submits a sworn statement of unclaimed balances to the Treasurer of the Philippines and posts notice in its premises.',
          'The Office of the Solicitor General files escheat proceedings in the RTC with notice by publication.',
        ],
        note: 'If no rightful claimant establishes ownership in court, the unclaimed balances escheat to the Republic of the Philippines.',
        basis: 'Act No. 3936 Secs. 1–3 as amended by PD 679',
      },
      {
        what: 'Authorized CIR inquiries into bank deposits',
        items: [
          'Determining the gross estate of a decedent.',
          'Evaluating a taxpayer’s application for tax compromise due to financial incapacity, accompanied by a written waiver of bank secrecy.',
          'Complying with a specific request from a foreign tax authority pursuant to an international tax convention or exchange-of-information agreement.',
        ],
        note: 'Outside these three grounds, the BIR cannot compel a bank to disclose depositor account information.',
        basis: 'NIRC Sec. 6(F) as amended by RA 10021',
      },
    ],
  },

];
