import type { LawGroup } from '../types';

export const CIVIL_RULES: LawGroup[] = [
  {
    id: 'obligations',
    topic: 'Law on Obligations (Civil Code Arts. 1156–1304)',
    rules: [
      {
        rule: 'A debtor is in legal delay only after the creditor demands performance, in or out of court.',
        exceptions: [
          'The obligation or the law says demand is not needed.',
          'The time of performance was a controlling motive for the contract.',
          'Demand would be useless, as when the debtor made performance impossible.',
          'In reciprocal obligations due at the same time, one party’s performance puts the other in delay.',
        ],
        basis: 'Civil Code Art. 1169',
      },
      {
        rule: 'No one is liable for a fortuitous event, meaning one that could not be foreseen or avoided.',
        exceptions: [
          'The debtor is already in delay.',
          'The debtor promised the same thing to two or more persons with different interests.',
          'The debt of a determinate thing comes from a crime, unless the creditor unjustly refused the thing when offered.',
          'The parties agreed that the debtor is liable even for fortuitous events.',
          'The nature of the obligation requires the assumption of risk.',
          'The thing due is generic, because a genus never perishes.',
        ],
        basis: 'Civil Code Arts. 1165, 1174, 1262–1268',
      },
      {
        rule: 'In reciprocal obligations, the injured party may choose rescission instead of fulfillment, with damages in either case.',
        exceptions: [
          'The breach is only slight or casual.',
          'The court finds just cause to give the other party a period to perform.',
          'The thing is already with a third person who acquired it in good faith.',
        ],
        basis: 'Civil Code Art. 1191',
      },
      {
        rule: 'When there are two or more debtors or creditors, the obligation is presumed joint, so each is bound only for their share.',
        exceptions: [
          'The obligation expressly states solidarity.',
          'The law requires solidarity, as with partners liable for a partnership tort.',
          'The nature of the obligation requires solidarity.',
        ],
        basis: 'Civil Code Arts. 1207, 1208',
      },
      {
        rule: 'The creditor does not have to accept payment from a third person.',
        exceptions: [
          'The parties agreed that a third person may pay.',
          'The third person has an interest in the obligation, such as a guarantor or co-debtor.',
        ],
        basis: 'Civil Code Art. 1236',
      },
      {
        rule: 'A money debt is paid only with Philippine legal tender, which the creditor must accept.',
        exceptions: [
          'The parties agreed on payment in another currency.',
          'A check or promissory note counts as payment once it is cashed.',
          'A check or promissory note also counts as payment if it loses value through the creditor’s fault.',
          'The creditor may refuse ₱1 to ₱20 coins above ₱2,000, or sentimo coins above ₱200, in one transaction.',
        ],
        basis: 'Civil Code Art. 1249; RA 8183 Sec. 1; BSP Circular No. 1162 (2022)',
      },
      {
        rule: 'Consignation works as payment only after a valid tender of payment that the creditor unjustly refused.',
        exceptions: [
          'The creditor is absent or unknown, or does not appear at the place of payment.',
          'The creditor is incapacitated to receive payment when it is due.',
          'The creditor refuses to give a receipt without just cause.',
          'Two or more persons claim the same right to collect.',
          'The title of the obligation has been lost.',
        ],
        basis: 'Civil Code Art. 1256',
      },
      {
        rule: 'When two persons owe each other money that is due and liquidated, the debts cancel automatically up to the smaller amount.',
        exceptions: [
          'One debt arises from a deposit or from the duties of a depositary or a borrower in commodatum.',
          'One claim is for future support due by gratuitous title.',
          'One debt is civil liability arising from a crime.',
        ],
        basis: 'Civil Code Arts. 1287, 1288, 1290',
      },
      {
        rule: 'Novation is never presumed, so a later agreement does not extinguish the old obligation.',
        exceptions: [
          'The new agreement clearly declares that it replaces the old one.',
          'The old and new obligations are incompatible on every point.',
        ],
        basis: 'Civil Code Art. 1292',
      },
      {
        rule: 'A penalty clause takes the place of damages and interest when the debtor fails to perform.',
        exceptions: [
          'The parties agreed that damages or interest are due on top of the penalty.',
          'The debtor refuses to pay the penalty.',
          'The debtor is guilty of fraud in performing the obligation.',
        ],
        basis: 'Civil Code Art. 1226',
      },
    ],
    requisites: [
      {
        what: 'Valid tender of payment and consignation',
        items: [
          'There is a valid debt that is already due.',
          'The creditor unjustly refused a valid tender, or a case that excuses tender applies.',
          'Interested persons were notified before the consignation.',
          'The thing or sum due was deposited with the court.',
          'Interested persons were notified again after the deposit.',
        ],
        note: 'If any step is missing, the consignation is ineffective and the debt remains.',
        basis: 'Civil Code Arts. 1256–1258',
      },
      {
        what: 'Dation in payment (dacion en pago)',
        items: [
          'There is a money debt.',
          'The debtor transfers ownership of property to the creditor.',
          'The creditor consents to the transfer.',
          'The transfer is meant to satisfy the money debt.',
        ],
        note: 'It extinguishes the debt only up to the property’s value, unless the parties agree that it covers the whole debt.',
        basis: 'Civil Code Art. 1245',
      },
      {
        what: 'Legal compensation',
        items: [
          'Each party is a principal debtor and a principal creditor of the other.',
          'Both debts are money, or consumable things of the same kind and stated quality.',
          'Both debts are due.',
          'Both debts are liquidated and demandable.',
          'Neither debt is under a retention or dispute started by a third person and made known to the debtor in due time.',
        ],
        note: 'If a requisite is missing, the parties may still agree to compensate debts that are not yet due.',
        basis: 'Civil Code Arts. 1279, 1282, 1290',
      },
      {
        what: 'Valid novation',
        items: [
          'There is a previous valid obligation.',
          'All the parties agree to a new contract.',
          'The old obligation is extinguished.',
          'The new obligation is valid.',
        ],
        note: 'If the old obligation is void, the novation is also void.',
        basis: 'Civil Code Arts. 1291, 1292, 1298',
      },
      {
        what: 'Condonation or remission of debt',
        items: [
          'The remission is gratuitous.',
          'The obligation is demandable.',
          'The debtor accepts the remission.',
          'The parties have legal capacity.',
          'The remission is not inofficious.',
          'If express, it follows the form of a donation.',
        ],
        note: 'A creditor who voluntarily gives the debtor the private document proving the debt impliedly waives the right to sue.',
        basis: 'Civil Code Arts. 1270, 1271',
      },
      {
        what: 'Exemption from liability due to a fortuitous event',
        items: [
          'The cause of the breach is independent of the debtor’s will.',
          'The event could not be foreseen or, if foreseen, could not be avoided.',
          'The event makes it impossible to perform in a normal manner.',
          'The debtor did not take part in or worsen the creditor’s injury.',
        ],
        note: 'A debtor whose negligence contributed to the loss is still liable.',
        basis: 'Civil Code Art. 1174',
      },
    ],
  },

  {
    id: 'contracts',
    topic: 'Law on Contracts (Civil Code Arts. 1305–1422)',
    rules: [
      {
        rule: 'A contract is perfected by mere consent.',
        exceptions: [
          'Real contracts, such as deposit, commodatum, and mutuum, are perfected only on delivery.',
          'Solemn contracts, such as a donation of land, need the form required by law to be valid.',
        ],
        basis: 'Civil Code Arts. 1315, 1316, 1934',
      },
      {
        rule: 'A contract binds only the parties, their heirs, and their assigns.',
        exceptions: [
          'Heirs are not bound if the right or obligation cannot be passed on by its nature, by agreement, or by law.',
          'A third person may enforce a stipulation in their favor (pour autrui) if they accept it before it is revoked.',
          'A contract creating a real right binds third persons who possess the thing, subject to land registration laws.',
          'Creditors may attack contracts meant to defraud them.',
          'A third person who induces a party to break the contract is liable for damages.',
        ],
        basis: 'Civil Code Arts. 1311–1314',
      },
      {
        rule: 'A contract is binding in whatever form it is made, as long as the essential requisites are present.',
        exceptions: [
          'The law requires a certain form for the contract to be valid.',
          'The law requires a writing for the contract to be enforceable, as in the Statute of Frauds.',
        ],
        basis: 'Civil Code Arts. 1356, 1403',
      },
      {
        rule: 'An oral contract covered by the Statute of Frauds cannot be enforced in court.',
        exceptions: [
          'The contract has been fully or partly performed.',
          'The other party did not object to oral evidence of the contract.',
          'The other party accepted benefits under the contract.',
        ],
        basis: 'Civil Code Arts. 1403(2), 1405',
      },
      {
        rule: 'An offeror who gives a period to accept may still withdraw the offer before acceptance by communicating the withdrawal.',
        exceptions: [
          'The option is supported by its own consideration, paid or promised (option contract).',
        ],
        basis: 'Civil Code Art. 1324',
      },
      {
        rule: 'A party may ask for reformation when, by mistake, fraud, inequitable conduct, or accident, the document does not show the true agreement.',
        exceptions: [
          'The document is a simple donation between living persons with no condition.',
          'The document is a will.',
          'The real agreement is void.',
          'The party has already sued to enforce the document.',
        ],
        basis: 'Civil Code Arts. 1359, 1366, 1367',
      },
      {
        rule: 'When both parties are at fault in an illegal contract, neither may recover what they gave or demand performance (in pari delicto).',
        exceptions: [
          'A party repudiates the contract before its illegal purpose is achieved or a third person is harmed, and public interest favors recovery.',
          'A party is incapable of giving consent and justice demands recovery.',
          'The contract is merely prohibited, the law protects the plaintiff, and recovery enhances public policy.',
          'A buyer may recover what they paid above a legal maximum price.',
          'A worker may recover overtime pay or a minimum wage deficiency.',
        ],
        basis: 'Civil Code Arts. 1411, 1412, 1414–1419',
      },
      {
        rule: 'A party who suffers damage from a rescissible contract may have it rescinded.',
        exceptions: [
          'The party has another legal way to repair the damage.',
          'The party cannot return what they must give back.',
          'The thing is legally with a third person who did not act in bad faith.',
          'The four-year period to sue has passed.',
        ],
        basis: 'Civil Code Arts. 1383, 1385, 1389',
      },
      {
        rule: 'A party whose consent was defective may have a voidable contract annulled in court.',
        exceptions: [
          'The contract has been ratified.',
          'The four-year period to sue has passed.',
          'The thing was lost through the fraud or fault of the party asking for annulment.',
        ],
        basis: 'Civil Code Arts. 1390–1392, 1401',
      },
      {
        rule: 'A void contract cannot be enforced or ratified, and the action to declare it void does not prescribe.',
        exceptions: [
          'If an illegal contract is divisible, its legal terms may still be enforced.',
        ],
        basis: 'Civil Code Arts. 1409, 1410, 1420',
      },
    ],
    requisites: [
      {
        what: 'Essential elements of a valid contract',
        items: [
          'Consent of the contracting parties.',
          'Object certain, which is the subject matter of the contract.',
          'Cause of the obligation.',
        ],
        note: 'A contract that lacks any of these is void.',
        basis: 'Civil Code Arts. 1318, 1409',
      },
      {
        what: 'Valid stipulation pour autrui',
        items: [
          'There is a stipulation in favor of a third person.',
          'The stipulation is only part of the contract, not the whole.',
          'The parties clearly and deliberately gave the favor, not a mere incidental benefit.',
          'Neither party represents or is authorized by the third person.',
          'The third person tells the obligor that they accept before it is revoked.',
        ],
        note: 'If it is revoked before acceptance is communicated, the third person gets no right.',
        basis: 'Civil Code Art. 1311',
      },
      {
        what: 'Reformation of an instrument',
        items: [
          'There was a meeting of the minds.',
          'The document does not show the parties’ true intention.',
          'The cause is mistake, fraud, inequitable conduct, or accident.',
        ],
        note: 'If mistake, fraud, inequitable conduct, or accident prevented a meeting of the minds, the remedy is annulment.',
        basis: 'Civil Code Art. 1359',
      },
      {
        what: 'Causal fraud (dolo causante) that makes a contract voidable',
        items: [
          'One party used insidious words or machinations on the other.',
          'The fraud induced the other party to enter into the contract.',
          'The fraud was serious.',
          'The fraud was not used by both parties.',
        ],
        note: 'Incidental fraud (dolo incidente) only makes the guilty party liable for damages.',
        basis: 'Civil Code Arts. 1338, 1344',
      },
      {
        what: 'Contracts covered by the Statute of Frauds',
        items: [
          'An agreement that by its terms is not to be performed within a year from its making.',
          'A special promise to answer for the debt, default, or miscarriage of another.',
          'An agreement in consideration of marriage, other than a mutual promise to marry.',
          'A sale of goods, chattels, or things in action for ₱500 or more, unless the buyer accepts and receives part or pays part.',
          'A lease for more than one year, or a sale of real property or an interest in it.',
          'A representation as to the credit of a third person.',
        ],
        note: 'These need a writing signed by the party charged; without it, they are unenforceable, not void.',
        basis: 'Civil Code Art. 1403(2)',
      },
      {
        what: 'Rescission of a contract in fraud of creditors (accion pauliana)',
        items: [
          'The creditor’s claim existed before the transfer, even if it became due later.',
          'The debtor later made a contract giving a benefit to a third person.',
          'The creditor has no other legal way to collect.',
          'The transfer was made in fraud of the creditor.',
          'If the third person paid for the property, they took part in the fraud.',
        ],
        note: 'If the property is already with a buyer in good faith, the creditor may only claim damages from the one who caused the loss.',
        basis: 'Civil Code Arts. 1381(3), 1383, 1385',
      },
      {
        what: 'Ratification of a voidable contract',
        items: [
          'The contract is voidable because of incapacity or defective consent.',
          'The ratifying party knows why the contract is voidable.',
          'The cause of the defect has ceased.',
          'The injured party expressly or impliedly waives the right to annul.',
        ],
        note: 'A guardian may ratify for an incapacitated person, and the other party’s consent is not needed.',
        basis: 'Civil Code Arts. 1390, 1393–1395',
      },
    ],
  },

  {
    id: 'sales',
    topic: 'Law on Sales (Civil Code, Recto & Maceda Laws)',
    rules: [
      {
        rule: 'Ownership of the thing sold passes to the buyer on actual or constructive delivery.',
        exceptions: [
          'The parties agreed that ownership passes only on full payment.',
          'In a sale on approval or trial, ownership passes only when the buyer approves or keeps the goods past the allowed time.',
          'The bill of lading makes the goods deliverable to the seller or the seller’s order.',
        ],
        basis: 'Civil Code Arts. 1477, 1478, 1502–1503',
      },
      {
        rule: 'The owner bears the risk of loss, so risk passes to the buyer only when ownership does (res perit domino).',
        exceptions: [
          'The parties agreed otherwise.',
          'The goods were delivered and the seller kept ownership only as security, so the buyer bears the risk.',
          'Delivery was delayed by one party’s fault, so that party bears the risk.',
        ],
        basis: 'Civil Code Art. 1504',
      },
      {
        rule: 'A buyer from a seller who is not the owner and has no authority gets no better title than the seller had (nemo dat quod non habet).',
        exceptions: [
          'The owner’s conduct bars them from denying the seller’s authority (estoppel).',
          'A factors’ act, recording law, or other law lets the apparent owner sell as the true owner.',
          'The sale is made under a statutory power of sale or a court order.',
          'The goods were bought in a merchant’s store, fair, or market under the Code of Commerce and special laws.',
        ],
        basis: 'Civil Code Art. 1505',
      },
      {
        rule: 'The seller answers for eviction even if the contract does not mention it.',
        exceptions: [
          'The seller is in good faith and the buyer waived the warranty knowing and accepting the risk of eviction.',
          'The seller is a sheriff, auctioneer, mortgagee, or other person selling by authority in fact or law.',
          'The buyer did not have the seller summoned in the eviction suit.',
        ],
        basis: 'Civil Code Arts. 1547–1548, 1553–1554, 1558',
      },
      {
        rule: 'The seller answers for hidden defects that make the thing unfit for its use, even if the seller did not know of them.',
        exceptions: [
          'The defect is patent or visible.',
          'The buyer is an expert who should have known of the defect.',
          'The parties waived the warranty and the seller did not know of the defect.',
          'In a judicial sale, the judgment debtor is not liable for damages.',
        ],
        basis: 'Civil Code Arts. 1561, 1566, 1570',
      },
      {
        rule: 'In an installment sale of personal property, the seller may collect the unpaid price from a buyer in default (Recto Law).',
        exceptions: [
          'The seller chose to cancel the sale after the buyer missed two or more installments.',
          'The seller foreclosed on the thing sold after two or more missed installments, even if the parties agreed otherwise.',
        ],
        basis: 'Civil Code Art. 1484',
      },
      {
        rule: 'Buyers of real estate on installment get a grace period and a cash surrender value if the sale is cancelled (Maceda Law).',
        exceptions: [
          'The sale is of an industrial lot.',
          'The sale is of a commercial building.',
          'The sale is to a tenant under the agrarian reform code (RA 3844).',
          'A buyer who paid less than two years of installments gets the grace period but no cash surrender value.',
        ],
        basis: 'RA 6552 Secs. 3, 4',
      },
      {
        rule: 'In a sale with right to repurchase (pacto de retro), the seller has four years from the contract date to repurchase.',
        exceptions: [
          'The parties agreed on a different period, which cannot exceed ten years.',
          'The seller may still repurchase within 30 days from a final judgment that the contract was a true sale with right to repurchase.',
        ],
        basis: 'Civil Code Art. 1606',
      },
      {
        rule: 'An unpaid seller who still has the goods may keep them until the price is paid or tendered.',
        exceptions: [
          'The goods were sold on credit and the term has not expired, unless the buyer is insolvent.',
          'The seller gave the goods to a carrier for the buyer without reserving ownership or possession.',
          'The buyer or their agent lawfully got possession of the goods.',
          'The seller waived the lien.',
        ],
        basis: 'Civil Code Arts. 1527, 1529',
      },
    ],
    requisites: [
      {
        what: 'Essential elements of a contract of sale',
        items: [
          'Consent to transfer ownership in exchange for the price.',
          'A licit subject matter that is determinate or determinable.',
          'A price certain in money or its equivalent.',
        ],
        note: 'If the price is simulated, the sale is void, but it may be shown to be a donation or another contract.',
        basis: 'Civil Code Arts. 1458–1460, 1471',
      },
      {
        what: 'Application of the double sale rule',
        items: [
          'There are two or more valid sales.',
          'The sales cover exactly the same thing.',
          'The buyers have conflicting interests.',
          'The buyers bought from the same seller.',
        ],
        note: 'In good faith, the first possessor wins for movables; for immovables, the first to register, then first possessor, then oldest title.',
        basis: 'Civil Code Art. 1544',
      },
      {
        what: 'Enforcement of warranty against eviction',
        items: [
          'The buyer loses all or part of the thing bought.',
          'The loss is by final judgment.',
          'The judgment is based on a right prior to the sale or an act of the seller.',
          'The seller was summoned in the eviction suit at the buyer’s request.',
          'The buyer did not validly waive the warranty.',
        ],
        note: 'The buyer does not need to appeal the judgment to hold the seller liable.',
        basis: 'Civil Code Arts. 1548–1549, 1554, 1558',
      },
      {
        what: 'Cases where a sale is presumed to be an equitable mortgage',
        items: [
          'The price of a sale with right to repurchase is unusually inadequate.',
          'The seller stays in possession as lessee or otherwise.',
          'The period to repurchase is extended or renewed by another document upon or after its expiration.',
          'The buyer keeps part of the price.',
          'The seller agrees to pay the taxes on the thing sold.',
          'The facts fairly show that the real intention is to secure a debt or other obligation.',
        ],
        note: 'Any one of these is enough, and the seller may ask for reformation.',
        basis: 'Civil Code Arts. 1602, 1604–1605',
      },
      {
        what: 'Valid cancellation under the Maceda Law',
        items: [
          'A buyer who paid at least two years gets one month of grace per year paid, usable once every five years.',
          'A buyer who paid less than two years gets a grace period of at least 60 days from the due date.',
          'After the grace period, the seller sends a notarial notice of cancellation or demand for rescission.',
          'Thirty days pass from the buyer’s receipt of the notice.',
          'If at least two years were paid, the seller pays the full cash surrender value.',
        ],
        note: 'The cash surrender value is 50% of total payments, plus 5% a year after five years of installments, up to 90%.',
        basis: 'RA 6552 Secs. 3, 4',
      },
      {
        what: 'Legal redemption by a co-owner or adjoining owner',
        items: [
          'A co-owner’s share or the adjoining land is transferred to a third person by sale or another onerous transaction.',
          'The redemptioner is a co-owner, or an adjoining owner who qualifies under Art. 1621 or 1622.',
          'The right is used within 30 days from the seller’s written notice.',
          'The redemptioner pays or tenders the redemption price.',
        ],
        note: 'A co-owner’s right to redeem is preferred over that of an adjoining owner.',
        basis: 'Civil Code Arts. 1619–1623',
      },
    ],
  },

  {
    id: 'credit-transactions-ppsa',
    topic: 'Credit Transactions & PPSA (Real Mortgage, Antichresis, RA 11057)',
    rules: [
      {
        rule: 'A creditor cannot take ownership of the collateral just because the debtor defaults (pactum commissorium).',
        exceptions: [
          'The debtor voluntarily transfers the property to the creditor as payment after default.',
          'For movables, the creditor may keep the collateral after default by following the PPSA retention process.',
        ],
        basis: 'Civil Code Arts. 2088, 2137; RA 11057 Sec. 54',
      },
      {
        rule: 'A real estate mortgage is indivisible, so paying part of the debt does not release part of the property.',
        exceptions: [
          'Several properties are mortgaged and each one secures only a fixed part of the debt.',
        ],
        basis: 'Civil Code Art. 2089',
      },
      {
        rule: 'An unrecorded real estate mortgage binds only the parties to it.',
        exceptions: [
          'It also binds a third person who actually knew of it, because actual knowledge is equal to registration.',
        ],
        basis: 'Civil Code Art. 2125',
      },
      {
        rule: 'Under the PPSA, priority over the same collateral goes to the first to register a notice or perfect by other means.',
        exceptions: [
          'A purchase money security interest in equipment or consumer goods wins if registered within three business days after the grantor gets possession.',
          'A purchase money security interest in inventory, livestock, or intellectual property wins if perfected on time with prior written notice.',
          'In a deposit account or investment property, a control agreement beats registration.',
          'A person who serviced the goods in the ordinary course of business and still holds them has priority until paid.',
        ],
        basis: 'RA 11057 Secs. 17, 18, 20, 23',
      },
      {
        rule: 'After foreclosure of a real estate mortgage or sale of PPSA collateral, the debtor still owes any deficiency.',
        exceptions: [
          'The parties to a PPSA security agreement agreed otherwise.',
          'The seller foreclosed on personal property sold on installment (Recto Law).',
          'The creditor of a deceased debtor relied on the mortgage alone instead of claiming against the estate.',
        ],
        basis: 'RA 11057 Sec. 52(b); Civil Code Art. 1484; Rules of Court, Rule 86 Sec. 7',
      },
      {
        rule: 'After default, a PPSA creditor may take the collateral without going to court if the security agreement says so.',
        exceptions: [
          'Taking it would breach the peace, such as by entering the grantor’s home without permission, so a court order is needed.',
        ],
        basis: 'RA 11057 Sec. 47',
      },
      {
        rule: 'A guarantor cannot be made to pay until the creditor has exhausted the debtor’s property and legal remedies (excussion).',
        exceptions: [
          'The guarantor expressly gave up this benefit.',
          'The guarantor is solidarily bound with the debtor.',
          'The debtor is insolvent.',
          'The debtor has absconded or cannot be sued in the Philippines, unless they left a manager or representative.',
          'It may be presumed that execution on the debtor’s property would not satisfy the debt.',
        ],
        basis: 'Civil Code Arts. 2058, 2059',
      },
      {
        rule: 'After extrajudicial foreclosure, the mortgagor may redeem the land within one year from registration of the certificate of sale.',
        exceptions: [
          'If a bank forecloses on a juridical person, redemption ends on registration of the sale or three months after foreclosure, whichever is earlier.',
        ],
        basis: 'Act No. 3135 Sec. 6; RA 8791 Sec. 47',
      },
    ],
    requisites: [
      {
        what: 'Essential requisites of a real estate mortgage',
        items: [
          'It secures a principal obligation.',
          'The mortgagor is the absolute owner of the property.',
          'The mortgagor has free disposal of the property or is legally authorized to mortgage it.',
          'The object is an immovable or an alienable real right over an immovable.',
        ],
        note: 'The PPSA repealed Art. 2085 only for movables, so it still governs real estate mortgages.',
        basis: 'Civil Code Arts. 2085, 2124; RA 11057 IRR Sec. 9.01',
      },
      {
        what: 'Creation and perfection of a PPSA security interest',
        items: [
          'There is a written security agreement signed by the parties.',
          'The agreement reasonably identifies the collateral.',
          'The grantor has rights in the collateral or the power to encumber it.',
          'The creditor perfects the interest by registering a notice, or by possession or control where allowed.',
        ],
        note: 'Without perfection, the security interest binds the parties but not third persons.',
        basis: 'RA 11057 Secs. 5–7, 11–12; IRR Sec. 4.02',
      },
      {
        what: 'Keeping PPSA collateral as payment after default',
        items: [
          'The debtor is in default.',
          'The creditor sends a proposal to the debtor, the grantor, and other creditors or claimants entitled to it.',
          'For full satisfaction, the creditor gets no written objection from any recipient within 20 days after sending.',
          'For partial satisfaction, the creditor gets every recipient’s written consent within 20 days after sending.',
        ],
        note: 'If these are not met, the creditor cannot keep the collateral as payment but may still dispose of it.',
        basis: 'RA 11057 Secs. 49, 54',
      },
      {
        what: 'Valid contract of antichresis',
        items: [
          'There is a principal obligation to secure.',
          'The creditor gets the right to receive the fruits of an immovable.',
          'The creditor must apply the fruits to any interest first, then to the principal.',
          'The amounts of the principal and the interest are stated in writing.',
        ],
        note: 'If the amounts are not in writing, the antichresis is void.',
        basis: 'Civil Code Arts. 2132, 2134',
      },
      {
        what: 'Priority of a purchase money security interest (PMSI)',
        items: [
          'The interest secures the price of the collateral, or credit used to acquire it.',
          'For equipment or consumer goods, a notice is registered within three business days after the grantor gets possession.',
          'For inventory, livestock, or intellectual property, the PMSI is perfected when the grantor gets possession or acquires the rights.',
          'For those same assets, holders of conflicting perfected interests get written notice before that time.',
        ],
        note: 'If these rules are missed, the ordinary priority rules apply.',
        basis: 'RA 11057 Secs. 3(g), 17, 23',
      },
      {
        what: 'Valid and enforceable contract of guaranty',
        items: [
          'There is a principal obligation that is valid, voidable, unenforceable, or natural.',
          'The guaranty is express, because it is never presumed.',
          'The guaranty is in writing to be enforceable under the Statute of Frauds.',
        ],
        note: 'A person who is solidarily bound with the debtor is a surety, not a guarantor.',
        basis: 'Civil Code Arts. 1403(2), 2047, 2052–2055',
      },
    ],
  },

  {
    id: 'partnerships',
    topic: 'Law on Partnerships (Civil Code Arts. 1767–1867)',
    rules: [
      {
        rule: 'A partnership may be formed in any form, even orally.',
        exceptions: [
          'If real rights are contributed, a public instrument is needed.',
          'If immovable property is contributed, a public instrument with a signed inventory is needed.',
          'A limited partnership needs a sworn certificate filed with the SEC.',
        ],
        basis: 'Civil Code Arts. 1771, 1773, 1844',
      },
      {
        rule: 'A person who receives a share of the profits of a business is presumed to be a partner.',
        exceptions: [
          'The share is payment of a debt, by installments or otherwise.',
          'The share is wages of an employee or rent to a landlord.',
          'The share is an annuity to a widow or representative of a deceased partner.',
          'The share is interest on a loan, even if it varies with the profits.',
          'The share is payment for the sale of goodwill or other property.',
        ],
        basis: 'Civil Code Art. 1769(4)',
      },
      {
        rule: 'Partners share losses as agreed, or else by their profit-sharing ratio, or if there is none, by their contributions.',
        exceptions: [
          'Without an agreement on sharing, an industrial partner does not share in the losses.',
          'An agreement that excludes a capitalist partner from profits or losses is void.',
          'The partners cannot leave the sharing to be decided by one of them.',
        ],
        basis: 'Civil Code Arts. 1797–1799',
      },
      {
        rule: 'General partners, even industrial ones, are liable pro rata for partnership contracts, and only after partnership assets are exhausted.',
        exceptions: [
          'Partners are solidarily liable for wrongful acts in the ordinary course of business and misuse of third persons’ money or property.',
          'A new partner’s liability for old debts is paid only from partnership property, unless agreed otherwise.',
        ],
        basis: 'Civil Code Arts. 1816, 1822–1824, 1826',
      },
      {
        rule: 'An industrial partner cannot do business for themselves, and a capitalist partner cannot compete with the partnership.',
        exceptions: [
          'The partnership expressly allows the industrial partner to do so.',
          'The partners agreed that the capitalist partner may compete.',
        ],
        basis: 'Civil Code Arts. 1789, 1808',
      },
      {
        rule: 'A partner cannot personally use, assign, or lose to creditors their right in specific partnership property.',
        exceptions: [
          'The other partners consent to the personal use.',
          'All the partners assign their rights in the same property.',
          'The property is attached for a claim against the partnership.',
        ],
        basis: 'Civil Code Art. 1811',
      },
      {
        rule: 'Dissolution ends every partner’s authority to act for the partnership.',
        exceptions: [
          'A partner may still do acts needed to wind up or to finish pending transactions.',
          'A partner may still bind the partnership to a past creditor who had no knowledge or notice of the dissolution.',
          'The same applies to others who knew of the partnership but not its dissolution, if it was not advertised in a newspaper.',
        ],
        basis: 'Civil Code Arts. 1832, 1834',
      },
      {
        rule: 'A limited partner is not liable for partnership debts beyond their contribution.',
        exceptions: [
          'The limited partner takes part in the control of the business.',
          'Their surname is wrongly used in the partnership name and the creditor did not know they were not a general partner.',
          'They knew of a false statement in the certificate and someone suffered loss by relying on it.',
          'They are also a general partner.',
        ],
        basis: 'Civil Code Arts. 1843, 1846–1848, 1853',
      },
    ],
    requisites: [
      {
        what: 'Essential elements of a contract of partnership',
        items: [
          'There is a valid contract between two or more persons with legal capacity.',
          'They contribute money, property, or industry to a common fund.',
          'The object is lawful and for the partners’ common benefit.',
          'They intend to divide the profits among themselves, or to practice a profession together.',
        ],
        note: 'Capital of ₱3,000 or more calls for a public instrument recorded with the SEC, but the partnership exists even without it.',
        basis: 'Civil Code Arts. 1767–1768, 1770, 1772',
      },
      {
        what: 'Valid partnership with a contribution of immovable property',
        items: [
          'The contract is in a public instrument.',
          'An inventory of the immovable property is made.',
          'The parties sign the inventory.',
          'The inventory is attached to the public instrument.',
        ],
        note: 'Without the signed and attached inventory, the partnership contract is void.',
        basis: 'Civil Code Arts. 1771, 1773',
      },
      {
        what: 'Formation of a limited partnership',
        items: [
          'There is at least one general partner and at least one limited partner.',
          'The limited partner contributes cash or property, not services.',
          'The partners sign and swear to a certificate with the details in Art. 1844.',
          'The certificate is filed with the SEC.',
        ],
        note: 'Without substantial compliance in good faith, it is treated as a general partnership as to third persons.',
        basis: 'Civil Code Arts. 1843–1845',
      },
      {
        what: 'Liability as a partner by estoppel',
        items: [
          'A person represents themselves, or lets another represent them, as a partner.',
          'A third person relies on the representation.',
          'The third person gives credit to the actual or apparent partnership because of it.',
        ],
        note: 'An existing partnership is liable only if all its partners consented to the representation.',
        basis: 'Civil Code Art. 1825',
      },
      {
        what: 'Property rights of a partner',
        items: [
          'Their rights in specific partnership property.',
          'Their interest in the partnership, meaning their share of the profits and surplus.',
          'Their right to take part in management.',
        ],
        note: 'A partner’s personal creditor may ask the court to charge only the partner’s interest in the partnership.',
        basis: 'Civil Code Arts. 1810, 1812, 1814',
      },
      {
        what: 'Order of payment in winding up a general partnership',
        items: [
          'Debts to creditors who are not partners.',
          'Debts to partners other than for capital and profits.',
          'Debts to partners for capital.',
          'Debts to partners for profits.',
        ],
        note: 'Partnership creditors come first on partnership property, and separate creditors come first on a partner’s own property.',
        basis: 'Civil Code Art. 1839',
      },
    ],
  },
];
