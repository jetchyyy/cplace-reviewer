import type { LatinGroup } from './types';

export const RFBT_LATIN: LatinGroup[] = [
  {
    id: 'obligations',
    title: 'Obligations',
    terms: [
      {
        term: 'vinculum juris',
        meaning: 'Bond of law',
        use: 'The legal tie that binds a debtor to perform and gives the creditor the right to enforce an obligation under Civil Code Art. 1156.',
      },
      {
        term: 'solutio indebiti',
        meaning: 'Payment of what is not due',
        use: 'A quasi-contract requiring anyone who receives something by mistake with no right to demand it to return it (Civil Code Art. 2154).',
      },
      {
        term: 'negotiorum gestio',
        meaning: 'Management of affairs',
        use: 'A quasi-contract where a person voluntarily manages another person\'s abandoned property or business without authority and may claim reimbursement (Civil Code Art. 2144).',
      },
      {
        term: 'mora solvendi',
        meaning: 'Delay in paying or performing',
        use: 'Default on the debtor\'s part after judicial or extrajudicial demand, or without demand in the exceptions under Civil Code Art. 1169.',
      },
      {
        term: 'mora accipiendi',
        meaning: 'Delay in receiving',
        use: 'Default on the creditor\'s part who unjustifiably refuses to accept a valid tender of payment or performance, shifting risk of loss to the creditor.',
      },
      {
        term: 'compensatio morae',
        meaning: 'Offsetting of delay',
        use: 'Mutual default of both parties in a reciprocal obligation, where one party\'s delay cancels out the other\'s.',
      },
      {
        term: 'culpa contractual',
        meaning: 'Contractual fault',
        use: 'Negligence in performing an existing contractual obligation, where proving the contract and its breach creates a presumption of fault (Civil Code Art. 1172).',
      },
      {
        term: 'culpa aquiliana',
        meaning: 'Fault outside contract',
        use: 'Negligence independent of any pre-existing contract, also called a quasi-delict, where the injured party must prove fault and causation (Civil Code Art. 2176).',
      },
      {
        term: 'culpa criminal',
        meaning: 'Criminal fault',
        use: 'Reckless or simple negligence punished as a crime, where civil liability ordinarily follows criminal conviction.',
      },
      {
        term: 'casus fortuitus',
        meaning: 'Fortuitous event',
        use: 'An unforeseen or inevitable event that extinguishes an obligation to deliver a specific thing unless an exception applies (Civil Code Arts. 1174, 1262).',
      },
      {
        term: 'genus nunquam perit',
        meaning: 'A genus never perishes',
        use: 'The rule that a fortuitous event does not extinguish an obligation to deliver a generic thing because items of the same kind still exist (Civil Code Art. 1263).',
      },
      {
        term: 'in solidum',
        meaning: 'For the whole',
        use: 'Solidary liability where any one debtor may be compelled to pay the entire debt, which exists only when expressly stated or required by law or nature (Civil Code Art. 1207).',
      },
      {
        term: 'pro rata',
        meaning: 'In proportion',
        use: 'Proportionate sharing of a debt or loss, as in a presumed joint obligation or general partners\' subsidiary liability for firm contracts (Civil Code Arts. 1208, 1816).',
      },
      {
        term: 'damnum absque injuria',
        meaning: 'Damage without legal wrong',
        use: 'Loss resulting from the lawful exercise of another\'s right, which does not give rise to a claim for damages.',
      },
      {
        term: 'res ipsa loquitur',
        meaning: 'The thing speaks for itself',
        use: 'An evidentiary doctrine in quasi-delict cases inferring negligence when an injury would not ordinarily occur without lack of due care.',
      },
    ],
  },
  {
    id: 'contracts',
    title: 'Contracts',
    terms: [
      {
        term: 'pacta sunt servanda',
        meaning: 'Agreements must be kept',
        use: 'The principle that valid contracts have the force of law between the parties and must be complied with in good faith (Civil Code Art. 1159).',
      },
      {
        term: 'ab initio',
        meaning: 'From the beginning',
        use: 'Describes a void or inexistent contract that produces no legal effect from the very start and cannot be ratified (Civil Code Art. 1409).',
      },
      {
        term: 'in pari delicto',
        meaning: 'In equal fault',
        use: 'The rule that courts will leave both parties where it finds them and grant no relief when both are equally guilty in an illegal contract (Civil Code Arts. 1411, 1412).',
      },
      {
        term: 'quantum meruit',
        meaning: 'As much as deserved',
        use: 'Recovery of the reasonable value of services actually rendered when no valid contract sets the fee, preventing unjust enrichment.',
      },
      {
        term: 'bona fide',
        meaning: 'In good faith',
        use: 'Honest dealing without notice of a defect or prior claim, which protects an innocent purchaser for value in a double sale (Civil Code Art. 1544).',
      },
      {
        term: 'mala fide',
        meaning: 'In bad faith',
        use: 'Dishonest intent or knowledge of a prior right or defect, which defeats a buyer\'s claim in a double sale and expands liability for damages.',
      },
      {
        term: 'rebus sic stantibus',
        meaning: 'Things thus standing',
        use: 'The doctrine behind Civil Code Art. 1267 allowing release when an unforeseen change in circumstances makes performance manifestly beyond the parties\' contemplation.',
      },
      {
        term: 'ex contractu',
        meaning: 'Arising from a contract',
        use: 'Describes civil liability or a cause of action based directly on a contractual undertaking rather than on a tort or statute.',
      },
      {
        term: 'ex delicto',
        meaning: 'Arising from a crime',
        use: 'Describes civil liability arising from a criminal act or omission under Civil Code Art. 1161.',
      },
      {
        term: 'nudum pactum',
        meaning: 'Bare promise',
        use: 'A promise without a valid cause or consideration, which produces no binding contractual effect under Civil Code Art. 1352.',
      },
      {
        term: 'inter vivos',
        meaning: 'Between the living',
        use: 'A transfer or donation that takes effect during the lifetime of the parties rather than upon death.',
      },
      {
        term: 'mortis causa',
        meaning: 'By reason of death',
        use: 'A disposition that takes effect only upon the transferor\'s death and must follow the formalities of a will.',
      },
      {
        term: 'mutatis mutandis',
        meaning: 'With the necessary changes',
        use: 'Statutory shorthand applying rules from one provision to another with suitable adjustments, such as applying contract principles to special commercial laws.',
      },
    ],
  },
  {
    id: 'sales',
    title: 'Sales',
    terms: [
      {
        term: 'caveat emptor',
        meaning: 'Let the buyer beware',
        use: 'The rule that a buyer must inspect goods for visible defects, subject to the seller\'s statutory warranties against eviction and hidden defects (Civil Code Arts. 1547, 1561).',
      },
      {
        term: 'nemo dat quod non habet',
        meaning: 'No one can give what one does not have',
        use: 'The general rule that a buyer acquires no better title than the seller had, except in merchant stores, estoppel, or recording laws (Civil Code Art. 1505).',
      },
      {
        term: 'res perit domino',
        meaning: 'The thing perishes with the owner',
        use: 'The rule that the owner bears the risk of loss of a specific thing, so risk generally transfers to the buyer upon delivery (Civil Code Art. 1504).',
      },
      {
        term: 'pactum reservati dominii',
        meaning: 'Agreement reserving ownership',
        use: 'A valid clause in a contract to sell where the seller retains ownership until the buyer pays the full price (Civil Code Art. 1478).',
      },
      {
        term: 'emptio rei speratae',
        meaning: 'Sale of an expected thing',
        use: 'A sale of a future thing, such as an upcoming harvest, that is conditioned on the thing actually coming into existence (Civil Code Art. 1461).',
      },
      {
        term: 'emptio spei',
        meaning: 'Sale of a hope',
        use: 'A valid sale of a present hope or chance, such as a lottery ticket, where the buyer must pay even if the expected thing never materializes (Civil Code Art. 1461).',
      },
      {
        term: 'traditio',
        meaning: 'Delivery',
        use: 'Actual or constructive transfer of possession that passes ownership of the thing sold to the buyer (Civil Code Arts. 1477, 1496).',
      },
      {
        term: 'traditio longa manu',
        meaning: 'Delivery by the long hand',
        use: 'Constructive delivery of movable property made by pointing out the goods when they cannot be transferred immediately (Civil Code Art. 1499).',
      },
      {
        term: 'traditio brevi manu',
        meaning: 'Delivery by the short hand',
        use: 'Constructive delivery when the buyer already possesses the movable thing in another capacity, such as a lessee who buys the item (Civil Code Art. 1499).',
      },
      {
        term: 'constitutum possessorium',
        meaning: 'Agreement to hold possession',
        use: 'Constructive delivery where the seller stays in possession after the sale in a different capacity, such as a tenant (Civil Code Art. 1500).',
      },
      {
        term: 'actio redhibitoria',
        meaning: 'Action to return a defective thing',
        use: 'The buyer\'s remedy to cancel a sale and recover the price when the thing sold has a hidden defect (Civil Code Art. 1567).',
      },
      {
        term: 'actio quanti minoris',
        meaning: 'Action for how much less',
        use: 'The buyer\'s alternative remedy to keep the defective item and demand a proportionate reduction of the price (Civil Code Art. 1567).',
      },
      {
        term: 'in transitu',
        meaning: 'In transit',
        use: 'The period while goods are with a carrier during which an unpaid seller may stop delivery if the buyer becomes insolvent (Civil Code Art. 1530).',
      },
    ],
  },
  {
    id: 'credit-and-security',
    title: 'Credit and security',
    terms: [
      {
        term: 'pactum commissorium',
        meaning: 'Forfeiture agreement',
        use: 'A void stipulation letting a creditor automatically appropriate mortgaged or antichretic property upon default without foreclosure (Civil Code Arts. 2088, 2137).',
      },
      {
        term: 'commodatum',
        meaning: 'Gratuitous loan for use',
        use: 'A real contract where the lender delivers a non-consumable thing for free use and the borrower must return the exact same thing (Civil Code Art. 1933).',
      },
      {
        term: 'mutuum',
        meaning: 'Simple loan of consumables',
        use: 'A real contract where money or a consumable thing is delivered, transferring ownership to the borrower who must repay an equal amount of the same kind and quality (Civil Code Art. 1933).',
      },
      {
        term: 'precarium',
        meaning: 'Loan revocable at will',
        use: 'A form of commodatum where the bailor may demand return at any time because neither duration nor use was agreed, or use is merely tolerated (Civil Code Art. 1947).',
      },
      {
        term: 'depositum',
        meaning: 'Contract of deposit',
        use: 'A real contract perfected by delivery of a thing for the principal purpose of safekeeping and returning it on demand (Civil Code Art. 1962).',
      },
      {
        term: 'beneficium excussionis',
        meaning: 'Benefit of exhaustion',
        use: 'A guarantor\'s right to require the creditor to exhaust all of the debtor\'s property and legal remedies before collecting from the guarantor (Civil Code Art. 2058).',
      },
      {
        term: 'beneficium divisionis',
        meaning: 'Benefit of division',
        use: 'The right of co-guarantors of the same debt to answer only for their respective shares unless solidary liability was agreed (Civil Code Art. 2065).',
      },
      {
        term: 'accessorium sequitur principale',
        meaning: 'The accessory follows the principal',
        use: 'The rule that extinguishing the principal loan also extinguishes accessory security contracts such as a real estate mortgage, guaranty, or PPSA security interest.',
      },
    ],
  },
  {
    id: 'partnerships-and-corporations',
    title: 'Partnerships and corporations',
    terms: [
      {
        term: 'delectus personae',
        meaning: 'Choice of the person',
        use: 'The partnership principle based on mutual trust requiring all partners\' consent before a new partner can be admitted (Civil Code Art. 1804).',
      },
      {
        term: 'affectio societatis',
        meaning: 'Intent to form a partnership',
        use: 'The mutual intention of persons to join together in a business for profit, distinguishing a true partnership from mere co-ownership.',
      },
      {
        term: 'societas leonina',
        meaning: 'Lion\'s partnership',
        use: 'A void stipulation excluding one or more partners from any share in the profits or losses of the partnership (Civil Code Art. 1799).',
      },
      {
        term: 'ultra vires',
        meaning: 'Beyond the powers',
        use: 'A corporate act outside the express, implied, or incidental powers granted by the Revised Corporation Code and the articles of incorporation (RA 11232 Sec. 44).',
      },
      {
        term: 'intra vires',
        meaning: 'Within the powers',
        use: 'A corporate act that falls squarely within the powers conferred on the corporation by law and its charter.',
      },
      {
        term: 'de jure',
        meaning: 'By right of law',
        use: 'A corporation that has complied with all essential statutory requirements for incorporation and whose existence cannot be attacked even by the State.',
      },
      {
        term: 'de facto',
        meaning: 'In fact',
        use: 'A corporation formed in good faith under a valid law despite a minor defect, whose existence can be questioned only by the State in a quo warranto suit (RA 11232 Sec. 19).',
      },
      {
        term: 'alter ego',
        meaning: 'Other self',
        use: 'The instrumentality doctrine used to pierce the corporate veil when a corporation is merely a conduit of a stockholder to commit fraud or evade obligations.',
      },
      {
        term: 'quo warranto',
        meaning: 'By what authority',
        use: 'A direct proceeding brought by the Solicitor General to challenge a de facto corporation\'s right to exist or a person\'s claim to corporate office (RA 11232 Sec. 19).',
      },
      {
        term: 'quorum',
        meaning: 'Of whom',
        use: 'The minimum number of directors, stockholders, or cooperative members required by law or bylaws to validly conduct business at a meeting (RA 11232 Secs. 51, 52).',
      },
    ],
  },
  {
    id: 'special-business-laws',
    title: 'Insurance, banking, insolvency and competition',
    terms: [
      {
        term: 'uberrimae fidei',
        meaning: 'Of utmost good faith',
        use: 'The heightened duty of full disclosure in insurance contracts, making concealment of a material fact a ground for rescission (RA 10607 Sec. 26).',
      },
      {
        term: 'per se',
        meaning: 'By itself',
        use: 'Describes anti-competitive cartel acts like price fixing and bid rigging that are automatically illegal without proving market harm (RA 10667 Sec. 14(a)).',
      },
      {
        term: 'prima facie',
        meaning: 'At first sight',
        use: 'Evidence sufficient to establish a fact unless rebutted, such as check dishonor within 90 days plus failure to pay within 5 banking days under BP 22 Sec. 2.',
      },
      {
        term: 'malum prohibitum',
        meaning: 'Wrong because prohibited',
        use: 'A statutory offense punished regardless of criminal intent, such as issuing a worthless check under BP 22.',
      },
      {
        term: 'malum in se',
        meaning: 'Wrong in itself',
        use: 'An inherently wrongful offense requiring criminal intent, such as estafa by issuing a bouncing check to defraud.',
      },
      {
        term: 'ex parte',
        meaning: 'From one side only',
        use: 'A judicial application granted without prior notice to the affected party, such as a Court of Appeals freeze order or bank inquiry order under AMLA (RA 9160 Secs. 10, 11).',
      },
      {
        term: 'in rem',
        meaning: 'Against the thing',
        use: 'A proceeding directed against property itself and binding on the whole world, such as FRIA rehabilitation, liquidation, and AMLA civil forfeiture (RA 10142 Sec. 3; RA 9160 Sec. 12).',
      },
      {
        term: 'in personam',
        meaning: 'Against the person',
        use: 'A legal action brought against a specific individual or entity to enforce a personal obligation, binding only the parties to the case.',
      },
      {
        term: 'ipso facto',
        meaning: 'By the fact itself',
        use: 'An automatic legal result occurring without further order, such as an AMLA freeze order lifting automatically if no case is filed within the set period (RA 9160 Sec. 10).',
      },
      {
        term: 'pari passu',
        meaning: 'On equal footing',
        use: 'Equal and proportionate treatment among creditors of the same class when distributing assets of an insolvent debtor under FRIA.',
      },
    ],
  },
  {
    id: 'general-maxims-and-procedure',
    title: 'General legal maxims and procedure',
    terms: [
      {
        term: 'dura lex sed lex',
        meaning: 'The law is harsh, but it is the law',
        use: 'The rule that courts must apply a clear statute as written even when the outcome appears strict or burdensome.',
      },
      {
        term: 'ignorantia legis non excusat',
        meaning: 'Ignorance of the law excuses no one',
        use: 'The Civil Code Art. 3 rule that lack of knowledge of an effective law never excuses non-compliance.',
      },
      {
        term: 'ex post facto',
        meaning: 'After the fact',
        use: 'A prohibited retroactive criminal law that penalizes an act lawful when done or increases the penalty after commission (1987 Constitution Art. III Sec. 22).',
      },
      {
        term: 'stare decisis',
        meaning: 'To stand by things decided',
        use: 'The doctrine requiring courts to adhere to settled Supreme Court precedents on identical legal questions.',
      },
      {
        term: 'res judicata',
        meaning: 'A matter already judged',
        use: 'The rule preventing parties from relitigating a claim or issue already resolved by a final judgment on the merits.',
      },
      {
        term: 'ejusdem generis',
        meaning: 'Of the same kind',
        use: 'A canon of statutory construction limiting general catch-all words to items of the same class as the specific words preceding them.',
      },
      {
        term: 'expressio unius est exclusio alterius',
        meaning: 'Express mention of one excludes others',
        use: 'A rule of interpretation treating a specific statutory list, such as the exceptions to bank secrecy under RA 1405, as exclusive.',
      },
      {
        term: 'a quo',
        meaning: 'From which',
        use: 'Identifies the lower court or agency whose decision is being appealed to a higher court.',
      },
      {
        term: 'ad hoc',
        meaning: 'For this purpose',
        use: 'Formed or designated for a single specific task, such as an ad hoc corporate committee or special board body.',
      },
      {
        term: 'in dubio pro labore',
        meaning: 'When in doubt, in favor of labor',
        use: 'The Labor Code Art. 4 rule resolving all doubts in interpreting labor laws and employment contracts in favor of the employee.',
      },
    ],
  },
  {
    id: 'spanish-and-french-civil-code-terms',
    title: 'Spanish and French terms in Philippine civil law',
    terms: [
      {
        term: 'dacion en pago',
        meaning: 'Giving in payment (Spanish)',
        use: 'A special form of payment where property is transferred to the creditor to extinguish a money debt, governed by the law on sales (Civil Code Art. 1245).',
      },
      {
        term: 'pacto de retro',
        meaning: 'Agreement to buy back (Spanish)',
        use: 'A sale with conventional redemption where the seller reserves the right to repurchase the property within the agreed or statutory period (Civil Code Art. 1601).',
      },
      {
        term: 'cuerpo cierto',
        meaning: 'Specific body or lump-sum parcel (Spanish)',
        use: 'A real estate sale for a lump sum rather than by area rate, where no price adjustment applies for shortage or excess if the stated boundaries are delivered (Civil Code Art. 1542).',
      },
      {
        term: 'dolo',
        meaning: 'Fraud or deceit (Spanish; Latin dolus)',
        use: 'Intentional evasion of a normal obligation or deceit inducing consent, liability for which cannot be waived in advance (Civil Code Arts. 1171, 1338).',
      },
      {
        term: 'dolo causante',
        meaning: 'Causal fraud (Spanish)',
        use: 'Serious deceit without which the other party would not have consented to the contract, making the contract voidable (Civil Code Art. 1338).',
      },
      {
        term: 'dolo incidente',
        meaning: 'Incidental fraud (Spanish)',
        use: 'Deceit that does not induce consent itself, leaving the contract valid and making the guilty party liable only for damages (Civil Code Art. 1344).',
      },
      {
        term: 'expromision',
        meaning: 'Debtor substitution initiated by a third party (Spanish)',
        use: 'Novation where a third person assumes the debt with the creditor\'s consent even without the original debtor\'s knowledge or agreement (Civil Code Art. 1293).',
      },
      {
        term: 'delegacion',
        meaning: 'Debtor substitution proposed by the debtor (Spanish)',
        use: 'Novation where the original debtor proposes a new debtor to the creditor and all three parties agree (Civil Code Art. 1295).',
      },
      {
        term: 'force majeure',
        meaning: 'Superior force (French)',
        use: 'An irresistible external event such as a typhoon or war that generally excuses a debtor from liability for loss of a specific thing (Civil Code Art. 1174).',
      },
      {
        term: 'stipulation pour autrui',
        meaning: 'Stipulation for another (French)',
        use: 'A contractual clause clearly conferring a benefit on a third person, who may demand fulfillment if accepted before revocation (Civil Code Art. 1311).',
      },
    ],
  },
];
