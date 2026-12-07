import type { LawGroup } from '../types';

export const CIVIL_RULES: LawGroup[] = [
  {
    id: 'obligations',
    topic: 'Law on Obligations (Civil Code Arts. 1156–1304)',
    rules: [
      {
        rule: 'A debtor incurs legal delay (mora solvendi) only after the creditor makes a judicial or extrajudicial demand.',
        exceptions: [
          'The obligation or the law expressly declares that demand is not necessary.',
          'The time of performance was the controlling motive for establishing the contract.',
          'Demand would be useless, as when the debtor has rendered performance beyond his power.',
          'In reciprocal obligations, delay begins the moment one party fulfills or is ready to fulfill his obligation.',
        ],
        basis: 'Civil Code Art. 1169',
      },
      {
        rule: 'No person is responsible for events that could not be foreseen, or which, though foreseen, were inevitable.',
        exceptions: [
          'The law expressly declares liability, such as when the debtor is already in delay, promised the same determinate thing to two or more persons with separate interests, or owes a determinate thing arising from a criminal offense.',
          'The parties expressly stipulated liability even in case of a fortuitous event.',
          'The nature of the obligation requires the assumption of risk.',
          'The thing to be delivered is generic, because a genus never perishes.',
        ],
        basis: 'Civil Code Arts. 1174, 1165, 1262, 1263, 1268',
      },
      {
        rule: 'In reciprocal obligations, the injured party may choose between fulfillment and rescission with damages, and the court decrees rescission when sought.',
        exceptions: [
          'Rescission will not be permitted for a slight or casual breach that does not defeat the object of the parties.',
          'The court may fix a period for performance instead of decreeing rescission when there is just cause.',
          'Rescission cannot prejudice third persons who have acquired the thing in good faith.',
        ],
        basis: 'Civil Code Art. 1191',
      },
      {
        rule: 'When two or more creditors or debtors concur in one obligation, the obligation is presumed joint so each answers only for a proportionate share.',
        exceptions: [
          'The obligation expressly states solidarity.',
          'The law requires solidarity, such as for co-tortfeasors or partners liable for partnership torts.',
          'The nature of the obligation requires solidarity.',
        ],
        basis: 'Civil Code Arts. 1207, 1208',
      },
      {
        rule: 'The creditor is not bound to accept payment or performance by a third person who has no interest in fulfilling the obligation.',
        exceptions: [
          'The parties stipulated that a third person may pay.',
          'The third person has an interest in the fulfillment of the obligation, such as a guarantor or co-debtor.',
        ],
        basis: 'Civil Code Art. 1236',
      },
      {
        rule: 'Payment of money debts must be made in Philippine legal tender, and delivery of checks or promissory notes does not produce payment.',
        exceptions: [
          'The parties agreed to payment in another currency or medium.',
          'Mercantile documents produce the effect of payment once cashed, or when impaired through the fault of the creditor.',
          'Coins are legal tender only up to ₱2,000 for ₱1, ₱5, ₱10, and ₱20 coins and ₱200 for 1-sentimo to 25-sentimo coins per transaction, unless both parties agree to a higher amount.',
        ],
        basis: 'Civil Code Art. 1249; RA 7653 Sec. 52 as amended; BSP Cir. No. 1162, s. 2022',
      },
      {
        rule: 'Consignation produces the effect of payment only when preceded by a valid tender of payment that the creditor refused without just cause.',
        exceptions: [
          'The creditor is absent or unknown, or does not appear at the place of payment.',
          'The creditor is incapacitated to receive the payment at the time it is due.',
          'The creditor refuses without just cause to give a receipt.',
          'Two or more persons claim the same right to collect.',
          'The title of the obligation has been lost.',
        ],
        basis: 'Civil Code Art. 1256',
      },
      {
        rule: 'When two persons are reciprocally principal creditors and debtors of money or like consumables that are due and liquidated, legal compensation extinguishes both debts automatically.',
        exceptions: [
          'One of the debts arises from a depositum or from the obligations of a depositary or of a bailee in commodatum.',
          'The claim is for future support due by gratuitous title.',
          'One of the debts consists in civil liability arising from a penal offense.',
          'Either debt is subject to a retention or controversy commenced by third persons and communicated in due time to the debtor.',
        ],
        basis: 'Civil Code Arts. 1279, 1287, 1288',
      },
      {
        rule: 'Novation is never presumed, so a subsequent agreement does not extinguish an earlier obligation.',
        exceptions: [
          'The new agreement declares novation in unequivocal terms.',
          'The old and the new obligations are on every point incompatible with each other.',
        ],
        basis: 'Civil Code Art. 1292',
      },
      {
        rule: 'In an obligation with a penal clause, the penalty substitutes for indemnity for damages and payment of interest in case of noncompliance.',
        exceptions: [
          'The parties stipulated that damages or interest may be recovered in addition to the penalty.',
          'The obligor refuses to pay the penalty.',
          'The obligor is guilty of fraud in the fulfillment of the obligation.',
        ],
        basis: 'Civil Code Art. 1226',
      },
    ],
    requisites: [
      {
        what: 'Valid tender of payment and consignation',
        items: [
          'There is a valid debt that is already due.',
          'The debtor made a valid prior tender of payment and the creditor refused it without justifiable reason, unless an Art. 1256 exception applies.',
          'Previous notice of the consignation was given to persons interested in the fulfillment of the obligation.',
          'The thing or sum due was actually deposited at the disposal of judicial authority.',
          'Subsequent notice of the consignation was given to the interested parties after the deposit.',
        ],
        note: 'Failure to comply with any step makes the consignation void and leaves the obligation unextinguished.',
        basis: 'Civil Code Arts. 1256–1258',
      },
      {
        what: 'Dation in payment (dacion en pago)',
        items: [
          'There is a pre-existing money obligation that is due.',
          'The debtor alienates property to the creditor in satisfaction of the debt.',
          'The creditor consents to accept the property as the equivalent of performance.',
          'Ownership of the property is actually transferred to the creditor.',
        ],
        note: 'Dation in payment is governed by the law of sales and extinguishes the debt only up to the agreed value unless full extinguishment is intended.',
        basis: 'Civil Code Art. 1245',
      },
      {
        what: 'Legal compensation',
        items: [
          'Each of the obligors is bound principally and is at the same time a principal creditor of the other.',
          'Both debts consist in a sum of money, or if the things due are consumable, they are of the same kind and of the same quality if the latter has been stated.',
          'Both debts are due.',
          'Both debts are liquidated and demandable.',
          'Over neither of them is there any retention or controversy commenced by third persons and communicated in due time to the debtor.',
        ],
        note: 'If any requisite is missing, automatic legal compensation does not occur, though parties may still agree on voluntary compensation.',
        basis: 'Civil Code Arts. 1279, 1282, 1290',
      },
      {
        what: 'Valid novation',
        items: [
          'There is a previous valid obligation.',
          'All the parties agree to a new contract.',
          'The old obligation is extinguished expressly or by total incompatibility.',
          'A valid new obligation is created.',
        ],
        note: 'If the original obligation is void, the novation is also void unless annulment may be claimed only by the debtor or ratification validates it.',
        basis: 'Civil Code Arts. 1291, 1292, 1298',
      },
      {
        what: 'Condonation or remission of debt',
        items: [
          'The abandonment of the credit must be gratuitous.',
          'The obligation must be demandable at the time of remission.',
          'The debtor must accept the remission.',
          'Both parties must have capacity and the remission must not be inofficious.',
          'If express, it must comply with the formal requirements of a donation.',
        ],
        note: 'Voluntary delivery of a private document evidencing a credit by the creditor to the debtor implies renunciation of the action.',
        basis: 'Civil Code Arts. 1270, 1271',
      },
      {
        what: 'Exemption from liability due to a fortuitous event',
        items: [
          'The cause of the breach is independent of the human will or of the debtor’s will.',
          'The event is either unforeseeable or, if foreseeable, unavoidable.',
          'The event renders it impossible for the debtor to fulfill the obligation in a normal manner.',
          'The debtor is free from any participation in or aggravation of the injury to the creditor.',
        ],
        note: 'If the debtor’s negligence concurs with the fortuitous event, the debtor remains liable for damages.',
        basis: 'Civil Code Art. 1174',
      },
    ],
  },

  {
    id: 'contracts',
    topic: 'Law on Contracts (Civil Code Arts. 1305–1422)',
    rules: [
      {
        rule: 'Contracts are perfected by mere consent from the moment the parties agree on the object and cause.',
        exceptions: [
          'Real contracts, namely deposit, commodatum, and mutuum, are not perfected until delivery of the object.',
          'Solemn or formal contracts require a form prescribed by law for validity, such as a donation of immovables, antichresis, or a partnership with immovable property.',
        ],
        basis: 'Civil Code Arts. 1315, 1316, 1356',
      },
      {
        rule: 'Contracts take effect only between the parties, their assigns, and their heirs (relativity of contracts).',
        exceptions: [
          'Rights and obligations are not transmissible by their nature, by stipulation, or by provision of law.',
          'A third person may demand fulfillment of a stipulation pour autrui if he communicated his acceptance before revocation.',
          'Contracts creating real rights bind third persons who come into possession of the object with notice.',
          'Creditors may impugn contracts made in fraud of them through accion pauliana.',
          'A third person who induces a party to violate a contract is liable for tortious interference.',
        ],
        basis: 'Civil Code Arts. 1311–1314',
      },
      {
        rule: 'Contracts are obligatory in whatever form they are entered into, provided all essential requisites for validity are present.',
        exceptions: [
          'The law requires a contract to be in a specific form in order to be valid (ad solemnitatem).',
          'The law requires a contract to be in writing to be enforceable in court under the Statute of Frauds (ad probationem).',
        ],
        basis: 'Civil Code Arts. 1356, 1403',
      },
      {
        rule: 'Oral contracts covered by the Statute of Frauds are unenforceable by court action unless evidenced by a note or memorandum signed by the party charged.',
        exceptions: [
          'The contract has been partially or completely executed.',
          'The opposing party fails to object to the presentation of oral evidence proving the contract at trial.',
          'A party ratifies the contract by accepting benefits under it.',
        ],
        basis: 'Civil Code Arts. 1403(2), 1405',
      },
      {
        rule: 'When an offeror gives the offeree a fixed period to accept, the offer may be withdrawn at any time before acceptance by communicating the withdrawal.',
        exceptions: [
          'The option is founded upon a separate consideration, as something paid or promised (option contract).',
        ],
        basis: 'Civil Code Art. 1324',
      },
      {
        rule: 'When a written instrument fails to express the true agreement of the parties due to mistake, fraud, inequitable conduct, or accident, a party may ask for reformation.',
        exceptions: [
          'Simple donations inter vivos wherein no condition is imposed.',
          'Wills.',
          'When the real agreement itself is void.',
          'When one of the parties has already brought an action to enforce the instrument.',
        ],
        basis: 'Civil Code Arts. 1359, 1366, 1367',
      },
      {
        rule: 'When both parties are at fault in a void contract with an illegal cause or object, neither may recover what was given or demand performance (in pari delicto).',
        exceptions: [
          'Money or property was delivered for an illegal purpose and is repudiated before the purpose is accomplished or any damage is caused to a third person.',
          'One of the parties is incapacitated and the interest of justice demands recovery.',
          'The agreement is not illegal per se but merely prohibited by a law designed to protect the plaintiff.',
          'A buyer paid above a legally fixed maximum price, or a laborer accepted below minimum wage or longer than legal hours.',
        ],
        basis: 'Civil Code Arts. 1411, 1412, 1414–1419',
      },
      {
        rule: 'Rescission of a rescissible contract is a subsidiary remedy available when the injured party has no other legal means to obtain reparation.',
        exceptions: [
          'Rescission cannot be demanded if the plaintiff cannot return whatever he may be obliged to restore.',
          'Rescission cannot take place when the things subject of the contract are legally in the possession of third persons who did not act in bad faith.',
        ],
        basis: 'Civil Code Arts. 1383, 1385',
      },
      {
        rule: 'A voidable contract entered into with incapacity of one party or vitiated consent is valid and binding until annulled by a proper court action.',
        exceptions: [
          'Ratification extinguishes the action to annul and cleanses the contract from its inception.',
          'The action to annul prescribes after four years from the statutory reckoning point.',
          'The action is extinguished if the thing to be returned is lost through the fraud or fault of the party entitled to institute the action.',
        ],
        basis: 'Civil Code Arts. 1390–1392, 1396, 1401',
      },
      {
        rule: 'Void or inexistent contracts produce no legal effect, cannot be ratified, and the action or defense to declare their inexistence does not prescribe.',
        exceptions: [
          'Equitable laches may bar a party who slept on his rights for an unreasonable length of time to the prejudice of innocent third parties.',
          'Statutory exceptions to the in pari delicto rule allow restitution of money or property delivered under certain prohibited agreements.',
        ],
        basis: 'Civil Code Arts. 1409, 1410, 1414–1416',
      },
    ],
    requisites: [
      {
        what: 'Essential elements of a valid contract',
        items: [
          'Consent of the contracting parties manifested by the meeting of offer and acceptance.',
          'Object certain which is the subject matter of the contract.',
          'Cause of the obligation which is established.',
        ],
        note: 'Absence of any essential element renders the contract void and inexistent.',
        basis: 'Civil Code Arts. 1318, 1319, 1409',
      },
      {
        what: 'Valid stipulation pour autrui',
        items: [
          'There is a stipulation in favor of a third person.',
          'The stipulation is only a part, not the whole, of the contract.',
          'The contracting parties clearly and deliberately conferred a favor upon the third person, not a mere incidental benefit.',
          'Neither of the contracting parties bears the legal representation or authorization of the third party.',
          'The third person communicates his acceptance to the obligor before its revocation.',
        ],
        note: 'If the stipulation is revoked before the third person communicates acceptance, the third person acquires no enforceable right.',
        basis: 'Civil Code Art. 1311',
      },
      {
        what: 'Reformation of an instrument',
        items: [
          'There is a valid meeting of the minds of the parties to a contract.',
          'The written instrument fails to express their true intention.',
          'The failure is due to mistake, fraud, inequitable conduct, or accident.',
          'The case does not fall under the exclusions in Art. 1366 or prior enforcement in Art. 1367.',
        ],
        note: 'If there was no meeting of the minds at all, the proper remedy is annulment of the contract, not reformation.',
        basis: 'Civil Code Arts. 1359, 1366, 1367',
      },
      {
        what: 'Causal fraud (dolo causante) vitiating consent',
        items: [
          'Insidious words or machinations were employed by one of the contracting parties.',
          'The fraud was serious and not employed by both contracting parties.',
          'The fraud induced the other party to enter into the contract without which he would not have agreed.',
          'The fraud was not mere tolerated exaggeration in trade or an opinion by a non-expert.',
        ],
        note: 'Incidental fraud (dolo incidente) does not make the contract voidable and only obliges the guilty party to pay damages.',
        basis: 'Civil Code Arts. 1338, 1340, 1341, 1344',
      },
      {
        what: 'Contracts covered by the Statute of Frauds',
        items: [
          'An agreement that by its terms is not to be performed within a year from the making thereof.',
          'A special promise to answer for the debt, default, or miscarriage of another.',
          'An agreement made in consideration of marriage, other than a mutual promise to marry.',
          'An agreement for the sale of goods, chattels, or things in action at a price not less than ₱500, unless partly accepted or paid.',
          'An agreement for the leasing for a longer period than one year, or for the sale of real property or of an interest therein.',
          'A representation as to the credit of a third person.',
        ],
        note: 'The Statute of Frauds applies only to wholly executory contracts and renders covered oral agreements unenforceable, not void.',
        basis: 'Civil Code Art. 1403(2)',
      },
      {
        what: 'Rescission of a contract in fraud of creditors (accion pauliana)',
        items: [
          'The plaintiff asking for rescission has a credit prior to the alienation, even if demandable later.',
          'The debtor made a subsequent contract conveying a patrimonial benefit to a third person.',
          'The creditor has no other legal remedy to satisfy his claim.',
          'The act impugned is fraudulent and the third person who received the property acted in bad faith or acquired it gratuitously.',
          'The action is filed within four years from the discovery of the fraud.',
        ],
        note: 'If the property is already with an innocent purchaser for value, rescission fails and the remedy shifts to indemnity for damages.',
        basis: 'Civil Code Arts. 1381(3), 1383, 1385, 1389',
      },
      {
        what: 'Ratification of a voidable contract',
        items: [
          'The contract is voidable due to incapacity or a vice of consent.',
          'The ratifying party has knowledge of the reason that renders the contract voidable.',
          'The cause of nullity has already ceased.',
          'The injured party (or guardian of an incapacitated person) expressly or tacitly executes an act implying an intention to waive the right to annul.',
        ],
        note: 'Ratification does not require the conformity of the party who has no right to bring the action for annulment.',
        basis: 'Civil Code Arts. 1392–1396',
      },
    ],
  },

  {
    id: 'sales',
    topic: 'Law on Sales (Civil Code, Recto & Maceda Laws)',
    rules: [
      {
        rule: 'Ownership of the thing sold is transferred to the buyer upon actual or constructive delivery.',
        exceptions: [
          'The parties stipulate that ownership shall not pass until full payment of the price (contract to sell).',
          'In a sale on approval, trial, or satisfaction, ownership passes only when the buyer signifies approval or retains the goods beyond the fixed or reasonable time.',
          'The seller reserves ownership or possession through the form of the bill of lading.',
        ],
        basis: 'Civil Code Arts. 1477, 1478, 1502, 1503',
      },
      {
        rule: 'Goods remain at the seller’s risk until ownership is transferred to the buyer, after which they are at the buyer’s risk (res perit domino).',
        exceptions: [
          'The parties agreed otherwise on who bears the risk of loss.',
          'Delivery has been made to the buyer or his bailee and the seller retained ownership solely to secure performance of the buyer’s obligations.',
          'Actual delivery was delayed through the fault of either the buyer or the seller, placing the risk of loss on the party at fault.',
        ],
        basis: 'Civil Code Art. 1504',
      },
      {
        rule: 'Where goods are sold by a person who is not the owner and acts without the owner’s authority or consent, the buyer acquires no better title than the seller had (nemo dat quod non habet).',
        exceptions: [
          'The owner of the goods is by his conduct precluded from denying the seller’s authority to sell (estoppel).',
          'Factors’ acts, recording laws, or other statutory provisions enable the apparent owner to dispose of the goods as true owner.',
          'The sale is made under a statutory power of sale or under the order of a court of competent jurisdiction.',
          'The purchase is made in a merchant’s store, or in fairs, or markets, in accordance with the Code of Commerce and special laws.',
        ],
        basis: 'Civil Code Art. 1505',
      },
      {
        rule: 'Every seller impliedly warrants the right to sell and the buyer’s legal and peaceful possession of the thing sold (warranty against eviction).',
        exceptions: [
          'The parties validly agreed to suppress or diminish the warranty while the seller acted in good faith.',
          'A sheriff, auctioneer, mortgagee, or other person professing to sell by virtue of authority in fact or law does not give this implied warranty.',
          'A stipulation exempting the seller from eviction is void if the seller acted in bad faith.',
        ],
        basis: 'Civil Code Arts. 1547, 1548, 1553, 1554',
      },
      {
        rule: 'The seller is responsible for hidden faults or defects that render the thing unfit for its intended use, even if the seller was unaware of them.',
        exceptions: [
          'The defects are patent or visible.',
          'The buyer is an expert who, by reason of trade or profession, ought easily to have known of the defect.',
          'The parties stipulated exemption and the seller was not aware of the hidden faults.',
          'In judicial sales, the judgment debtor is not liable for damages.',
        ],
        basis: 'Civil Code Arts. 1561, 1566, 1570',
      },
      {
        rule: 'In a sale of personal property payable in installments (Recto Law), the seller may elect exact fulfillment, cancellation, or foreclosure of the security on the thing sold.',
        exceptions: [
          'The three remedies are strictly alternative, so exercising one bars resort to the others.',
          'Cancellation and foreclosure require the buyer’s failure to pay two or more installments.',
          'If the seller forecloses on the personal property sold, the seller has no further action against the buyer to recover any unpaid balance, and any contrary agreement is void (unrepealed by RA 11057).',
        ],
        basis: 'Civil Code Art. 1484; RA 11057 Sec. 66',
      },
      {
        rule: 'Under the Maceda Law, installment buyers of real estate are protected by mandatory grace periods and cash surrender values upon cancellation.',
        exceptions: [
          'Industrial lots are excluded from Maceda Law protection.',
          'Commercial buildings are excluded.',
          'Sales to tenants under agrarian reform laws (RA 3844, as amended) are excluded.',
        ],
        basis: 'RA 6552 Sec. 3',
      },
      {
        rule: 'In conventional redemption (pacto de retro), the seller may repurchase within four years from the date of the contract if no period is stipulated.',
        exceptions: [
          'If the parties agree on a period, it cannot exceed ten years.',
          'Even after the period expires, the seller may still repurchase within 30 days from final judgment in a civil action declaring the contract to be a true sale with right to repurchase.',
        ],
        basis: 'Civil Code Art. 1606',
      },
      {
        rule: 'An unpaid seller who is still in possession of the goods has a possessory lien to retain them until payment or tender of the price.',
        exceptions: [
          'The goods were sold on credit and the credit term has not expired, unless the buyer becomes insolvent.',
          'The seller delivers the goods to a carrier or bailee for transmission to the buyer without reserving ownership or possession.',
          'The buyer or his agent lawfully obtains possession of the goods.',
          'The seller waives the lien.',
        ],
        basis: 'Civil Code Arts. 1527, 1529',
      },
    ],
    requisites: [
      {
        what: 'Essential elements of a contract of sale',
        items: [
          'Consent or meeting of the minds of the seller to transfer ownership and the buyer to pay.',
          'Determinate or determinable licit subject matter.',
          'Price certain in money or its equivalent.',
        ],
        note: 'If the price is simulated, the sale is void, though the act may still be shown to have been a donation or another valid contract.',
        basis: 'Civil Code Arts. 1458, 1471, 1475',
      },
      {
        what: 'Double sale preference rules (Art. 1544)',
        items: [
          'Two or more valid contracts of sale exist.',
          'All sales involve the exact same subject matter.',
          'The buyers represent conflicting interests.',
          'All sales were executed by the same vendor.',
          'Preference for movables goes to the first possessor in good faith; for immovables, first registrant in good faith, then first possessor in good faith, then oldest title in good faith.',
        ],
        note: 'A buyer who registers or takes possession with knowledge of a prior sale is in bad faith and acquires no priority.',
        basis: 'Civil Code Art. 1544',
      },
      {
        what: 'Enforcement of warranty against eviction',
        items: [
          'The buyer is deprived of the whole or part of the thing purchased.',
          'The deprivation is by virtue of a final judgment.',
          'The judgment is based on a right prior to the sale or an act imputable to the vendor.',
          'The vendor was summoned in the suit for eviction at the instance of the buyer.',
          'There is no valid waiver of the warranty by the buyer.',
        ],
        note: 'Failure to summon the vendor in the eviction suit releases the vendor from warranty liability.',
        basis: 'Civil Code Arts. 1548, 1558',
      },
      {
        what: 'Badges creating a presumption of an equitable mortgage',
        items: [
          'The price of a sale with right to repurchase is unusually inadequate.',
          'The vendor remains in possession as lessee or otherwise.',
          'Upon or after the expiration of the right to repurchase, another instrument extending the period or granting a new period is executed.',
          'The purchaser retains for himself a part of the purchase price.',
          'The vendor binds himself to pay the taxes on the thing sold.',
          'Any other case where it may be fairly inferred that the real intention of the parties is to secure the payment of a debt or performance of another obligation.',
        ],
        note: 'The presence of any single circumstance creates the presumption of an equitable mortgage, allowing the seller to seek reformation.',
        basis: 'Civil Code Arts. 1602, 1605',
      },
      {
        what: 'Valid cancellation of a residential installment sale under the Maceda Law',
        items: [
          'If at least two years of installments were paid, the buyer receives a grace period of one month per year of installments paid (exercisable once every five years), plus cash surrender value of 50% of total payments plus 5% per year after five years up to 90%.',
          'If less than two years of installments were paid, the buyer receives a grace period of not less than 60 days from the due date with no cash surrender value.',
          'The seller serves a notice of cancellation or demand for rescission by notarial act after the grace period lapses.',
          'Actual cancellation takes effect only 30 days after receipt of the notarial notice and, where applicable, upon full payment of the cash surrender value.',
        ],
        note: 'Without both a notarial notice of cancellation and full payment of any due cash surrender value, the contract remains in force.',
        basis: 'RA 6552 Secs. 3, 4',
      },
      {
        what: 'Legal redemption by a co-owner or adjoining owner',
        items: [
          'A valid sale or dation in payment of the property or co-owned share is made to a third person.',
          'The claimant is a co-owner or a qualifying adjoining rural or urban landowner under Arts. 1620 to 1622.',
          'The right is exercised within 30 days from written notice of the sale given by the vendor.',
          'The redemptioner tenders the purchase price and expenses required by law.',
        ],
        note: 'Written notice from the vendor is mandatory, and the 30-day period does not begin to run without it.',
        basis: 'Civil Code Arts. 1620–1623',
      },
    ],
  },

  {
    id: 'credit-transactions-ppsa',
    topic: 'Credit Transactions & PPSA (Real Mortgage, Antichresis, RA 11057)',
    rules: [
      {
        rule: 'A stipulation allowing the creditor to automatically appropriate mortgaged or antichretic property upon nonpayment (pactum commissorium) is void.',
        exceptions: [
          'After default, the debtor may voluntarily convey the property to the creditor by way of dacion en pago.',
          'For movable collateral under the PPSA, after default the secured creditor may propose in writing to retain the collateral in total or partial satisfaction subject to notice and non-objection within 20 days or written consent.',
        ],
        basis: 'Civil Code Arts. 2088, 2137; RA 11057 Secs. 54, 66',
      },
      {
        rule: 'A real estate mortgage is indivisible, even if the principal debt is divided among the heirs of the debtor or creditor or is partially paid.',
        exceptions: [
          'Several things are mortgaged and each one guarantees only a determinate portion of the credit.',
          'The parties expressly stipulated partial release of the mortgaged properties upon proportionate payment.',
        ],
        basis: 'Civil Code Arts. 2089, 2090',
      },
      {
        rule: 'A real estate mortgage must be recorded in the Registry of Property to be effective against third persons.',
        exceptions: [
          'Even if the instrument is not recorded, the mortgage is still valid and binding between the mortgagor and the mortgagee.',
        ],
        basis: 'Civil Code Art. 2125',
      },
      {
        rule: 'Under the Personal Property Security Act (RA 11057), priority among conflicting security interests in the same movable collateral is determined by the time of registration of a notice or perfection by other means.',
        exceptions: [
          'A purchase money security interest (PMSI) in equipment has super-priority if a notice is registered within three business days after the grantor receives possession.',
          'A PMSI in inventory, livestock, or intellectual property has super-priority if perfected before possession or acquisition and prior written notice is given to conflicting perfected creditors.',
          'A security interest in deposit accounts or investment property perfected by control takes priority over one perfected by registration.',
        ],
        basis: 'RA 11057 Secs. 17, 18, 23',
      },
      {
        rule: 'After foreclosure of a real estate mortgage or disposition of movable collateral under the PPSA, the debtor remains liable for any deficiency and is entitled to any surplus (reversing repealed Civil Code Art. 2115 on pledge).',
        exceptions: [
          'The parties expressly agree otherwise in the PPSA security agreement.',
          'The transaction is an installment sale of personal property governed by the Recto Law (Civil Code Art. 1484), which bars deficiency recovery after foreclosure.',
          'The mortgagee elects pure foreclosure against a deceased mortgagor’s estate under Rule 86 Sec. 7 of the Rules of Court.',
        ],
        basis: 'RA 11057 Secs. 52(b), 66(b); Civil Code Art. 1484',
      },
      {
        rule: 'After default under the PPSA, a secured creditor may take possession of movable collateral without judicial process if the security agreement so stipulates.',
        exceptions: [
          'Extrajudicial repossession is barred if possession cannot be taken without a breach of the peace, in which case the creditor must apply for a court order.',
        ],
        basis: 'RA 11057 Sec. 47(a)',
      },
      {
        rule: 'A guarantor enjoys the benefit of excussion and cannot be compelled to pay until the creditor exhausts all property of the principal debtor.',
        exceptions: [
          'The guarantor expressly renounced the benefit of excussion.',
          'The guarantor bound himself solidarily with the debtor (making him a surety).',
          'The principal debtor is insolvent.',
          'The debtor has absconded or cannot be sued within the Philippines without leaving a manager or representative.',
          'It may be presumed that execution on the debtor’s property would not satisfy the obligation.',
        ],
        basis: 'Civil Code Arts. 2058, 2059',
      },
      {
        rule: 'After extrajudicial foreclosure of a real estate mortgage, the mortgagor may redeem the property within one year from registration of the certificate of sale.',
        exceptions: [
          'When the mortgagor is a juridical person and the mortgagee is a bank, redemption may be made only until, but not after, registration of the certificate of sale, which shall in no case exceed three months after foreclosure, whichever is earlier.',
        ],
        basis: 'Act No. 3135 Sec. 6; RA 8791 Sec. 47',
      },
    ],
    requisites: [
      {
        what: 'Essential requisites of a real estate mortgage',
        items: [
          'It is constituted to secure the fulfillment of a principal obligation.',
          'The object is an immovable or an alienable real right imposed upon immovables.',
          'The mortgagor is the absolute owner of the thing mortgaged.',
          'The person constituting the mortgage has the free disposal of the property, or is legally authorized for the purpose.',
        ],
        note: 'Civil Code Art. 2085 was repealed as to movables by RA 11057 Sec. 66(b), which allows security interests over future personal property.',
        basis: 'Civil Code Arts. 2085, 2124; RA 11057 Sec. 66(b)',
      },
      {
        what: 'Creation and perfection of a PPSA security interest over movables',
        items: [
          'A written security agreement is signed by the parties and sufficiently describes the collateral.',
          'The grantor has rights in the collateral or the power to encumber it (or acquires them later for future property).',
          'The secured creditor perfects the security interest by registering a notice in the LRA PPSR, taking possession of tangible collateral, or obtaining control of deposit accounts or investment property.',
        ],
        note: 'An unperfected security interest binds the grantor but loses priority against perfected creditors and third parties.',
        basis: 'RA 11057 Secs. 5, 6, 11, 12',
      },
      {
        what: 'Post-default retention of movable collateral under the PPSA',
        items: [
          'The debtor has already defaulted on the secured obligation.',
          'The secured creditor sends a written proposal to retain all or part of the collateral in total or partial satisfaction to the debtor, grantor, and prior perfected creditors or notifying claimants.',
          'For total satisfaction, the creditor receives no written objection within 20 days after the proposal is sent.',
          'For partial satisfaction, the creditor receives the affirmative written consent of all recipients.',
        ],
        note: 'Any pre-default stipulation for automatic appropriation remains void; retention is valid only after default under Sec. 54.',
        basis: 'RA 11057 Sec. 54',
      },
      {
        what: 'Valid contract of antichresis',
        items: [
          'There is a principal obligation to be secured.',
          'The creditor acquires the right to receive the fruits of an immovable of the debtor and apply them to interest first and then to principal.',
          'The amount of the principal and of the interest must be specified in writing.',
          'The debtor owns the immovable or a third person with free disposal authorizes the encumbrance.',
        ],
        note: 'Failure to specify the amount of the principal and of the interest in writing renders the contract of antichresis void.',
        basis: 'Civil Code Arts. 2132, 2134',
      },
      {
        what: 'Purchase money security interest (PMSI) super-priority under the PPSA',
        items: [
          'The security interest secures the unpaid price of collateral or credit used by the grantor to acquire rights in the collateral.',
          'For equipment, a notice is registered in the PPSR within three business days after the grantor receives possession.',
          'For inventory, livestock, or intellectual property, the PMSI is perfected before the grantor receives possession or acquires rights, and prior written notice is sent to holders of conflicting perfected security interests.',
        ],
        note: 'If these special notice or timing rules are missed, the PMSI falls back to ordinary first-to-perfect priority.',
        basis: 'RA 11057 Secs. 3(g), 23',
      },
      {
        what: 'Valid contract of guaranty',
        items: [
          'There is a valid principal obligation (or a voidable, unenforceable, or natural obligation under Art. 2052).',
          'The guaranty is expressly undertaken, because guaranty is never presumed.',
          'The promise to answer for another’s debt is in writing to be enforceable under the Statute of Frauds.',
          'The guarantor possesses integrity, capacity to bind himself, and sufficient property to answer for the obligation.',
        ],
        note: 'If the obligor binds himself solidarily with the principal debtor, the contract becomes suretyship and the benefit of excussion is lost.',
        basis: 'Civil Code Arts. 2047, 2052, 2055, 2056, 1403(2)(b)',
      },
    ],
  },

  {
    id: 'partnerships',
    topic: 'Law on Partnerships (Civil Code Arts. 1767–1867)',
    rules: [
      {
        rule: 'A contract of partnership may be constituted in any form by mere consent of the parties.',
        exceptions: [
          'When immovable property or real rights are contributed, the partnership contract is void unless executed in a public instrument with a signed inventory attached.',
          'When partnership capital is ₱3,000 or more, the contract must appear in a public instrument recorded with the SEC, though noncompliance does not affect liability to third persons.',
          'A limited partnership requires a sworn certificate signed by the partners and filed with the SEC.',
        ],
        basis: 'Civil Code Arts. 1771, 1772, 1773, 1844',
      },
      {
        rule: 'The receipt by a person of a share of the profits of a business is prima facie evidence that he is a partner in the business.',
        exceptions: [
          'Profits are received as payment of a debt by installments or otherwise.',
          'Profits are received as wages of an employee or rent to a landlord.',
          'Profits are received as an annuity to a widow or representative of a deceased partner.',
          'Profits are received as interest on a loan, even if the amount varies with the profits.',
          'Profits are received as consideration for the sale of the goodwill of a business or other property.',
        ],
        basis: 'Civil Code Art. 1769(4)',
      },
      {
        rule: 'Partners share partnership losses in accordance with their agreement, or in the same proportion as their profit share or capital contributions.',
        exceptions: [
          'An industrial partner is exempt from losses as among the partners, though he remains subsidiarily liable pro rata to third-party creditors with a right of reimbursement from capitalist partners.',
          'Any stipulation excluding a capitalist partner from any share in profits or losses is void.',
        ],
        basis: 'Civil Code Arts. 1797, 1799, 1816',
      },
      {
        rule: 'All general partners, including industrial partners, are liable pro rata and subsidiarily with their separate property for partnership contractual obligations after partnership assets are exhausted.',
        exceptions: [
          'All partners and the partnership are solidarily liable for wrongful acts or omissions in the ordinary course of business (Art. 1822) and for misapplication of third-party money or property (Art. 1823).',
          'A limited partner is liable only up to his capital contribution unless he loses limited liability by law.',
        ],
        basis: 'Civil Code Arts. 1816, 1822–1824, 1843',
      },
      {
        rule: 'An industrial partner cannot engage in any business for himself, and a capitalist partner cannot engage for his own account in any operation of the same kind as the partnership business.',
        exceptions: [
          'The partnership expressly permits the industrial partner to engage in another business.',
          'There is a stipulation allowing the capitalist partner to engage in a competing business.',
        ],
        basis: 'Civil Code Arts. 1789, 1808',
      },
      {
        rule: 'A partner’s right in specific partnership property cannot be possessed for personal use, individually assigned, or attached for a partner’s personal debt.',
        exceptions: [
          'A partner may possess specific partnership property for non-partnership purposes with the consent of all co-partners.',
          'The right in specific partnership property may be assigned in connection with the assignment of rights of all the partners in the same property.',
          'Specific partnership property is subject to attachment or execution on a claim against the partnership itself.',
        ],
        basis: 'Civil Code Art. 1811',
      },
      {
        rule: 'Dissolution terminates all authority of any partner to act for the partnership.',
        exceptions: [
          'Partners retain authority to perform acts necessary to wind up partnership affairs or complete transactions begun but unfinished.',
          'The partnership remains bound to third persons who extended credit before dissolution and had no knowledge or notice of it, or to others when notice was not advertised in a newspaper of general circulation.',
        ],
        basis: 'Civil Code Arts. 1832, 1834',
      },
      {
        rule: 'A limited partner is not bound by partnership obligations beyond his capital contribution.',
        exceptions: [
          'The limited partner takes part in the control of the business.',
          'The limited partner’s surname appears in the partnership name, unless it is also a general partner’s surname or the business was carried on under that name before he became a limited partner.',
          'The certificate contains a false statement and a third party suffers loss in reliance on it while the limited partner knew it was false.',
        ],
        basis: 'Civil Code Arts. 1843, 1846–1848',
      },
    ],
    requisites: [
      {
        what: 'Essential elements of a contract of partnership',
        items: [
          'There is a valid contract entered into by two or more persons with legal capacity.',
          'The parties bind themselves to contribute money, property, or industry to a common fund.',
          'The object or purpose is lawful and established for the common benefit or interest of the partners.',
          'There is an intention to divide the profits among themselves, or to exercise a profession together.',
        ],
        note: 'Without the intent to divide profits from a common fund, the arrangement is mere co-ownership or an association, not a partnership.',
        basis: 'Civil Code Arts. 1767, 1770',
      },
      {
        what: 'Valid partnership with a contribution of immovable property',
        items: [
          'The partnership contract is executed in a public instrument.',
          'An inventory of the immovable property contributed is prepared.',
          'The inventory is signed by the contracting parties.',
          'The signed inventory is attached to the public instrument.',
        ],
        note: 'Omission of the public instrument or the signed attached inventory renders the partnership contract void.',
        basis: 'Civil Code Arts. 1771, 1773',
      },
      {
        what: 'Formation of a limited partnership',
        items: [
          'There are two or more persons having as members one or more general partners and one or more limited partners.',
          'A limited partner contributes cash or property, never services.',
          'The partners sign and swear to a certificate containing the statutory details in Art. 1844.',
          'The sworn certificate is filed for record in the Office of the SEC.',
        ],
        note: 'Without substantial compliance with the filing requirement, the association is treated as a general partnership and all members have unlimited liability.',
        basis: 'Civil Code Arts. 1843–1845',
      },
      {
        what: 'Liability as a partner by estoppel',
        items: [
          'A person represents himself, or consents to another representing him, as a partner in an existing or non-existing partnership.',
          'A third person relies in good faith on the representation.',
          'The third person gives credit to the actual or apparent partnership on the faith of that representation.',
        ],
        note: 'Partnership liability arises only if all actual partners consented; otherwise, only the person making the representation and those who consented are liable pro rata.',
        basis: 'Civil Code Art. 1825',
      },
      {
        what: 'Property rights of a partner',
        items: [
          'His rights in specific partnership property as co-owner for partnership purposes.',
          'His interest in the partnership, consisting of his share of the profits and surplus.',
          'His right to participate in the management of the partnership.',
        ],
        note: 'Only a partner’s interest in the partnership (profits and surplus) may be assigned or subjected to a charging order by a personal creditor.',
        basis: 'Civil Code Arts. 1810, 1813, 1814',
      },
      {
        what: 'Order of payment in winding up a general partnership',
        items: [
          'Liabilities owing to creditors other than partners.',
          'Liabilities owing to partners other than for capital and profits.',
          'Liabilities owing to partners in respect of capital.',
          'Liabilities owing to partners in respect of profits.',
        ],
        note: 'Partnership creditors have preference over separate creditors on partnership assets, while separate creditors have preference on separate assets.',
        basis: 'Civil Code Art. 1839',
      },
    ],
  },

];
