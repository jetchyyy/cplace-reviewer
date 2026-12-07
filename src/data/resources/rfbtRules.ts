import type { LawGroup } from './types';

export const RFBT_RULES: LawGroup[] = [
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
