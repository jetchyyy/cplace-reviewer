import type { LawGroup } from '../types';

export const REGULATORY_RULES: LawGroup[] = [
  {
    id: 'amla',
    topic: 'Anti-Money Laundering Act (RA 9160 as amended)',
    rules: [
      {
        rule: 'A covered transaction is one in cash or its equivalent exceeding ₱500,000 within one banking day.',
        exceptions: [
          'Dealers in precious metals or stones: a transaction over ₱1,000,000.',
          'Casinos: a single casino cash transaction over ₱5,000,000 or its foreign currency equivalent.',
          'Real estate developers and brokers: a single cash transaction over ₱7,500,000 or its foreign currency equivalent.',
        ],
        basis: 'RA 9160 Sec. 3(a), 3(b) as amended by RA 10365 and RA 11521',
      },
      {
        rule: 'Lawyers and accountants are covered persons when they manage client money or accounts, or form or run companies for clients.',
        exceptions: [
          'They are excluded when acting as independent legal professionals in relation to client information or confidences.',
        ],
        basis: 'RA 9160 Sec. 3(a) as amended by RA 10365',
      },
      {
        rule: 'Anonymous accounts, accounts under fictitious names and similar accounts are prohibited.',
        exceptions: [
          'Non-checking numbered accounts, in pesos or foreign currency, are allowed if the client’s true identity is established.',
        ],
        basis: 'RA 9160 Sec. 9(a)',
      },
      {
        rule: 'Covered persons must report covered transactions to the AMLC within five working days from occurrence.',
        exceptions: [
          'Suspicious transactions must be reported by the next working day after the suspicion is established.',
          'Lawyers and accountants acting as independent legal professionals need not report information protected by professional secrecy.',
        ],
        basis: 'RA 9160 Sec. 9(c) as amended by RA 10365; AMLC Regulatory Issuance No. 2, s. 2024',
      },
      {
        rule: 'Only the Court of Appeals may freeze property related to an unlawful activity, on the AMLC’s verified ex parte petition.',
        exceptions: [
          'The AMLC itself may freeze, ex parte and without delay, property related to terrorism or its financing.',
          'The AMLC itself may freeze assets under UN sanctions on weapons of mass destruction proliferation financing.',
        ],
        basis: 'RA 9160 Sec. 10 as amended by RA 11521; RA 10168 Sec. 11',
      },
      {
        rule: 'The AMLC may examine a particular bank deposit only with an ex parte court order based on probable cause.',
        exceptions: [
          'No court order is needed for kidnapping for ransom.',
          'No court order is needed for the drug offenses listed in the AMLA.',
          'No court order is needed for hijacking, destructive arson or murder.',
          'No court order is needed for terrorism or conspiracy to commit terrorism.',
          'No court order is needed for foreign offenses similar to kidnapping for ransom, those drug offenses, hijacking, destructive arson or murder.',
        ],
        basis: 'RA 9160 Sec. 11 as amended by RA 10167',
      },
      {
        rule: 'Anyone who launders money may be charged, and the related assets frozen or forfeited.',
        exceptions: [
          'No case may be filed against a candidate for elective office, and no assets frozen or forfeited to their prejudice, during an election period.',
        ],
        basis: 'RA 9160 Secs. 4, 10, 16',
      },
    ],
    requisites: [
      {
        what: 'Circumstances that make a transaction suspicious (any one is enough)',
        items: [
          'It has no underlying legal or trade obligation, purpose or economic justification.',
          'The client is not properly identified.',
          'The amount does not match the client’s business or financial capacity.',
          'It appears structured to avoid the reporting requirements.',
          'It deviates from the client’s profile or past transactions.',
          'It is related to an unlawful activity that is about to be, is being or has been committed.',
          'It is similar or analogous to any of these.',
        ],
        note: 'The amount does not matter, and a transaction that is both covered and suspicious is reported as suspicious.',
        basis: 'RA 9160 Sec. 3(b-1) as amended by RA 11521',
      },
      {
        what: 'Acts of money laundering, knowing the property is the proceeds of an unlawful activity',
        items: [
          'Transacting the property.',
          'Converting, transferring, disposing of, moving, acquiring, possessing or using it.',
          'Concealing or disguising its nature, source, location, disposition, movement or ownership.',
          'Attempting or conspiring to commit any of these acts.',
          'Aiding, abetting, assisting in or counseling any of these acts.',
          'Doing, or failing to do, an act that facilitates money laundering.',
        ],
        note: 'A covered person who knowingly fails to file a required report also commits money laundering.',
        basis: 'RA 9160 Sec. 4 as amended by RA 10365',
      },
      {
        what: 'Freeze order from the Court of Appeals',
        items: [
          'The AMLC files a verified ex parte petition.',
          'The court finds probable cause that the property is related to an unlawful activity.',
          'The order covers only the amount or value found to be proceeds of the predicate offense.',
        ],
        note: 'It takes effect at once for 20 days and may be extended, but the total period cannot exceed six months.',
        basis: 'RA 9160 Sec. 10 as amended by RA 11521',
      },
      {
        what: 'Tax evasion as an unlawful activity under the AMLA',
        items: [
          'There is a violation of Section 254 of the Tax Code (attempt to evade or defeat tax).',
          'The deficiency basic tax in the final assessment exceeds ₱25,000,000 per taxable year, for each tax type.',
          'The competent authority finds probable cause.',
          'There is a finding of fraud, willful misrepresentation or malicious intent by the taxpayer.',
        ],
        note: 'The AMLC cannot seek forfeiture of amounts the BIR has already recovered or collected in a separate proceeding.',
        basis: 'RA 9160 Sec. 3(i) as amended by RA 11521',
      },
      {
        what: 'Preventive duties of covered persons',
        items: [
          'Identify customers and record their true identity.',
          'Keep transaction records for five years, and closed-account records for five years from closure.',
          'Report covered and suspicious transactions to the AMLC.',
        ],
        note: 'Telling anyone that a report was made or is about to be made is a crime (tipping off).',
        basis: 'RA 9160 Sec. 9 as amended by RA 10365',
      },
    ],
  },

  {
    id: 'ip-data-privacy-ecommerce',
    topic: 'Intellectual Property, Data Privacy & E-Commerce (RA 8293, RA 10173, RA 8792, RA 11967)',
    rules: [
      {
        rule: 'A technical solution to a problem is patentable if it is new, involves an inventive step and is industrially applicable.',
        exceptions: [
          'Discoveries, scientific theories and mathematical methods.',
          'New forms of a known drug substance that do not enhance its known efficacy, or mere new uses of it.',
          'Schemes, rules and methods of doing mental acts, playing games or doing business, and computer programs.',
          'Methods of surgery, therapy or diagnosis on the human or animal body.',
          'Plant varieties, animal breeds and essentially biological processes, but not microorganisms.',
          'Aesthetic creations.',
          'Anything contrary to public order or morality.',
        ],
        basis: 'RA 8293 Secs. 21, 22 as amended by RA 9502',
      },
      {
        rule: 'An invention made public anywhere in the world before its filing or priority date is no longer new.',
        exceptions: [
          'The inventor disclosed it within the 12 months before that date.',
          'A third party who got the information from the inventor disclosed it within those 12 months.',
          'A patent office disclosed it within those 12 months from an application it should not have disclosed or one filed without the inventor’s consent.',
        ],
        basis: 'RA 8293 Secs. 24, 25',
      },
      {
        rule: 'A mark that only describes the goods, is a shape dictated by them, or is a color alone cannot be registered.',
        exceptions: [
          'The mark has become distinctive of the goods through use in commerce in the Philippines (secondary meaning).',
          'A color may be registered if it is defined by a given form.',
        ],
        basis: 'RA 8293 Secs. 123.1(j) to (l), 123.2',
      },
      {
        rule: 'Original literary and artistic works are protected by copyright from the moment of creation, without registration.',
        exceptions: [
          'Ideas, procedures, systems, methods, concepts, principles, discoveries and mere data.',
          'News of the day and other facts that are mere items of press information.',
          'Official texts of a legislative, administrative or legal nature, and their official translations.',
          'Works of the Philippine Government, although using them for profit needs the agency’s prior approval.',
        ],
        basis: 'RA 8293 Secs. 172, 175, 176',
      },
      {
        rule: 'Copyright in an original work belongs to its author.',
        exceptions: [
          'The employer owns it if the work is part of the employee’s regular duties, unless they agree otherwise.',
          'The client owns the copyright in a commissioned work only if a written stipulation says so.',
        ],
        basis: 'RA 8293 Sec. 178',
      },
      {
        rule: 'Using a copyrighted work without the owner’s consent, in a way reserved to the owner, is infringement.',
        exceptions: [
          'Performing a lawfully published work privately and for free, or strictly for a charitable or religious institution.',
          'Quoting a published work within fair use, with the source and author named.',
          'Using a work in court proceedings or in legal advice by a lawyer.',
          'Fair use for criticism, comment, news reporting, teaching, scholarship, research and similar purposes.',
        ],
        basis: 'RA 8293 Secs. 177, 184, 185',
      },
      {
        rule: 'The Data Privacy Act applies to the processing of all types of personal information, by government or private persons.',
        exceptions: [
          'Information about a government officer or employee that relates to their position or functions.',
          'Information about a government contractor that relates to the services performed.',
          'Information on a discretionary financial benefit given by the government, such as a license or permit.',
          'Personal information processed for journalistic, artistic, literary or research purposes.',
          'Information needed for the functions of public authority, such as law enforcement.',
          'Information banks and financial institutions need to comply with the AMLA and other laws.',
          'Information lawfully collected from residents of foreign countries and processed in the Philippines.',
        ],
        basis: 'RA 10173 Sec. 4',
      },
      {
        rule: 'Processing sensitive personal information or privileged information is prohibited.',
        exceptions: [
          'The data subject gave specific prior consent, or all parties did for privileged information.',
          'Existing laws allow it without consent and guarantee protection of the information.',
          'It is needed to protect life and health, and the data subject cannot give consent.',
          'A noncommercial organization processes its own members’ information, with their consent and no transfer to third parties.',
          'It is needed for medical treatment by a practitioner or institution that protects the information adequately.',
          'It is needed for court proceedings or legal claims, or is provided to government.',
        ],
        basis: 'RA 10173 Sec. 13',
      },
      {
        rule: 'A service provider that merely provides access to electronic material is not liable for unlawful content in it.',
        exceptions: [
          'It knows that the material is unlawful or infringing, or is aware of facts that make this apparent.',
          'It knowingly receives a financial benefit directly from the unlawful activity.',
          'It commits the unlawful act itself, or induces another to commit it.',
          'It has an obligation under a contract, a license or a written law.',
        ],
        basis: 'RA 8792 Sec. 30',
      },
      {
        rule: 'The Internet Transactions Act covers business-to-business and business-to-consumer online transactions linked to the Philippine market.',
        exceptions: [
          'Consumer-to-consumer transactions.',
          'Online media content.',
        ],
        basis: 'RA 11967 Sec. 3',
      },
      {
        rule: 'An online buyer cannot cancel a confirmed order already paid for, or perishable goods already with the courier or in transit.',
        exceptions: [
          'The buyer paid electronically and authorized the crediting of the amount despite cancellation.',
          'The buyer first reimburses the third-party delivery service.',
          'The transaction allows cancellation for a fee.',
          'The parties agree otherwise.',
        ],
        basis: 'RA 11967 Sec. 19',
      },
      {
        rule: 'The online merchant or e-retailer, not the platform, is primarily liable to the online consumer.',
        exceptions: [
          'The platform is liable as the merchant if both are the same entity.',
          'The platform is solidarily liable if, after notice, it fails to quickly remove illegal, unsafe or dangerous goods or services.',
        ],
        basis: 'RA 11967 Secs. 25, 27',
      },
    ],
    requisites: [
      {
        what: 'Patentability of an invention',
        items: [
          'Novelty: it is not part of the prior art.',
          'Inventive step: it is not obvious to a person skilled in the art.',
          'Industrial applicability: it can be produced and used in any industry.',
        ],
        note: 'A patent lasts 20 years from filing; a utility model needs no inventive step and lasts seven years from filing.',
        basis: 'RA 8293 Secs. 21, 54, 109',
      },
      {
        what: 'Trademark infringement',
        items: [
          'The mark is registered.',
          'Another person reproduces, counterfeits, copies or colorably imitates it.',
          'The imitation is used in connection with the sale, offering or advertising of goods or services.',
          'The use is likely to cause confusion or mistake, or to deceive.',
          'The owner did not consent.',
        ],
        note: 'Intent to defraud is not required.',
        basis: 'RA 8293 Sec. 155',
      },
      {
        what: 'Unfair competition',
        items: [
          'The goods or business are confusingly similar in general appearance to another’s.',
          'There is intent to deceive the public and defraud a competitor.',
        ],
        note: 'The mark need not be registered.',
        basis: 'RA 8293 Sec. 168',
      },
      {
        what: 'Four fair-use factors in copyright',
        items: [
          'Purpose and character of the use, including whether it is commercial or nonprofit educational.',
          'Nature of the copyrighted work.',
          'Amount and substantiality of the portion used compared with the whole work.',
          'Effect of the use on the potential market for or value of the work.',
        ],
        note: 'The fact that a work is unpublished does not by itself bar fair use.',
        basis: 'RA 8293 Sec. 185',
      },
      {
        what: 'Lawful bases for processing personal information (any one is enough)',
        items: [
          'The data subject consented.',
          'It is needed for a contract with the data subject, or for steps they requested before the contract.',
          'It is needed to comply with the controller’s legal obligation.',
          'It is needed to protect the data subject’s vital interests, including life and health.',
          'It is needed for a national emergency, public order and safety, or functions of public authority.',
          'It is needed for legitimate interests that the data subject’s fundamental rights do not override.',
        ],
        note: 'Sensitive personal information has its own, stricter list in Sec. 13.',
        basis: 'RA 10173 Sec. 12',
      },
      {
        what: 'When a data breach must be reported',
        items: [
          'The data is sensitive personal information, or could be used for identity fraud.',
          'An unauthorized person is reasonably believed to have acquired it.',
          'This is likely to cause a real risk of serious harm to a data subject.',
        ],
        note: 'The controller notifies the National Privacy Commission and the affected persons within 72 hours of knowledge or reasonable belief.',
        basis: 'RA 10173 Sec. 20(f); NPC Circular No. 16-03',
      },
      {
        what: 'Electronic signature equal to a written one (under a procedure the parties cannot alter)',
        items: [
          'A method identifies the party to be bound and shows their access to the document for consent or approval.',
          'The method is reliable and appropriate for the document’s purpose.',
          'The party to be bound had to sign electronically to proceed with the transaction.',
          'The other party is authorized and able to verify the signature and decide to proceed.',
        ],
        basis: 'RA 8792 Sec. 8',
      },
      {
        what: 'Grounds for an online platform’s subsidiary liability (any one is enough)',
        items: [
          'It failed to use ordinary diligence in its legal duties, causing loss or damage to the consumer.',
          'After notice, it failed to quickly remove goods or services that infringe intellectual property or are under a takedown order.',
          'The merchant has no legal presence in the Philippines, and the platform failed to give its contact details despite notice.',
        ],
        note: 'Liability is limited to the consumer’s damages directly resulting from the transaction.',
        basis: 'RA 11967 Sec. 26',
      },
    ],
  },

  {
    id: 'consumer-competition',
    topic: 'Consumer Protection & Philippine Competition Act (RA 7394, RA 10667)',
    rules: [
      {
        rule: 'Manufacturers, producers and importers are liable for damage caused by defective products, even without fault.',
        exceptions: [
          'They prove that they did not place the product on the market.',
          'They prove that the product has no defect.',
          'They prove that the consumer or a third party is solely at fault.',
        ],
        basis: 'RA 7394 Art. 97',
      },
      {
        rule: 'A seller must honor valid returns and exchanges despite a “No Return, No Exchange” sign.',
        exceptions: [
          'The product has no defect and the buyer only changed their mind.',
          'The buyer caused the damage through misuse.',
        ],
        basis: 'RA 7394 Arts. 68, 100; DTI DAO No. 2, s. 1993',
      },
      {
        rule: 'If a product imperfection is not corrected within 30 days, the consumer may choose replacement, refund or a price reduction.',
        exceptions: [
          'The parties may agree on a different period, from 7 to 180 days.',
          'The consumer may choose at once if replacing the imperfect parts may jeopardize the product’s quality.',
        ],
        basis: 'RA 7394 Art. 100',
      },
      {
        rule: 'An implied warranty of merchantability that accompanies an express warranty lasts as long as the express warranty.',
        exceptions: [
          'Any other implied warranty on new consumer products lasts from 60 days to one year after the sale.',
        ],
        basis: 'RA 7394 Art. 68(e)',
      },
      {
        rule: 'Agreements that substantially prevent, restrict or lessen competition are prohibited.',
        exceptions: [
          'An agreement outside Sec. 14(a) and (b) may be allowed if it improves production, distribution or progress and consumers share the benefits.',
          'Entities under common control that cannot act independently are not treated as competitors under Sec. 14.',
        ],
        basis: 'RA 10667 Sec. 14',
      },
      {
        rule: 'A dominant firm may not set unreasonably discriminatory prices or terms that may substantially lessen competition.',
        exceptions: [
          'Socialized pricing for the less fortunate.',
          'Price differences that reasonably reflect differences in the cost of manufacture, sale or delivery.',
          'Prices or terms offered in response to a competitor’s.',
          'Price changes in response to market conditions, marketability or volume.',
        ],
        basis: 'RA 10667 Sec. 15(d)',
      },
      {
        rule: 'An entity with at least 50% of the relevant market is presumed dominant.',
        exceptions: [
          'It rebuts the presumption with contrary evidence.',
          'The PCC has set a different market share threshold for that sector.',
        ],
        basis: 'RA 10667 Sec. 27',
      },
      {
        rule: 'Mergers and acquisitions that substantially prevent, restrict or lessen competition are prohibited.',
        exceptions: [
          'The parties prove efficiency gains greater than the limits on competition.',
          'A party faces actual or imminent financial failure, and the deal is the least anti-competitive use of its assets.',
        ],
        basis: 'RA 10667 Secs. 20, 21',
      },
      {
        rule: 'Parties to a notifiable merger or acquisition cannot complete it without PCC clearance.',
        exceptions: [
          'It is deemed approved if the PCC does not decide within 30 days, or within the extended review of up to 90 days in total.',
        ],
        basis: 'RA 10667 Sec. 17',
      },
    ],
    requisites: [
      {
        what: 'Using Lemon Law rights (RA 10642)',
        items: [
          'The vehicle is brand new and was bought in the Philippines.',
          'The defect is reported within 12 months from delivery or 20,000 kilometers, whichever comes first.',
          'At least four separate repair attempts for the same complaint have failed.',
          'The consumer gives written notice of the unresolved complaint and intent to use Lemon Law rights within that period.',
          'The consumer brings the vehicle in for one final repair attempt.',
        ],
        note: 'If the defect remains, the consumer may file a complaint with the DTI for replacement or refund, less a reasonable allowance for use.',
        basis: 'RA 10642 Secs. 4 to 8',
      },
      {
        what: 'Contents of an express warranty on consumer products',
        items: [
          'Terms in clear and understandable language, with the warrantor identified.',
          'The party to whom the warranty is extended.',
          'The products or parts covered.',
          'What the warrantor will do in case of a defect, and at whose expense.',
          'What the consumer must do to use the warranty.',
          'The period within which the warrantor will perform after notice.',
        ],
        basis: 'RA 7394 Art. 68(a)',
      },
      {
        what: 'Pyramid sales scheme (chain distribution plan)',
        items: [
          'A person must make an investment to join the sales device.',
          'In return, they get the right to recruit others for profit.',
          'The recruits get the same right by making similar investments.',
          'Profits come mainly from recruitment, not from the sale of products, services or credit.',
        ],
        note: 'Limiting the number of participants does not make the scheme legal.',
        basis: 'RA 7394 Arts. 4(k), 53',
      },
      {
        what: 'Compulsory merger notification to the PCC (from March 1, 2026)',
        items: [
          'The size of party exceeds ₱9.1 billion.',
          'The size of transaction exceeds ₱3.8 billion.',
        ],
        note: 'Both must be met; completing the deal without notice makes it void, with a fine of 1% to 5% of its value.',
        basis: 'RA 10667 Sec. 17; PCC Commission Resolution No. 02-2026',
      },
      {
        what: 'Agreements between competitors that carry criminal penalties',
        items: [
          'Restricting competition on price, its components or other terms of trade (per se prohibited).',
          'Fixing prices at an auction or rigging bids (per se prohibited).',
          'Limiting or controlling production, markets, technical development or investment, if it substantially lessens competition.',
          'Dividing or sharing the market, if it substantially lessens competition.',
        ],
        note: 'The penalty is two to seven years in prison for responsible officers and a fine of ₱50 million to ₱250 million.',
        basis: 'RA 10667 Secs. 14(a), 14(b), 30',
      },
      {
        what: 'Immunity from suit for a cartel member that reports before an inquiry begins',
        items: [
          'The PCC has not received information about the activity from any other source.',
          'On discovering the illegal activity, the entity promptly and effectively ended its participation.',
          'It reports with candor and cooperates fully and continuously.',
          'It did not coerce others to join and clearly was not the leader or originator.',
        ],
        note: 'Leniency is still possible after an inquiry begins, but stricter conditions apply, including being the first to come forward.',
        basis: 'RA 10667 Sec. 35',
      },
    ],
  },

  {
    id: 'procurement-eodb',
    topic: 'Government Procurement & Ease of Doing Business (RA 12009, RA 11032)',
    rules: [
      {
        rule: 'In competitive bidding, a government contract is open to any eligible bidder.',
        exceptions: [
          'Limited source bidding: only pre-selected, proven suppliers or consultants are invited.',
          'Direct contracting: the goods are proprietary or sold only by an exclusive dealer.',
          'Direct acquisition: the budget does not exceed ₱200,000.',
          'Small value procurement: the amount does not exceed ₱2,000,000, with lower limits for some LGUs.',
          'Negotiated procurement: cases listed by law, such as two failed biddings or an emergency.',
        ],
        basis: 'RA 12009 Secs. 27, 28, 31 to 35',
      },
      {
        rule: 'A bid above the Approved Budget for the Contract (ABC) is automatically disqualified.',
        exceptions: [
          'In foreign-funded procurement, the ABC is a ceiling only if the conditions in the IRR are met or waived.',
        ],
        basis: 'RA 12009 Sec. 60; RA 12009 IRR Sec. 60.2',
      },
      {
        rule: 'The contract is awarded to the bidder with the winning responsive bid after post-qualification.',
        exceptions: [
          'There is prima facie evidence of collusion.',
          'The BAC failed to follow the prescribed bidding procedures.',
          'The award will not benefit the government because the project is no longer feasible or necessary, or its funds were withheld or reduced.',
        ],
        basis: 'RA 12009 Secs. 63, 70',
      },
      {
        rule: 'Splitting a government contract to evade the procurement law is prohibited.',
        exceptions: [
          'Buying per unit, lot or package is allowed, subject to factors such as budget, quantity and delivery sites.',
        ],
        basis: 'RA 12009 Sec. 39',
      },
      {
        rule: 'Agencies must act within 3 working days on simple, 7 on complex and 20 on highly technical transactions.',
        exceptions: [
          'The period may be extended once for the same number of days, with written notice before it lapses.',
          'A local Sanggunian has 45 working days, extendible by 20, if its approval is required.',
          'The periods are suspended if force majeure or a disaster damages documents or causes system failure.',
        ],
        basis: 'RA 11032 Sec. 9(b)',
      },
      {
        rule: 'If an agency fails to act on time, an original application is deemed approved and a license up for renewal is extended.',
        exceptions: [
          'An original application is not deemed approved if required documents are missing.',
          'An original application is not deemed approved if required fees are unpaid.',
          'There is no automatic extension if the license had already expired when the renewal was filed.',
        ],
        basis: 'RA 11032 Sec. 10; RA 11032 IRR Rule VIII',
      },
      {
        rule: 'Government officers and employees may not have contact with an applicant about an application (zero-contact policy).',
        exceptions: [
          'During preliminary assessment and evaluation of whether the submitted requirements are sufficient.',
          'When contact is strictly necessary.',
        ],
        basis: 'RA 11032 Sec. 7',
      },
      {
        rule: 'A first offense under RA 11032 carries six months’ suspension.',
        exceptions: [
          'Fixing or colluding with fixers carries the second-offense penalties at once, including dismissal, prison and a fine.',
        ],
        basis: 'RA 11032 Secs. 21, 22',
      },
    ],
    requisites: [
      {
        what: 'Modes of procurement under RA 12009',
        items: [
          'Competitive bidding.',
          'Limited source bidding.',
          'Competitive dialogue.',
          'Unsolicited offer with bid matching.',
          'Direct contracting.',
          'Direct acquisition.',
          'Repeat order.',
          'Small value procurement.',
          'Negotiated procurement.',
          'Direct sales.',
          'Direct procurement for science, technology and innovation.',
        ],
        note: 'The agency picks the mode that fits the purpose, and may use competitive bidding even when another mode applies.',
        basis: 'RA 12009 Secs. 26, 27',
      },
      {
        what: 'Stages of competitive bidding',
        items: [
          'Publication.',
          'Pre-bid conference.',
          'Eligibility screening of prospective bidders.',
          'Receipt and opening of bids.',
          'Evaluation of bids.',
          'Post-qualification.',
          'Award of contract.',
        ],
        note: 'If the top bidder fails post-qualification, the BAC checks the next-ranked bidder until one passes.',
        basis: 'RA 12009 Secs. 27, 63',
      },
      {
        what: 'Grounds for a failure of bidding (any one is enough)',
        items: [
          'No bids are received.',
          'All bidders are declared ineligible.',
          'No bid qualifies as the winning responsive bid.',
          'The winning bidder refuses the award without justifiable cause.',
        ],
        note: 'The contract is re-bid; after a second failure, negotiated procurement may be used.',
        basis: 'RA 12009 Secs. 35(a), 64',
      },
      {
        what: 'Composition of the Bids and Awards Committee (BAC)',
        items: [
          'It has five or seven members, designated by the Head of the Procuring Entity (HoPE).',
          'The chair is at least a third-ranking permanent official or, if there is none, a permanent official of the next lower rank.',
          'The HoPE or approving authority is not a member.',
          'The chief accountant is not a regular member.',
        ],
        note: 'Members serve one-year renewable terms, up to three in a row unless the HoPE allows more.',
        basis: 'RA 12009 Sec. 41',
      },
      {
        what: 'Direct acquisition',
        items: [
          'The purchase is of services, non-common-use items, or common-use supplies not available at PS-DBM.',
          'The approved budget does not exceed ₱200,000.',
          'The source is known and reputable.',
        ],
        note: 'No canvass or request for quotations is needed.',
        basis: 'RA 12009 Sec. 32; RA 12009 IRR Sec. 32.1',
      },
      {
        what: 'Small value procurement',
        items: [
          'The purchase is of goods not available at PS-DBM, infrastructure projects or consulting services.',
          'The amount does not exceed ₱2,000,000, or the lower limit set for the LGU.',
          'The agency requests at least three price quotations.',
        ],
        note: 'Receiving one quotation is enough to proceed with evaluation.',
        basis: 'RA 12009 Sec. 34; RA 12009 IRR Sec. 34',
      },
      {
        what: 'Contents of a Citizen’s Charter',
        items: [
          'A complete and uniform checklist of requirements for each type of application or request.',
          'The procedure to obtain the service.',
          'The person responsible for each step.',
          'The maximum time to finish the process.',
          'The documents the applicant must present, if necessary.',
          'The amount of fees, if necessary.',
          'The procedure for filing complaints.',
        ],
        note: 'Imposing requirements or costs not in the charter is a violation.',
        basis: 'RA 11032 Secs. 6, 21',
      },
      {
        what: 'Automatic approval of an original application',
        items: [
          'The agency fails to approve or disapprove it within the prescribed processing time.',
          'All required documents have been submitted.',
          'All required fees and charges have been paid.',
        ],
        note: 'The acknowledgment receipt and official receipt together have the same effect as the license or permit.',
        basis: 'RA 11032 Sec. 10',
      },
    ],
  },

  {
    id: 'labor-sss',
    topic: 'Labor Law & Social Security Legislation (Labor Code, RA 11199)',
    rules: [
      {
        rule: 'An employer may dismiss an employee only for a just or authorized cause, and with due process.',
        exceptions: [
          'A probationary employee may also be let go for failing reasonable standards made known when they were hired.',
          'Project, seasonal and valid fixed-term employment ends when the project, season or term ends.',
        ],
        basis: 'Labor Code Arts. 294 to 296 [279 to 281]',
      },
      {
        rule: 'Probationary employment cannot exceed six months from the date the employee started working.',
        exceptions: [
          'An apprenticeship agreement sets a longer period.',
          'The employee agrees to an extension given in good faith as another chance to qualify.',
          'Teachers in private schools are covered by special rules, such as three school years for basic education teachers.',
        ],
        basis: 'Labor Code Art. 296 [281]; Mariwasa v. Leogardo; Manual of Regulations for Private Schools',
      },
      {
        rule: 'Work beyond eight hours a day earns overtime pay: 25% more on ordinary days, 30% more on rest days and holidays.',
        exceptions: [
          'Government employees.',
          'Managerial employees and officers or members of the managerial staff.',
          'Field personnel whose actual hours cannot be determined with reasonable certainty.',
          'Family members who depend on the employer for support.',
          'Domestic helpers and persons in the personal service of another.',
          'Workers paid by results, as determined by DOLE.',
        ],
        basis: 'Labor Code Arts. 82, 83, 87',
      },
      {
        rule: 'Work between 10 p.m. and 6 a.m. earns a night shift differential of at least 10% of the regular wage.',
        exceptions: [
          'Workers excluded by Art. 82, such as managerial employees and field personnel.',
          'Workers in retail and service establishments regularly employing not more than five workers.',
        ],
        basis: 'Labor Code Arts. 82, 86; Omnibus Rules Book III, Rule II',
      },
      {
        rule: 'Workers get their regular daily wage on regular holidays even if they do not work.',
        exceptions: [
          'Workers excluded by Art. 82, such as managerial employees and field personnel.',
          'Workers in retail and service establishments regularly employing fewer than ten workers.',
        ],
        basis: 'Labor Code Arts. 82, 94',
      },
      {
        rule: 'An employee with at least one year of service gets five days of service incentive leave with pay each year.',
        exceptions: [
          'Employees who already enjoy this benefit, or at least five days of paid vacation leave.',
          'Employees of establishments regularly employing fewer than ten employees.',
          'Employees excluded by Art. 82, such as managerial employees and field personnel.',
        ],
        basis: 'Labor Code Arts. 82, 95',
      },
      {
        rule: 'An employee terminated for an authorized cause gets separation pay.',
        exceptions: [
          'None is required if the business closes because of serious losses or financial reverses.',
        ],
        basis: 'Labor Code Arts. 298 [283], 299 [284]',
      },
      {
        rule: 'Separation pay is one month’s pay or half a month’s pay per year of service, whichever is higher.',
        exceptions: [
          'For labor-saving devices or redundancy, it is one month’s pay or one month’s pay per year of service, whichever is higher.',
        ],
        basis: 'Labor Code Arts. 298 [283], 299 [284]',
      },
      {
        rule: 'Rank-and-file employees who worked at least one month in the year get 13th-month pay by December 24.',
        exceptions: [
          'Government employees.',
          'Employees whose employer already pays a 13th-month pay or its equivalent.',
          'Workers paid purely by commission, boundary or task, or a fixed amount for specific work, except piece-rate workers.',
        ],
        basis: 'PD 851; Revised Guidelines on the 13th Month Pay Law',
      },
      {
        rule: 'Maternity leave for live childbirth is 105 days with full pay.',
        exceptions: [
          'Solo parents get 15 more days with full pay.',
          'For miscarriage or emergency termination of pregnancy, it is 60 days with full pay.',
        ],
        basis: 'RA 11210 Sec. 3',
      },
      {
        rule: 'SSS coverage is compulsory for employees not over 60, including kasambahays.',
        exceptions: [
          'There is no employer-employee relationship, although self-employed persons are covered separately.',
          'Employees of the Philippine Government or its agencies.',
          'Employees of foreign governments or international organizations, unless an agreement includes them.',
          'Temporary and other employees excluded by regulation of the Social Security Commission.',
        ],
        basis: 'RA 11199 Secs. 8(j), 9, 9-A',
      },
      {
        rule: 'SSS contributions are 15% of the monthly salary credit (₱5,000 to ₱35,000): 10% from the employer, 5% from the employee.',
        exceptions: [
          'Self-employed members pay the full 15% themselves.',
          'The employer pays the full amount for a kasambahay earning less than ₱5,000 a month.',
        ],
        basis: 'RA 11199 Secs. 18 to 19-A; RA 10361 Sec. 30; SSS Circular No. 2024-006',
      },
      {
        rule: 'An SSS member who stops working at 60 or reaches 65 gets a monthly pension for life.',
        exceptions: [
          'A member with fewer than 120 monthly contributions before the semester of retirement gets a lump sum instead.',
          'The pension is suspended if a retiree under 65 returns to employment or self-employment.',
        ],
        basis: 'RA 11199 Sec. 12-B',
      },
    ],
    requisites: [
      {
        what: 'Just causes for termination by the employer',
        items: [
          'Serious misconduct or willful disobedience of the employer’s lawful orders in connection with work.',
          'Gross and habitual neglect of duties.',
          'Fraud or willful breach of the trust given by the employer or its authorized representative.',
          'A crime against the employer, an immediate family member or an authorized representative.',
          'Other analogous causes.',
        ],
        note: 'Separation pay is not due unless company policy or the CBA grants it.',
        basis: 'Labor Code Art. 297 [282]; DOLE D.O. No. 147-15',
      },
      {
        what: 'Due process for just-cause dismissal (twin-notice rule)',
        items: [
          'First written notice stating the grounds and detailed facts, with at least five calendar days to explain.',
          'Ample opportunity to be heard.',
          'Second written notice stating the decision and its grounds.',
        ],
        note: 'If there is a just cause but no due process, the dismissal stands and the employer pays nominal damages (Agabon doctrine).',
        basis: 'Labor Code Art. 292(b) [277(b)]; DOLE D.O. No. 147-15; Agabon v. NLRC',
      },
      {
        what: 'Valid retrenchment to prevent losses',
        items: [
          'It is reasonably necessary and likely to prevent business losses.',
          'Losses are substantial, serious, actual and real or, if only expected, reasonably imminent.',
          'The losses are proved by sufficient and convincing evidence.',
          'It is done in good faith, not to defeat security of tenure.',
          'Fair and reasonable criteria decide who is dismissed and who stays.',
        ],
        note: 'The employer must also notify the employee and DOLE in writing at least 30 days before, and give separation pay.',
        basis: 'Labor Code Art. 298 [283]; DOLE D.O. No. 147-15',
      },
      {
        what: 'Valid termination because of disease',
        items: [
          'The employee suffers from a disease.',
          'Continued employment is prohibited by law or harmful to their health and that of co-employees.',
          'A competent public health authority certifies that it cannot be cured within six months even with proper treatment.',
        ],
        note: 'Separation pay is due, and the termination is illegal without the certification.',
        basis: 'Labor Code Art. 299 [284]; DOLE D.O. No. 147-15',
      },
      {
        what: 'Paternity leave of seven days with full pay',
        items: [
          'The employee is a married man.',
          'His legitimate spouse gave birth or had a miscarriage.',
          'He is cohabiting with her.',
          'It is one of her first four deliveries, counting miscarriages.',
          'He notified the employer of the pregnancy and the expected date of delivery.',
        ],
        basis: 'RA 8187 Secs. 2, 3',
      },
      {
        what: 'Solo parent leave of up to seven working days with pay each year',
        items: [
          'The solo parent employee has at least six months of service, whatever their employment status.',
          'They notify the employer within a reasonable time.',
          'They present a valid Solo Parent Identification Card.',
        ],
        basis: 'RA 8972 Sec. 8 as amended by RA 11861; RA 11861 IRR Secs. 22, 23',
      },
      {
        what: 'Special leave for women of two months with full pay',
        items: [
          'The employee had surgery caused by a gynecological disorder.',
          'She has at least six months of continuous aggregate service in the last 12 months.',
        ],
        basis: 'RA 9710 Sec. 18',
      },
      {
        what: 'SSS sickness benefit',
        items: [
          'At least three monthly contributions were paid in the 12 months before the semester of sickness or injury.',
          'The member is confined for more than three days, in a hospital or elsewhere with SSS approval.',
          'All sick leaves with full pay have been used up.',
          'The employer, or the SSS if unemployed or self-employed, was notified within five calendar days when notice is required.',
        ],
        note: 'It pays 90% of the average daily salary credit, for up to 120 days in a calendar year.',
        basis: 'RA 11199 Sec. 14',
      },
      {
        what: 'SSS unemployment benefit',
        items: [
          'The member is not over 60.',
          'At least 36 monthly contributions were paid, 12 of them in the 18 months before separation.',
          'The separation was involuntary.',
          'No unemployment benefit was claimed in the last three years.',
        ],
        note: 'It pays 50% of the average monthly salary credit for up to two months.',
        basis: 'RA 11199 Sec. 14-B',
      },
      {
        what: 'Retirement pay under the Labor Code',
        items: [
          'No retirement plan or agreement gives equal or better benefits.',
          'The employee is at least 60 (optional) or has reached 65 (compulsory).',
          'They have served the employer for at least five years.',
          'The employer is not a retail, service or agricultural establishment with ten or fewer workers.',
        ],
        note: 'The minimum is half a month’s salary per year of service, counted as 22.5 days.',
        basis: 'Labor Code Art. 302 [287] as amended by RA 7641',
      },
    ],
  },
];
