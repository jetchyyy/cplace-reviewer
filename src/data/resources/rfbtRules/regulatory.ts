import type { LawGroup } from '../types';

export const REGULATORY_RULES: LawGroup[] = [
  {
    id: 'amla',
    topic: 'Anti-Money Laundering Act (RA 9160 as amended)',
    rules: [
      {
        rule: 'A transaction in cash or other equivalent monetary instrument exceeding ₱500,000 within one banking day is a covered transaction reportable to the AMLC.',
        exceptions: [
          'For jewelry dealers and dealers in precious metals and stones, the threshold is a transaction in excess of ₱1,000,000.',
          'For casinos, the threshold is a single casino cash transaction in excess of ₱5,000,000 or its equivalent in any other currency.',
          'For real estate developers and brokers, the threshold is a single cash transaction involving an amount in excess of ₱7,500,000 or its equivalent.',
        ],
        basis: 'RA 9160 Sec. 3(b) as amended by RA 10365, RA 10927, RA 11521',
      },
      {
        rule: 'Independent lawyers and certified public accountants are AMLA covered persons when they manage client money, securities, or accounts or organize companies for clients.',
        exceptions: [
          'They are excluded when acting as independent legal professionals in relation to information where disclosure would compromise client confidences or the attorney-client relationship.',
        ],
        basis: 'RA 9160 Sec. 3(a)(7) as amended by RA 10365',
      },
      {
        rule: 'Covered persons are strictly prohibited from opening or maintaining anonymous accounts, accounts under fictitious names, and similar accounts.',
        exceptions: [
          'Peso and foreign currency non-checking numbered accounts are allowed provided the covered person establishes and verifies the true identity of the client.',
        ],
        basis: 'RA 9160 Sec. 9(a)',
      },
      {
        rule: 'Covered persons must report covered and suspicious transactions to the AMLC within five working days (or up to 15 working days if prescribed) and may not disclose the filing to the client.',
        exceptions: [
          'Under the safe harbor provision, no administrative, criminal, or civil proceedings shall lie against any covered person or its directors, officers, or employees for reporting in the regular performance of duties and in good faith, even if no criminal prosecution follows.',
        ],
        basis: 'RA 9160 Sec. 9(c) as amended by RA 9194, RA 10365',
      },
      {
        rule: 'Only the Court of Appeals, upon verified ex parte petition by the AMLC and determination of probable cause, may issue a freeze order (effective for 20 days, extendable up to 6 months, and limited to the tainted amount).',
        exceptions: [
          'The AMLC itself may issue an ex parte freeze order without delay to implement targeted financial sanctions for terrorism financing or WMD proliferation financing.',
          'No court except the Supreme Court may issue a temporary restraining order or writ of injunction against any freeze order.',
        ],
        basis: 'RA 9160 Sec. 10 as amended by RA 10167, RA 11521; RA 10168 Sec. 11',
      },
      {
        rule: 'The AMLC may inquire into or examine particular bank deposits and related accounts only upon an ex parte order of the Court of Appeals based on probable cause.',
        exceptions: [
          'No court order is required when the unlawful activity involves kidnapping for ransom.',
          'No court order is required for violations of the Comprehensive Dangerous Drugs Act.',
          'No court order is required for hijacking, destructive arson, murder, or similar foreign felonies.',
          'No court order is required for terrorism, conspiracy to commit terrorism, or financing of terrorism.',
        ],
        basis: 'RA 9160 Sec. 11 as amended by RA 10167',
      },
      {
        rule: 'The AMLC may investigate, freeze assets, and initiate money laundering or forfeiture cases whenever probable cause exists.',
        exceptions: [
          'No money laundering case may be filed against, and no assets may be frozen, attached, or forfeited to the prejudice of, a candidate for electoral office during an election period.',
        ],
        basis: 'RA 9160 Sec. 16',
      },
    ],
    requisites: [
      {
        what: 'Circumstances making a transaction suspicious (regardless of amount)',
        items: [
          'There is no underlying legal or trade obligation, purpose, or economic justification.',
          'The client is not properly identified.',
          'The amount involved is not commensurate with the business or financial capacity of the client.',
          'Taking into account all known circumstances, the transaction may be perceived as structured to avoid reporting requirements.',
          'Any circumstance relating to the transaction is observed to deviate from the profile of the client or the client’s past transactions.',
          'The transaction is in any way related to an unlawful activity or offense under the AMLA that is about to be, is being, or has been committed.',
          'Any transaction that is similar or analogous to any of the foregoing.',
        ],
        note: 'Any single indicator triggers a mandatory Suspicious Transaction Report regardless of amount, and if a transaction is both covered and suspicious, it must be reported as suspicious.',
        basis: 'RA 9160 Sec. 3(b-1) as amended',
      },
      {
        what: 'Acts constituting the crime of money laundering',
        items: [
          'Transacting monetary instruments or property knowing they represent, involve, or relate to the proceeds of any unlawful activity.',
          'Converting, transferring, disposing of, moving, acquiring, possessing, or using said monetary instruments or property.',
          'Concealing or disguising the true nature, source, location, disposition, movement, or ownership of said proceeds.',
          'Attempting or conspiring to commit, or aiding, abetting, assisting in, or counseling the commission of those offenses.',
          'Knowingly failing by any covered person to report a required covered or suspicious transaction to the AMLC.',
        ],
        note: 'Conviction for the predicate unlawful activity is not required before prosecuting money laundering, and the two may proceed independently.',
        basis: 'RA 9160 Secs. 4, 6(b) as amended by RA 10365',
      },
      {
        what: 'Issuance and extension of an AMLA freeze order',
        items: [
          'The AMLC files a verified ex parte petition with the Court of Appeals.',
          'The Court of Appeals determines probable cause that the monetary instrument or property is related to an unlawful activity.',
          'The freeze order is limited strictly to the amount of cash or property value tied by probable cause to the predicate offense.',
          'The order takes effect immediately for 20 days, within which the Court of Appeals holds a summary hearing to lift, modify, or extend it for a total period not exceeding six months.',
        ],
        note: 'If no case is filed against the person whose account was frozen within the six-month limit, the freeze order is ipso facto lifted.',
        basis: 'RA 9160 Sec. 10 as amended by RA 10167, RA 11521',
      },
      {
        what: 'Tax evasion as an AMLA predicate offense',
        items: [
          'There is a violation of Section 254 of the National Internal Revenue Code (willful attempt to evade or defeat tax).',
          'The deficiency basic tax due exceeds ₱25,000,000 per taxable year for each tax type.',
          'There is a finding of probable cause by the BIR.',
        ],
        note: 'Simple tax errors without willful fraud or deficiencies of ₱25,000,000 or less do not qualify as AMLA unlawful activity.',
        basis: 'RA 9160 Sec. 3(i)(34) as amended by RA 11521',
      },
      {
        what: 'Preventive obligations of AMLA covered persons',
        items: [
          'Customer identification: establish and record the true identity of clients and beneficial owners (KYC).',
          'Record-keeping: safely maintain all transaction records for five years from the date of transaction, or from account closure for closed accounts.',
          'Reporting: file covered and suspicious transaction reports with the AMLC within the prescribed period without tipping off the client.',
        ],
        note: 'Note that POGOs/IGLs previously added as covered persons by RA 11521 were subsequently banned outright by EO No. 74 (2024) and RA 12312 (Anti-POGO Act of 2025).',
        basis: 'RA 9160 Sec. 9 as amended; RA 12312',
      },
      {
        what: 'Three stages of money laundering',
        items: [
          'Placement: introducing illicit cash or proceeds into banks or other financial channels.',
          'Layering: executing complex transfers or transactions to disguise the illicit origin and break the audit trail.',
          'Integration: returning laundered funds into the legitimate economy as apparently clean assets.',
        ],
        note: 'Money laundering under Sec. 4 is punishable at any stage, even if the funds never reach integration.',
        basis: 'RA 9160 IRR; RA 9160 Sec. 4',
      },
    ],
  },

  {
    id: 'ip-data-privacy-ecommerce',
    topic: 'Intellectual Property, Data Privacy & E-Commerce (RA 8293, RA 10173, RA 8792, RA 11967)',
    rules: [
      {
        rule: 'Any technical solution of a problem in any field of human activity that is new, involves an inventive step, and is industrially applicable is patentable.',
        exceptions: [
          'Discoveries, scientific theories, mathematical methods, and mere new forms or properties of a known substance that do not enhance known efficacy.',
          'Schemes, rules, and methods of performing mental acts, playing games, or doing business, and programs for computers as such.',
          'Methods for treatment of the human or animal body by surgery or therapy and diagnostic methods.',
          'Plant varieties, animal breeds, or essentially biological processes for their production (other than microorganisms and non-biological processes).',
          'Aesthetic creations and anything contrary to public order or morality.',
        ],
        basis: 'RA 8293 Secs. 21, 22 as amended by RA 9502',
      },
      {
        rule: 'Any prior public disclosure of an invention anywhere in the world before the filing or priority date destroys novelty.',
        exceptions: [
          'Non-prejudicial disclosure made within 12 months before the filing or priority date by the inventor, by a patent office without the inventor’s knowledge, or by a third party who obtained the information directly or indirectly from the inventor.',
        ],
        basis: 'RA 8293 Secs. 24, 25',
      },
      {
        rule: 'Marks that are purely descriptive, geographical, generic, immoral, or identical or confusingly similar to an earlier registered or well-known mark cannot be registered.',
        exceptions: [
          'Descriptive, geographical, or surname marks may be registered if they have become distinctive of the applicant’s goods through substantially exclusive and continuous commercial use in the Philippines for five years (doctrine of secondary meaning).',
        ],
        basis: 'RA 8293 Sec. 123.1, 123.2',
      },
      {
        rule: 'Original literary and artistic works are protected by copyright from the moment of creation without need of registration.',
        exceptions: [
          'Ideas, procedures, systems, methods, concepts, principles, discoveries, or mere data as such are not protected.',
          'News of the day and miscellaneous facts having the character of mere items of press information are not protected.',
          'Official texts of a legislative, administrative, or legal nature and works of the Philippine Government carry no copyright (though prior agency approval is needed for commercial exploitation).',
        ],
        basis: 'RA 8293 Secs. 172.2, 175, 176',
      },
      {
        rule: 'Any unauthorized reproduction, distribution, adaptation, or public performance of a copyrighted work constitutes copyright infringement.',
        exceptions: [
          'Statutory limitations under Sec. 184, including private or charitable performances, fair quotations, news reporting, and classroom teaching.',
          'Fair use for criticism, comment, news reporting, teaching, scholarship, or research evaluated under the four factors in Sec. 185.',
        ],
        basis: 'RA 8293 Secs. 177, 184, 185',
      },
      {
        rule: 'The Data Privacy Act applies to all processing of personal information in both the government and private sectors, including extraterritorial processing using Philippine equipment or offices.',
        exceptions: [
          'Information about a government officer or employee relating to his position or functions, or about a government contractor relating to services performed.',
          'Information relating to any discretionary financial benefit granted by the government.',
          'Personal information processed for journalistic, artistic, literary, or research purposes.',
          'Information necessary to carry out public-authority functions such as law enforcement and national security.',
          'Information necessary for banks and financial institutions to comply with the AMLA and other applicable laws.',
          'Personal information originally collected from residents of foreign jurisdictions in accordance with foreign laws and transferred to the Philippines.',
        ],
        basis: 'RA 10173 Sec. 4',
      },
      {
        rule: 'The processing of sensitive personal information (such as health, race, religion, or government IDs) and privileged information is strictly prohibited.',
        exceptions: [
          'The data subject gave specific prior consent (or all parties gave prior consent for privileged information).',
          'Processing is provided for by existing laws and regulations that guarantee data protection.',
          'Processing is necessary to protect the life and health of the data subject or another person when the data subject cannot legally or physically consent.',
          'Processing is carried out by non-commercial associations strictly for their members without outside disclosure.',
          'Processing is necessary for medical treatment by a medical practitioner or institution.',
          'Processing is necessary for the protection of lawful rights and interests in court proceedings or the establishment, exercise, or defense of legal claims.',
        ],
        basis: 'RA 10173 Sec. 13',
      },
      {
        rule: 'Under the Electronic Commerce Act, a service provider merely providing access to electronic data messages or documents is immune from civil and criminal liability for their content.',
        exceptions: [
          'The service provider has actual knowledge or awareness of apparent unlawful activity and fails to immediately remove or disable access.',
          'The service provider derives direct financial benefit from the unlawful activity.',
          'The service provider initiates the transmission or selects the addressee.',
          'Liability arises from contract, regulatory licensing obligations, written law, or a court injunctive order.',
        ],
        basis: 'RA 8792 Sec. 30',
      },
      {
        rule: 'The Internet Transactions Act of 2023 (RA 11967) governs all business-to-business (B2B) and business-to-consumer (B2C) e-commerce transactions where one party is in the Philippines or the platform avails of the Philippine market.',
        exceptions: [
          'Consumer-to-consumer (C2C) casual transactions are excluded.',
          'Online media content is excluded.',
          'Purely offline transactions are excluded.',
        ],
        basis: 'RA 11967 Secs. 3, 4',
      },
      {
        rule: 'Under the Internet Transactions Act, an online consumer cannot cancel a confirmed order once the goods are paid for, or if the goods are perishable and already with a delivery carrier or in transit.',
        exceptions: [
          'The consumer uses electronic or digital payment and explicitly authorizes crediting or deduction of the amount despite cancellation.',
          'The consumer reimburses the third-party delivery service as a precondition for cancellation.',
          'The transaction terms allow cancellation for a fee.',
          'The contracting parties agree otherwise.',
        ],
        basis: 'RA 11967 Sec. 19',
      },
    ],
    requisites: [
      {
        what: 'Patentability of an invention',
        items: [
          'Novelty: the invention does not form part of prior art.',
          'Inventive step: the invention is not obvious to a person skilled in the art.',
          'Industrial applicability: the invention can be produced and used in any industry.',
        ],
        note: 'A patent lasts 20 years from filing date under the first-to-file rule, whereas a utility model lasts 7 years without needing an inventive step.',
        basis: 'RA 8293 Secs. 21, 29, 54, 109',
      },
      {
        what: 'Trademark infringement vs unfair competition',
        items: [
          'Trademark infringement requires a valid registered mark, unauthorized commercial use of a reproduction or colorable imitation, and likelihood of confusion (fraudulent intent is not essential).',
          'Unfair competition requires passing off goods or business as another’s, fraudulent intent to deceive the public, and likelihood of confusion (trademark registration is not required).',
        ],
        note: 'An unregistered mark cannot support a trademark infringement suit, but its owner may still sue for unfair competition.',
        basis: 'RA 8293 Secs. 155, 168',
      },
      {
        what: 'Four statutory fair-use factors in copyright',
        items: [
          'The purpose and character of the use, including whether such use is of a commercial nature or is for nonprofit educational purposes.',
          'The nature of the copyrighted work.',
          'The amount and substantiality of the portion used in relation to the copyrighted work as a whole.',
          'The effect of the use upon the potential market for or value of the copyrighted work.',
        ],
        note: 'Courts weigh all four factors together, and a commercial purpose alone does not automatically defeat fair use.',
        basis: 'RA 8293 Sec. 185.1',
      },
      {
        what: 'Lawful bases for processing ordinary personal information (any one suffices)',
        items: [
          'The data subject has given consent.',
          'Processing is necessary and related to the fulfillment of a contract with the data subject or pre-contractual steps requested by the data subject.',
          'Processing is necessary for compliance with a legal obligation of the personal information controller.',
          'Processing is necessary to protect vitally important interests of the data subject, including life and health.',
          'Processing is necessary to respond to national emergency, public order and safety, or to fulfill functions of public authority.',
          'Processing is necessary for legitimate interests of the controller or a third party, except where overridden by the data subject’s fundamental rights and freedoms.',
        ],
        note: 'Processing personal information without any Sec. 12 basis is punishable as unauthorized processing under Sec. 25.',
        basis: 'RA 10173 Secs. 12, 25',
      },
      {
        what: 'Mandatory 72-hour data breach notification',
        items: [
          'Sensitive personal information, or other information that may be used to enable identity fraud, is reasonably believed to have been acquired by an unauthorized person.',
          'The unauthorized acquisition is likely to give rise to a real risk of serious harm to any affected data subject.',
          'The personal information controller notifies both the National Privacy Commission and affected data subjects within 72 hours from knowledge or reasonable belief.',
        ],
        note: 'Concealing a notifiable security breach is a separate criminal offense punishable by imprisonment and fine under Sec. 30.',
        basis: 'RA 10173 Secs. 20(f), 30; NPC Cir. No. 16-03',
      },
      {
        what: 'Legal recognition of an electronic signature',
        items: [
          'A prescribed procedure not alterable by interested parties identifies the party sought to be bound and indicates approval.',
          'The method is reliable and appropriate for the purpose for which the electronic document was generated or communicated.',
          'The signature is proven to be attached to or logically associated with the electronic document.',
          'The method was relied upon by the party seeking to enforce it.',
        ],
        note: 'When these requisites are proven, an electronic signature carries the same legal force and validity as a handwritten signature.',
        basis: 'RA 8792 Sec. 8',
      },
      {
        what: 'Solidary liability of e-marketplaces and digital platforms (RA 11967)',
        items: [
          'Goods or services appearing on the platform are prohibited by law, imminently injurious, unsafe, or dangerous.',
          'The e-marketplace or digital platform receives notice of the prohibited or dangerous listing.',
          'The platform fails to act expeditiously to remove or disable access to those goods or services.',
        ],
        note: 'Outside illegal or dangerous goods, platforms generally carry subsidiary liability only if they fail to exercise ordinary diligence or verify merchant details.',
        basis: 'RA 11967 Secs. 26, 27',
      },
      {
        what: 'Copyright ownership of employee and commissioned works',
        items: [
          'In an employment relationship, the employee owns copyright if creation is outside regular duties (even if employer time or materials were used), while the employer owns it if part of regular duties absent contrary agreement.',
          'In a commissioned work, the person who commissioned and paid for it owns the physical work itself, while the copyright remains with the creator unless there is a written stipulation to the contrary.',
        ],
        note: 'Paying an independent creator for a commissioned work does not transfer copyright without an express written assignment.',
        basis: 'RA 8293 Sec. 178.3, 178.4',
      },
    ],
  },

  {
    id: 'consumer-competition',
    topic: 'Consumer Protection & Philippine Competition Act (RA 7394, RA 10667)',
    rules: [
      {
        rule: 'Manufacturers, producers, and importers are strictly liable, independently of fault, for injuries or damages caused to consumers by defective products or inadequate safety information.',
        exceptions: [
          'They prove they did not place the product on the market.',
          'They prove that, although they placed the product on the market, the defect did not exist.',
          'They prove that the consumer or a third party is solely at fault.',
        ],
        basis: 'RA 7394 Art. 97',
      },
      {
        rule: 'Blanket "No Return, No Exchange" policies are void for defective consumer goods, and if an imperfection is not corrected within 30 days the consumer may choose replacement, immediate refund, or price reduction.',
        exceptions: [
          'A seller is not obliged to accept returns based purely on a buyer’s change of mind when the product has no defect.',
          'Redress does not apply when the damage was caused by consumer misuse or mishandling.',
        ],
        basis: 'RA 7394 Art. 100; DTI DAO No. 2, s. 1993',
      },
      {
        rule: 'An implied warranty on a new consumer product lasts for the same duration as any accompanying express warranty.',
        exceptions: [
          'Any implied warranty not accompanying an express warranty lasts for not less than 60 days nor more than one year following the sale.',
        ],
        basis: 'RA 7394 Art. 68(e)',
      },
      {
        rule: 'Agreements between competitors that fix prices or rig bids are per se prohibited, and other agreements that substantially prevent, restrict, or lessen competition are prohibited.',
        exceptions: [
          'Agreements under Sec. 14(c) are not prohibited if they contribute to improving production or distribution or promoting technical or economic progress while allowing consumers a fair share of the resulting benefits.',
        ],
        basis: 'RA 10667 Sec. 14',
      },
      {
        rule: 'Acquiring or maintaining a dominant market position (rebuttably presumed at 50% market share) is lawful, while abusing that dominant position is prohibited.',
        exceptions: [
          'Permissible price differentials justified by differences in cost, volume, or competitive response are allowed.',
          'Conduct that contributes to improving production, distribution, or technical progress while giving consumers a fair share of benefits is not unlawful abuse.',
        ],
        basis: 'RA 10667 Secs. 15, 27',
      },
      {
        rule: 'Merger or acquisition agreements that substantially prevent, restrict, or lessen competition in the relevant market are prohibited.',
        exceptions: [
          'The parties establish that the concentration brings efficiency gains greater than the effects of any limitation on competition.',
          'A party faces actual or imminent financial failure and the transaction represents the least anti-competitive arrangement for the failing firm’s assets.',
        ],
        basis: 'RA 10667 Secs. 20, 21',
      },
      {
        rule: 'Parties to a notifiable merger or acquisition cannot consummate the transaction until PCC clearance or expiration of the review period (30 days initial, plus up to 60 days extended, maximum 90 days).',
        exceptions: [
          'If the PCC fails to promulgate a decision within the 30-day initial period or the 90-day extended review period, the merger or acquisition is deemed approved.',
        ],
        basis: 'RA 10667 Sec. 17',
      },
    ],
    requisites: [
      {
        what: 'Availing of rights under the Philippine Lemon Law (RA 10642)',
        items: [
          'The vehicle is a brand-new motor vehicle purchased in the Philippines.',
          'The nonconformity is reported within the Lemon Law rights period of 12 months from original delivery or 20,000 kilometers of operation, whichever comes first.',
          'At least four separate repair attempts by the manufacturer, distributor, or dealer failed to resolve the same complaint.',
          'The consumer sends written notice to avail of Lemon Law rights and gives one final attempt to address the defect.',
        ],
        note: 'If the final repair still fails, the consumer may choose a comparable replacement vehicle or a full refund less a reasonable allowance for use.',
        basis: 'RA 10642 Secs. 4–7',
      },
      {
        what: 'Mandatory contents of a consumer express warranty',
        items: [
          'Written in clear and readily understandable language.',
          'Clearly identifies the warrantor and the party to whom the warranty is extended.',
          'Identifies the products or parts covered.',
          'States what the warrantor will do in case of a defect and at whose expense.',
          'States what the consumer must do to avail of rights and the period within which the warrantor will perform.',
        ],
        note: 'Omitting an express warranty never removes the seller’s statutory implied warranties under the Consumer Act and Civil Code.',
        basis: 'RA 7394 Art. 68(a)',
      },
      {
        what: 'Elements of a prohibited pyramid sales (chain distribution) scheme',
        items: [
          'There is a sales device or distribution plan.',
          'Participants pay valuable consideration for the opportunity to receive compensation.',
          'Compensation is derived primarily from recruiting additional participants into the plan rather than from the sale of consumer products to end users.',
        ],
        note: 'Chain distribution plans and pyramid sales schemes are strictly prohibited and penalized under the Consumer Act.',
        basis: 'RA 7394 Arts. 4(k), 53',
      },
      {
        what: 'Compulsory M&A notification to the PCC (2026 thresholds)',
        items: [
          'The Size of Party (aggregate annual gross revenues or assets of the ultimate parent entity) exceeds ₱9.1 billion.',
          'The Size of Transaction (value of assets or revenues of the acquired entity or merger) exceeds ₱3.8 billion.',
          'Both thresholds are exceeded simultaneously, as adjusted effective March 1, 2026.',
        ],
        note: 'Consummating a notifiable deal without prior PCC clearance renders the agreement void and subjects the parties to an administrative fine of 1% to 5% of transaction value.',
        basis: 'RA 10667 Sec. 17; PCC Res. No. 02-2026',
      },
      {
        what: 'Classification of anti-competitive agreements under the Competition Act',
        items: [
          'Sec. 14(a) per se prohibited between competitors: restricting competition on price or terms of trade, and fixing prices or rigging bids at an auction or bidding.',
          'Sec. 14(b) prohibited between competitors if having the object or effect of substantially lessening competition: setting or limiting production, markets, technical development, or investment, and dividing or sharing markets.',
          'Sec. 14(c) other agreements with the object or effect of substantially lessening competition, evaluated under the rule of reason and efficiency gains.',
        ],
        note: 'Criminal penalties (2 to 7 years imprisonment and ₱50,000,000 to ₱250,000,000 fine) apply to responsible officers for Sec. 14(a) and Sec. 14(b) cartel violations.',
        basis: 'RA 10667 Secs. 14, 30',
      },
      {
        what: 'Eligibility for the PCC Leniency Program',
        items: [
          'The applicant is a participant in an anti-competitive cartel agreement under Sec. 14(a) or Sec. 14(b).',
          'The applicant voluntarily reports the cartel before the PCC has sufficient information to open an inquiry (for full immunity from suit).',
          'The applicant terminates participation in the cartel upon reporting.',
          'The applicant cooperates fully and continuously with the PCC and did not coerce other parties to participate.',
        ],
        note: 'Later cooperating applicants may still qualify for reduced administrative fines even if full immunity is already taken.',
        basis: 'RA 10667 Sec. 35',
      },
    ],
  },

  {
    id: 'procurement-eodb',
    topic: 'Government Procurement & Ease of Doing Business (RA 12009, RA 11032)',
    rules: [
      {
        rule: 'Under the New Government Procurement Act (RA 12009), competitive bidding is the primary and default mode of procurement open to any eligible bidder.',
        exceptions: [
          'Limited source bidding (Sec. 28) for highly specialized goods, consulting services, or major plant components from pre-selected capable sources.',
          'Competitive dialogue (Sec. 29) for complex or innovative projects needing structured two-stage technical discussions.',
          'Unsolicited offer with bid matching (Sec. 30) for proposals introducing a new concept or technology subject to challenger matching.',
          'Direct contracting (Sec. 31) for proprietary or exclusive single-source goods.',
          'Direct acquisition (Sec. 32) for unavailable CSEs, non-CSEs, or services with ABC not exceeding ₱200,000.',
          'Repeat order (Sec. 33) for replenishing goods from a previous winning bidder under strict price and volume limits.',
          'Small value procurement (Sec. 34) for goods, infrastructure, or consulting services with ABC not exceeding ₱2,000,000.',
          'Negotiated procurement (Sec. 35) in legally defined triggers such as two failed biddings, emergency cases, or contract takeover.',
          'Direct sales (Sec. 36) for non-CSEs identical to those satisfactorily delivered to another agency, and Direct procurement for science, technology, and innovation (Sec. 37) for R&D and startup outputs.',
        ],
        basis: 'RA 12009 Secs. 26–37',
      },
      {
        rule: 'The Approved Budget for the Contract (ABC) is the upper limit or ceiling for acceptable bid prices, so bids exceeding the ABC are automatically rejected.',
        exceptions: [
          'Following a declaration of failure of bidding, the procuring entity conducts a mandatory review of specifications and cost estimates and may adjust the ABC before re-bidding.',
        ],
        basis: 'RA 12009 Secs. 5(a), 64',
      },
      {
        rule: 'A procuring entity must award the contract to the bidder passing post-qualification with the LCRB, MEARB, MARB, or HRRB.',
        exceptions: [
          'Under the Reservation Clause, the Head of the Procuring Entity may reject any and all bids, declare a failure of bidding, or not award the contract upon prima facie evidence of collusion.',
          'The HoPE may also exercise the Reservation Clause if the BAC failed to follow prescribed bidding procedures or if the project will no longer redound to the benefit of the government.',
        ],
        basis: 'RA 12009 Secs. 63, 70',
      },
      {
        rule: 'Under the Ease of Doing Business Act (RA 11032), government agencies must act on complete applications within 3 working days for simple, 7 working days for complex, and 20 working days for highly technical transactions.',
        exceptions: [
          'The maximum processing time may be extended only once for the same number of days if indicated in the Citizen’s Charter and upon prior written notice to the applicant stating the reason and new release date.',
        ],
        basis: 'RA 11032 Sec. 9(b)',
      },
      {
        rule: 'Failure of a government agency to act within the prescribed processing time results in automatic approval for original applications and automatic extension for renewals.',
        exceptions: [
          'Automatic approval or extension does not apply if the applicant failed to submit all required documents or pay all required fees.',
          'Activities that pose danger to public health, public safety, public morals, or public policy are excluded under the IRR.',
        ],
        basis: 'RA 11032 Sec. 10',
      },
      {
        rule: 'Under the Zero-Contact Policy, no government officer or employee shall have any contact in any manner with an applicant concerning a pending application or request.',
        exceptions: [
          'Contact is permitted during the preliminary assessment of the application and evaluation of the sufficiency of submitted documents.',
          'Contact is permitted when strictly necessary under the nature of the transaction.',
        ],
        basis: 'RA 11032 Sec. 7',
      },
      {
        rule: 'A first offense for violating prohibited red-tape acts under RA 11032 carries an administrative penalty of six months suspension without pay.',
        exceptions: [
          'Fixing or collusion with fixers (Sec. 21(h)) immediately carries the second-offense penalty of dismissal, perpetual disqualification, forfeiture of retirement benefits, 1 to 6 years imprisonment, and ₱500,000 to ₱2,000,000 fine even on the first offense.',
        ],
        basis: 'RA 11032 Secs. 21, 22',
      },
    ],
    requisites: [
      {
        what: 'Stages of competitive bidding under RA 12009',
        items: [
          'Publication and posting of the invitation to bid on PhilGEPS.',
          'Pre-bid conference.',
          'Eligibility screening of prospective bidders (including beneficial ownership disclosure).',
          'Receipt and opening of bids.',
          'Bid evaluation using LCRB, MEARB, MARB, or HRRB.',
          'Post-qualification verification of the responsive bidder.',
          'Award of contract, posting of performance security, and notice to proceed.',
        ],
        note: 'If the lowest calculated or highest rated bidder fails post-qualification, the BAC post-qualifies the next-ranked bidder until one passes.',
        basis: 'RA 12009 Secs. 20, 27, 61–63, 69',
      },
      {
        what: 'Grounds for declaring a failure of bidding',
        items: [
          'No bids are received.',
          'All prospective bidders are declared ineligible.',
          'No bid qualifies as the SCRB, LCRB, MARB, HRRB, or MEARB.',
          'The winning bidder refuses, without justifiable cause, to accept the award of contract.',
        ],
        note: 'Two successive failed biddings allow the procuring entity to resort to negotiated procurement under Sec. 35.',
        basis: 'RA 12009 Secs. 35, 64',
      },
      {
        what: 'Composition of the Bids and Awards Committee (BAC)',
        items: [
          'Composed of five or seven members designated by the Head of the Procuring Entity.',
          'Chaired by at least a third-ranking permanent official of the procuring entity other than the HoPE.',
          'Members serve a fixed term of one year, renewable at the discretion of the HoPE.',
        ],
        note: 'The HoPE cannot sit as BAC chair or member to preserve institutional check and balance in procurement awards.',
        basis: 'RA 12009 Sec. 41',
      },
      {
        what: 'Conditions for Direct Acquisition and Small Value Procurement (RA 12009)',
        items: [
          'Direct Acquisition applies to CSEs unavailable at PS-DBM, non-CSEs, and services with an ABC not exceeding ₱200,000 (subject to GPPB adjustment).',
          'Small Value Procurement applies to goods unavailable at PS-DBM, infrastructure projects, or consulting services with an ABC not exceeding ₱2,000,000 (subject to GPPB adjustment).',
          'The procuring entity requests price quotations under the IRR rather than conducting full public bidding.',
        ],
        note: 'Splitting of government contracts into smaller amounts to evade competitive bidding thresholds is strictly prohibited.',
        basis: 'RA 12009 Secs. 32, 34',
      },
      {
        what: 'Mandatory contents of a Citizen’s Charter',
        items: [
          'Comprehensive and uniform checklist of requirements for each type of application or request.',
          'Procedure to obtain a particular service.',
          'Person or office responsible for each step.',
          'Maximum time to conclude the process.',
          'Documents to be presented by the applicant or requesting party.',
          'Amount of fees, if necessary.',
          'Procedure for filing complaints.',
        ],
        note: 'Imposing requirements or fees not listed in the Citizen’s Charter is a punishable violation under Sec. 21.',
        basis: 'RA 11032 Secs. 6, 21',
      },
      {
        what: 'Conditions for automatic approval under EODB',
        items: [
          'An original application or request for a license, clearance, permit, certification, or authorization is filed.',
          'All required documents are completely submitted by the applicant.',
          'All required fees and charges have been paid.',
          'The agency fails to approve or disapprove within the prescribed 3-, 7-, or 20-working-day processing period (plus any single valid extension).',
        ],
        note: 'The acknowledgment receipt together with the official payment receipt has the same force and effect as the actual permit or license.',
        basis: 'RA 11032 Sec. 10',
      },
    ],
  },

  {
    id: 'labor-sss',
    topic: 'Labor Law & Social Security Legislation (Labor Code, RA 11199)',
    rules: [
      {
        rule: 'Under security of tenure, a regular employee cannot be dismissed except for a just cause (Art. 297) or an authorized cause (Arts. 298–299) and after observing due process.',
        exceptions: [
          'A probationary employee may also be terminated for failure to qualify as a regular employee under reasonable standards made known at the time of engagement.',
          'Project, seasonal, and valid fixed-term employees separate upon completion of the specific project, season, or agreed term.',
        ],
        basis: 'Labor Code Arts. 294 [279], 295 [280], 296 [281]',
      },
      {
        rule: 'Probationary employment shall not exceed six months from the date the employee started working, after which continued work makes the employee regular.',
        exceptions: [
          'The employee is covered by an apprenticeship agreement stipulating a longer period.',
          'The parties validly agree in good faith to extend probation to give the employee another opportunity to meet regularization standards.',
          'Special sector regulations prescribe a different period, such as the three-year probationary period for private school teachers.',
        ],
        basis: 'Labor Code Art. 296 [281]',
      },
      {
        rule: 'Employees are entitled to an 8-hour normal workday, overtime pay (+25% regular days; +30% rest days or holidays), night shift differential (+10% from 10 PM to 6 AM), and holiday pay.',
        exceptions: [
          'Government employees are excluded from Title I Book III working conditions.',
          'Managerial employees and officers or members of the managerial staff are excluded.',
          'Field personnel whose actual hours of work in the field cannot be determined with reasonable certainty are excluded.',
          'Members of the employer’s family dependent on him for support, domestic helpers, persons in personal service, and workers paid by results determined by DOLE are excluded.',
        ],
        basis: 'Labor Code Arts. 82, 83, 86, 87, 94',
      },
      {
        rule: 'Every employee who has rendered at least one year of service is entitled to a yearly Service Incentive Leave (SIL) of five days with pay.',
        exceptions: [
          'Employees already enjoying the benefit or vacation leave with pay of at least five days.',
          'Employees in establishments regularly employing less than ten employees.',
          'Employees excluded under Art. 82, such as managerial employees and field personnel.',
        ],
        basis: 'Labor Code Art. 95',
      },
      {
        rule: 'Employees terminated for authorized causes are entitled to statutory separation pay (at least 1 month or 1 month per year for labor-saving devices or redundancy; 1 month or 1/2 month per year for retrenchment, closure, or disease).',
        exceptions: [
          'No separation pay is required when closure or cessation of business operations is due to serious business losses or financial reverses.',
        ],
        basis: 'Labor Code Arts. 298 [283], 299 [284]',
      },
      {
        rule: 'All rank-and-file employees who worked for at least one month during the calendar year are entitled to 13th-month pay of at least 1/12 of basic salary paid on or before December 24.',
        exceptions: [
          'Government employees and employees of government-owned corporations under civil service law are excluded.',
          'Employers already paying a 13th-month pay or its equivalent are exempt.',
          'Employees paid purely on commission, boundary, or task basis, or paid a fixed amount for performing specific work regardless of time consumed, are excluded (except piece-rate workers).',
        ],
        basis: 'PD 851 Sec. 1; DOLE Revised Guidelines on 13th-Month Pay',
      },
      {
        rule: 'SSS coverage is compulsory for all private-sector employees (including kasambahays) not over 60 years of age, self-employed persons, and OFWs at a 15% contribution rate (10% employer, 5% employee) on ₱5,000 to ₱35,000 MSC.',
        exceptions: [
          'Services where there is no employer-employee relationship.',
          'Service performed in the employ of the Philippine Government or its instrumentalities (covered by GSIS).',
          'Service performed in the employ of a foreign government or international organization, unless covered by an agreement with the Philippine Government.',
          'Temporary and other services excluded by regulation of the Social Security Commission.',
        ],
        basis: 'RA 11199 Secs. 8(j), 9, 9-A, 9-B',
      },
      {
        rule: 'An SSS member who reaches age 60 and is separated from employment or self-employment, or who reaches age 65, is entitled to a monthly retirement pension.',
        exceptions: [
          'A retiring member who has paid fewer than 120 monthly contributions prior to the semester of retirement receives a lump-sum benefit instead of a monthly pension.',
        ],
        basis: 'RA 11199 Sec. 12-B',
      },
    ],
    requisites: [
      {
        what: 'Just causes for termination by the employer',
        items: [
          'Serious misconduct or willful disobedience of the lawful orders of the employer or representative in connection with work.',
          'Gross and habitual neglect by the employee of his duties.',
          'Fraud or willful breach by the employee of the trust reposed in him by the employer or duly authorized representative.',
          'Commission of a crime or offense by the employee against the person of the employer or any immediate member of his family or duly authorized representative.',
          'Other causes analogous to the foregoing.',
        ],
        note: 'Valid dismissal for a just cause does not entitle the employee to statutory separation pay.',
        basis: 'Labor Code Art. 297 [282]',
      },
      {
        what: 'Procedural due process for just-cause dismissal (Twin-Notice Rule)',
        items: [
          'First written notice specifying the particular acts or omissions, the specific causes or company rules violated, and giving the employee at least five calendar days to submit a written explanation.',
          'Ample opportunity to be heard through a conference or hearing where the employee may explain, present evidence, and rebut charges.',
          'Second written notice of decision informing the employee that all circumstances were considered and grounds exist to justify termination.',
        ],
        note: 'If a valid just cause exists but the employer skips due process, the dismissal stands but the employer must pay nominal damages under the Agabon doctrine.',
        basis: 'Labor Code Art. 292(b) [277(b)]; DOLE D.O. No. 147-15; King of Kings Transport v. Mamac',
      },
      {
        what: 'Valid retrenchment to prevent business losses',
        items: [
          'The expected or actual losses are substantial, serious, actual, and real, or if expected, reasonably imminent.',
          'The losses are proved by sufficient and convincing evidence such as audited financial statements.',
          'The retrenchment is executed in good faith to prevent losses and not to defeat employee rights.',
          'Fair and reasonable criteria are used in selecting employees to be retrenched, such as status, efficiency, or seniority.',
          'Written notice is served on both the affected employee and DOLE at least 30 days before effectivity, with separation pay of one month or 1/2 month per year of service, whichever is higher.',
        ],
        note: 'Missing any substantive requisite renders the retrenchment illegal, entitling the employee to reinstatement and full backwages.',
        basis: 'Labor Code Art. 298 [283]; DOLE D.O. No. 147-15',
      },
      {
        what: 'Valid termination on the ground of disease',
        items: [
          'The employee suffers from a disease.',
          'Continued employment is prohibited by law or prejudicial to the employee’s health as well as to the health of co-employees.',
          'A competent public health authority certifies that the disease is of such nature or stage that it cannot be cured within six months even with proper medical treatment.',
          'Written notice is served on the employee and DOLE at least 30 days before effectivity, and separation pay of one month or 1/2 month per year of service (whichever is higher) is paid.',
        ],
        note: 'Without a certification from a competent public health authority, termination on the ground of disease is illegal.',
        basis: 'Labor Code Art. 299 [284]; DOLE D.O. No. 147-15',
      },
      {
        what: 'Statutory special leaves under Philippine labor laws',
        items: [
          'Expanded Maternity Leave (RA 11210): 105 days with full pay for live childbirth (plus 15 days for solo mothers, up to 7 days allocable to the father or alternate caregiver, and 60 days for miscarriage or emergency termination).',
          'Paternity Leave (RA 8187): 7 days with full pay for married male employees for the first four deliveries or miscarriages of the legitimate spouse.',
          'Solo Parent Leave (RA 8972, as amended by RA 11861): 7 working days with pay per year after at least one year of service.',
          'Special Leave Benefit for Women (RA 9710): up to two months with full pay after gynecological surgery, with at least six months of continuous service in the preceding 12 months.',
          'VAWC Leave (RA 9262): up to 10 days with full pay for female victims of violence against women and their children.',
        ],
        note: 'Statutory special leaves are separate from and cannot be charged against the employee’s 5-day Service Incentive Leave.',
        basis: 'RA 11210 Sec. 3; RA 8187 Sec. 2; RA 8972 Sec. 8 as amended by RA 11861; RA 9710 Sec. 18; RA 9262 Sec. 43',
      },
      {
        what: 'Entitlement to SSS Sickness Benefit',
        items: [
          'The member has paid at least three monthly contributions within the 12-month period immediately preceding the semester of sickness or injury.',
          'The member is confined for more than three days (at least four days) in a hospital or elsewhere with SSS approval.',
          'All current company sick leaves with pay, if any, have been exhausted.',
          'The member gave timely notice of sickness to the employer (or directly to SSS if self-employed or voluntary).',
        ],
        note: 'Pays 90% of average daily salary credit for up to 120 days in a calendar year, advanced by the employer and reimbursed by the SSS.',
        basis: 'RA 11199 Sec. 14',
      },
      {
        what: 'Entitlement to SSS Unemployment Insurance Benefit',
        items: [
          'The member is not over 60 years of age at the time of involuntary separation.',
          'The member has paid at least 36 monthly contributions, at least 12 of which are within the 18-month period immediately preceding involuntary separation.',
          'Separation was involuntary and not due to the employee’s fault or misconduct (such as redundancy, retrenchment, closure, or labor-saving devices).',
          'The member has not claimed unemployment benefits within the past three years.',
        ],
        note: 'Pays monthly cash benefits equal to 50% of the average monthly salary credit for a maximum of two months, claimable only once every three years.',
        basis: 'RA 11199 Sec. 14-B',
      },
      {
        what: 'Statutory retirement pay under the Labor Code (RA 7641)',
        items: [
          'There is no retirement plan or collective bargaining agreement providing equal or superior retirement benefits.',
          'The employee has served the employer for at least five years.',
          'The employee reaches optional retirement age of 60 (or compulsory retirement age of 65).',
          'Minimum pay equals one-half month salary per year of service, computed as 22.5 days (15 days plus 5 days SIL plus 2.5 days of 13th-month pay).',
        ],
        note: 'Retail, service, and agricultural establishments regularly employing not more than 10 employees are exempt from Art. 302 retirement pay.',
        basis: 'Labor Code Art. 302 [287]; RA 7641',
      },
    ],
  },
];
