import type { RateGroup } from './types';

export const TAX_RATES_AS_OF =
  'Rates in force as of December 2026. Check the BIR for changes after that.';

export const TAX_RATES: RateGroup[] = [
  {
    id: 'individual-income-tax',
    title: 'Individual income tax',
    sections: [
      {
        heading: 'Graduated table (2023 onwards)',
        items: [
          {
            name: 'Not over ₱250,000',
            rate: '0%',
            base: 'Annual net taxable income up to ₱250,000.',
            note: 'Applies to resident citizens, non-resident citizens, resident aliens and non-resident aliens engaged in trade or business (staying over 180 days).',
            law: 'NIRC Sec. 24(A)(2)(a), as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Over ₱250,000 to ₱400,000',
            rate: '15% of excess',
            base: 'Annual net taxable income above ₱250,000 up to ₱400,000.',
            law: 'NIRC Sec. 24(A)(2)(a), as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Over ₱400,000 to ₱800,000',
            rate: '₱22,500 + 20%',
            base: 'Base tax of ₱22,500 plus 20% of the excess over ₱400,000.',
            law: 'NIRC Sec. 24(A)(2)(a), as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Over ₱800,000 to ₱2,000,000',
            rate: '₱102,500 + 25%',
            base: 'Base tax of ₱102,500 plus 25% of the excess over ₱800,000.',
            law: 'NIRC Sec. 24(A)(2)(a), as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Over ₱2,000,000 to ₱8,000,000',
            rate: '₱402,500 + 30%',
            base: 'Base tax of ₱402,500 plus 30% of the excess over ₱2,000,000.',
            law: 'NIRC Sec. 24(A)(2)(a), as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Over ₱8,000,000',
            rate: '₱2,202,500 + 35%',
            base: 'Base tax of ₱2,202,500 plus 35% of the excess over ₱8,000,000.',
            law: 'NIRC Sec. 24(A)(2)(a), as amended by TRAIN (RA 10963)',
          },
        ],
      },
      {
        heading: 'Optional 8% tax and special individual rules',
        items: [
          {
            name: 'Purely self-employed (8% option)',
            rate: '8%',
            base: 'Gross sales and other non-operating income in excess of ₱250,000, if total does not exceed ₱3,000,000.',
            note: 'In lieu of both the graduated income tax and the 3% percentage tax; cannot be elected by VAT-registered taxpayers or GPP partners.',
            law: 'NIRC Sec. 24(A)(2)(b), as amended by TRAIN (RA 10963) and EOPT (RA 11976)',
          },
          {
            name: 'Mixed-income earner (business 8% option)',
            rate: 'Graduated + 8%',
            base: 'Compensation is taxed under the graduated table, while business gross sales up to ₱3,000,000 are taxed at 8% with no ₱250,000 deduction.',
            note: 'Do not deduct ₱250,000 from the business gross sales because the ₱250,000 exempt bracket is already built into the graduated table for compensation.',
            law: 'NIRC Sec. 24(A)(2)(c), as amended by TRAIN (RA 10963) and EOPT (RA 11976); RR 8-2018',
          },
          {
            name: 'Mixed-income earner (over ₱3,000,000)',
            rate: 'Graduated table',
            base: 'Combined net taxable compensation and net business income when business gross sales exceed ₱3,000,000.',
            note: 'The 8% option is unavailable once business gross sales cross ₱3,000,000, and the taxpayer also becomes subject to 12% VAT.',
            law: 'NIRC Sec. 24(A)(2)(c), as amended by TRAIN (RA 10963) and EOPT (RA 11976)',
          },
          {
            name: 'Non-resident alien not engaged in trade (NRA-NETB)',
            rate: '25% final',
            base: 'Entire gross income received from all sources within the Philippines.',
            note: 'No deductions or graduated brackets apply; staying 180 days or less in a calendar year generally makes an alien an NRA-NETB.',
            law: 'NIRC Sec. 25(B)',
          },
          {
            name: 'Minimum wage earner',
            rate: '0% (exempt)',
            base: 'Statutory minimum wage plus holiday pay, overtime pay, night shift differential and hazard pay.',
            note: 'Other taxable non-wage income above the ₱90,000 13th-month and other benefits ceiling remains taxable.',
            law: 'NIRC Sec. 24(A)(2)(a) and Sec. 32(B)(7)(e), as amended by TRAIN (RA 10963)',
          },
        ],
      },
    ],
  },

  {
    id: 'passive-income-and-capital-gains',
    title: 'Passive income and capital gains',
    sections: [
      {
        heading: 'Interest, royalties, prizes and winnings',
        items: [
          {
            name: 'Bank deposit interest and deposit substitutes',
            rate: '20% final',
            base: 'Interest, yield or monetary benefit from peso or foreign currency bank deposits, deposit substitutes and trust funds.',
            note: 'Under CMEPA (effective July 1, 2025), the 0% exemption on new long-term deposits of 5 years or more is repealed; only pre-July 1, 2025 placements stay exempt until maturity.',
            law: 'NIRC Secs. 24(B)(1), 27(D)(1) and 28(A)(7)(a), as amended by CMEPA (RA 12214); RR 21-2025',
          },
          {
            name: 'FCDU interest (residents and domestic corporations)',
            rate: '20% final',
            base: 'Interest earned by citizens, resident aliens, domestic corporations and resident foreign corporations from Foreign Currency Deposit Units.',
            note: 'CMEPA raised this from 15% to 20% effective July 1, 2025; pre-July 1, 2025 term placements keep 15% only until original maturity.',
            law: 'NIRC Secs. 24(B)(1), 27(D)(1) and 28(A)(7)(a), as amended by CMEPA (RA 12214); RR 21-2025',
          },
          {
            name: 'FCDU interest (non-residents)',
            rate: '0% (exempt)',
            base: 'Interest earned by non-resident individuals and non-resident foreign corporations from depository banks under the expanded FCDU system.',
            note: 'The President line-vetoed the removal of this exemption in RA 12214, so non-residents remain exempt on FCDU interest.',
            law: 'NIRC Secs. 24(B)(1), 25, 27(D)(3) and 28(B); RA 12214 Presidential Veto Message; RR 21-2025',
          },
          {
            name: 'Royalties on books, literary works and music',
            rate: '10% final',
            base: 'Passive royalties from Philippine sources on books, literary works and musical compositions received by citizens, resident aliens and NRA-ETBs.',
            law: 'NIRC Secs. 24(B)(1) and 25(A)(2), as amended by CMEPA (RA 12214)',
          },
          {
            name: 'Other passive royalties',
            rate: '20% final',
            base: 'Passive royalties from Philippine sources other than books, literary works and musical compositions.',
            note: 'CMEPA clarified that the 20% final tax applies only to passive royalties; active business royalties are subject to regular income tax and VAT.',
            law: 'NIRC Secs. 24(B)(1), 27(D)(1) and 28(A)(7)(a), as amended by CMEPA (RA 12214)',
          },
          {
            name: 'Prizes over ₱10,000',
            rate: '20% final',
            base: 'Prizes exceeding ₱10,000 received by citizens, resident aliens and NRA-ETBs from Philippine sources.',
            note: 'Prizes of ₱10,000 or less are not exempt; they are included in gross income subject to graduated rates.',
            law: 'NIRC Sec. 24(B)(1), as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Other winnings (non-PCSO)',
            rate: '20% final',
            base: 'Winnings of any amount (other than PCSO and lotto) received by citizens, resident aliens and NRA-ETBs.',
            note: 'Unlike prizes, non-PCSO winnings have no ₱10,000 threshold.',
            law: 'NIRC Sec. 24(B)(1), as amended by TRAIN (RA 10963)',
          },
          {
            name: 'PCSO and lotto winnings',
            rate: '20% final (>₱10k)',
            base: 'PCSO and lotto winnings exceeding ₱10,000; winnings of ₱10,000 or less are exempt.',
            note: 'Once winnings exceed ₱10,000, the 20% final tax applies to the entire winning amount, not just the excess.',
            law: 'NIRC Sec. 24(B)(1), as amended by TRAIN (RA 10963)',
          },
        ],
      },
      {
        heading: 'Dividends from domestic corporations by taxpayer type',
        items: [
          {
            name: 'Citizen or resident alien',
            rate: '10% final',
            base: 'Cash or property dividends received from a domestic corporation or after-tax share in a taxable partnership.',
            law: 'NIRC Sec. 24(B)(2)',
          },
          {
            name: 'Non-resident alien engaged in trade (NRA-ETB)',
            rate: '20% final',
            base: 'Cash or property dividends received from a domestic corporation.',
            law: 'NIRC Sec. 25(A)(2)',
          },
          {
            name: 'Non-resident alien not engaged in trade (NRA-NETB)',
            rate: '25% final',
            base: 'Cash or property dividends received from a domestic corporation.',
            law: 'NIRC Sec. 25(B)',
          },
          {
            name: 'Domestic or resident foreign corporation',
            rate: '0% (exempt)',
            base: 'Intercorporate dividends received from a domestic corporation.',
            law: 'NIRC Secs. 27(D)(4) and 28(A)(7)(d)',
          },
          {
            name: 'Non-resident foreign corporation (NRFC)',
            rate: '25% or 15% final',
            base: 'Dividends from a domestic corporation; reduced to 15% under the tax-sparing rule if the home country grants a deemed-paid credit of at least 10 percentage points (or exempts the dividends).',
            note: 'A lower rate under an applicable Philippine tax treaty prevails over both 25% and 15%.',
            law: 'NIRC Sec. 28(B)(1) and (5)(b), as amended by CREATE (RA 11534)',
          },
        ],
      },
      {
        heading: 'Capital gains and stock transaction tax',
        items: [
          {
            name: 'Sale of unlisted shares (domestic and foreign)',
            rate: '15% final',
            base: 'Net capital gains realized from selling shares of stock not listed and traded through a local or foreign stock exchange.',
            note: 'Effective July 1, 2025, CMEPA extended the 15% CGT to unlisted shares of foreign corporations sold by resident citizens and domestic corporations.',
            law: 'NIRC Secs. 24(C), 25(A)(3), 27(D)(2) and 28(A)(7)(c), as amended by TRAIN (RA 10963) and CMEPA (RA 12214)',
          },
          {
            name: 'Sale of listed shares through exchange (STT)',
            rate: '0.1% of price',
            base: 'Gross selling price of shares listed and traded through a local stock exchange, or domestic shares listed and traded through a foreign stock exchange.',
            note: 'CMEPA cut this percentage tax from 0.6% to 0.1% effective July 1, 2025, and it is in lieu of income tax and DST.',
            law: 'NIRC Sec. 127(A), as amended by CMEPA (RA 12214); RR 20-2025',
          },
          {
            name: 'Sale of real property capital assets',
            rate: '6% final',
            base: 'Gross selling price or current fair market value (higher of BIR zonal value and assessor FMV, or approved SMV under RPVARA), whichever is higher.',
            note: 'Imposed even if the sale results in an actual loss; principal residence of a natural person is exempt if proceeds are reinvested within 18 months (once every 10 years).',
            law: 'NIRC Secs. 24(D)(1)–(2) and 27(D)(5); RA 12001 (RPVARA)',
          },
        ],
      },
    ],
  },

  {
    id: 'corporate-income-tax',
    title: 'Corporate income tax',
    sections: [
      {
        heading: 'Regular and minimum corporate income tax',
        items: [
          {
            name: 'Regular corporate income tax (RCIT)',
            rate: '25%',
            base: 'Annual net taxable income of domestic corporations (worldwide) and resident foreign corporations (Philippine-sourced).',
            law: 'NIRC Secs. 27(A) and 28(A)(1), as amended by CREATE (RA 11534)',
          },
          {
            name: 'MSME domestic corporation RCIT',
            rate: '20%',
            base: 'Annual net taxable income of a domestic corporation meeting BOTH conditions: net taxable income does not exceed ₱5,000,000 AND total assets (excluding land where office, plant and equipment sit) do not exceed ₱100,000,000.',
            note: 'Resident foreign corporations cannot use the 20% MSME rate even if their income and assets are below both limits.',
            law: 'NIRC Sec. 27(A), as amended by CREATE (RA 11534)',
          },
          {
            name: 'Minimum corporate income tax (MCIT)',
            rate: '2%',
            base: 'Gross income of domestic and resident foreign corporations starting the 4th taxable year immediately following the year business operations commenced, when higher than RCIT.',
            note: 'Reverted from the temporary 1% CREATE relief rate back to 2% on July 1, 2023; excess MCIT over RCIT is carried forward for 3 years.',
            law: 'NIRC Secs. 27(E) and 28(A)(2), as amended by CREATE (RA 11534)',
          },
          {
            name: 'Improperly accumulated earnings tax (IAET)',
            rate: 'Repealed (0%)',
            base: 'The 10% surtax on improperly accumulated corporate earnings is no longer imposed.',
            note: 'Repealed by CREATE effective April 11, 2021; optional 15% corporate Gross Income Tax (GIT) was also repealed.',
            law: 'NIRC Sec. 29, repealed by CREATE (RA 11534)',
          },
        ],
      },
      {
        heading: 'Special domestic, foreign and government corporations',
        items: [
          {
            name: 'Proprietary schools and non-profit hospitals',
            rate: '10%',
            base: 'Net taxable income, provided gross income from unrelated trade, business or activity does not exceed 50% of total gross income.',
            note: 'Reverted from 1% to 10% on July 1, 2023; if unrelated gross income exceeds 50%, the regular 25% (or 20%) RCIT applies to entire taxable income.',
            law: 'NIRC Sec. 27(B), as amended by CREATE (RA 11534) and RA 11635; RR 3-2022',
          },
          {
            name: 'International carriers (RFC)',
            rate: '2.5%',
            base: 'Gross Philippine Billings from outgoing passengers, excess baggage, cargo and mail originating from the Philippines.',
            note: 'May be reduced or exempted under an applicable tax treaty or on the basis of reciprocity.',
            law: 'NIRC Sec. 28(A)(3)',
          },
          {
            name: 'ROHQs and OBUs',
            rate: '25% RCIT',
            base: 'Philippine net taxable income of Regional Operating Headquarters (since January 1, 2022) and Offshore Banking Units.',
            note: 'CREATE repealed the old 10% preferential rate for ROHQs and the special regime for OBUs; both are now taxed like regular RFCs.',
            law: 'NIRC Sec. 28(A)(4) and (6)(b), as amended by CREATE (RA 11534)',
          },
          {
            name: 'Branch profit remittance tax (BPRT)',
            rate: '15% final',
            base: 'Total profits applied or earmarked for remittance by a Philippine branch (RFC) to its foreign head office, without deduction for the tax component.',
            note: 'Profits from activities registered with PEZA are exempt from BPRT.',
            law: 'NIRC Sec. 28(A)(5)',
          },
          {
            name: 'Non-resident foreign corporation (general)',
            rate: '25% final',
            base: 'Gross income received from all sources within the Philippines.',
            law: 'NIRC Sec. 28(B)(1), as amended by CREATE (RA 11534)',
          },
          {
            name: 'NRFC cinematographic film owner or distributor',
            rate: '25% final',
            base: 'Gross income from all sources within the Philippines.',
            law: 'NIRC Sec. 28(B)(2)',
          },
          {
            name: 'NRFC owner or lessor of chartered vessels',
            rate: '4.5% final',
            base: 'Gross rentals, lease or charter fees from vessels chartered by Philippine nationals (MARINA-approved).',
            law: 'NIRC Sec. 28(B)(3)',
          },
          {
            name: 'NRFC owner or lessor of aircraft and equipment',
            rate: '7.5% final',
            base: 'Gross rentals, charters and other fees for aircraft, machineries and other equipment.',
            law: 'NIRC Sec. 28(B)(4)',
          },
          {
            name: 'NRFC interest on foreign loans',
            rate: '20% final',
            base: 'Gross interest received on foreign loans contracted on or after August 1, 1986.',
            law: 'NIRC Sec. 28(B)(5)(a)',
          },
          {
            name: 'Foreign-sourced intercorporate dividends to DC',
            rate: '0% if qualified',
            base: 'Dividends from a foreign corporation are exempt if the domestic corporation directly holds at least 20% for at least 2 years and reinvests the dividends in the Philippines within the next taxable year; otherwise taxed at RCIT.',
            law: 'NIRC Sec. 27(D)(4), as amended by CREATE (RA 11534); RR 5-2021',
          },
          {
            name: 'GOCCs, agencies and instrumentalities',
            rate: '25% RCIT (general)',
            base: 'Taxable income like similar private corporations, except the five exempt GOCCs: GSIS, SSS, HDMF (Pag-IBIG), PhilHealth (PHIC) and Local Water Districts.',
            note: 'PCSO lost its exemption under TRAIN; PAGCOR pays a 5% franchise tax on gaming income and RCIT on non-gaming commercial income.',
            law: 'NIRC Sec. 27(C), as amended by TRAIN (RA 10963) and CREATE (RA 11534)',
          },
          {
            name: 'Registered business enterprises (CREATE MORE)',
            rate: '0% / 5% / 20%',
            base: 'Income Tax Holiday (0%), 5% SCIT on Gross Income Earned (export RBEs), or 20% CIT under the Enhanced Deductions Regime (EDR) on registered activities.',
            note: 'CREATE MORE lowered EDR corporate income tax from 25% to 20%; non-registered income remains taxed at regular RCIT.',
            law: 'NIRC Secs. 27(A), 28(A)(1) and 294, as amended by CREATE MORE (RA 12066); RR 7-2025',
          },
        ],
      },
    ],
  },

  {
    id: 'partnerships-estates-and-trusts',
    title: 'Partnerships, estates and trusts',
    sections: [
      {
        heading: 'Partnerships and joint ventures',
        items: [
          {
            name: 'General professional partnership (GPP)',
            rate: '0% (pass-through)',
            base: 'Exempt as an entity; each partner includes his or her distributive share in personal gross income taxed at graduated individual rates.',
            note: 'A GPP partner cannot elect the 8% optional income tax on the GPP share, and the 40% OSD may be claimed only once (by the GPP or the partner, not both).',
            law: 'NIRC Sec. 26 and Sec. 34(L), as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Taxable business partnership',
            rate: '25% or 20% CIT',
            base: 'Net taxable income of the partnership (including unregistered partnerships and taxable joint ventures), treated like a domestic corporation.',
            law: 'NIRC Sec. 22(B) and Sec. 27(A), as amended by CREATE (RA 11534)',
          },
          {
            name: 'Partner share in taxable business partnership',
            rate: '10% final',
            base: 'Partner share in the after-tax net income of a taxable business partnership for citizens and resident aliens (20% for NRA-ETB, 25% for NRA-NETB).',
            note: 'Deemed constructively received in the same taxable year whether or not actually distributed.',
            law: 'NIRC Sec. 24(B)(2) and Sec. 73(D)',
          },
          {
            name: 'Exempt joint ventures',
            rate: '0% (pass-through)',
            base: 'Joint ventures formed for construction projects or for petroleum, coal, geothermal and other energy operations under a government service contract.',
            note: 'Co-venturers report their respective shares separately; all other joint ventures are taxed as corporations.',
            law: 'NIRC Sec. 22(B); RR 10-2012',
          },
        ],
      },
      {
        heading: 'Estates and trusts',
        items: [
          {
            name: 'Estate under judicial settlement',
            rate: 'Graduated (0%–35%)',
            base: 'Net taxable income earned by the estate during judicial administration, after deducting income properly paid or credited to heirs.',
            note: 'The old ₱20,000 personal exemption was repealed by TRAIN; income distributed to heirs is taxed to the heirs instead.',
            law: 'NIRC Secs. 60(A), 61 and 24(A), as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Irrevocable trust',
            rate: 'Graduated (0%–35%)',
            base: 'Net taxable income accumulated in the trust, after deducting income currently distributed or distributable to beneficiaries.',
            note: 'Multiple irrevocable trusts created by the same grantor for the same beneficiary are consolidated to prevent bracket splitting.',
            law: 'NIRC Secs. 60(A), 60(C) and 61',
          },
          {
            name: 'Revocable trust',
            rate: 'Grantor tax rate',
            base: 'Trust income is included directly in the gross income of the grantor when the grantor can revest title to the corpus.',
            law: 'NIRC Secs. 63 and 64',
          },
          {
            name: 'Employees pension or benefit trust',
            rate: '0% (exempt)',
            base: 'Income of a qualified trust forming part of a pension, stock bonus or profit-sharing plan for the exclusive benefit of employees.',
            law: 'NIRC Sec. 60(B)',
          },
        ],
      },
    ],
  },

  {
    id: 'withholding-tax',
    title: 'Withholding tax',
    sections: [
      {
        heading: 'Creditable (expanded) withholding tax',
        items: [
          {
            name: 'Individual professionals, brokers and talent fees',
            rate: '5% or 10%',
            base: 'Gross professional fees: 5% if annual gross income does not exceed ₱3,000,000 (with sworn declaration), or 10% if over ₱3,000,000 or without declaration.',
            note: 'Non-employee corporate directors follow these professional EWT rates; employee directors are subject to compensation withholding.',
            law: 'NIRC Sec. 57(B); RR 2-98, as amended by RR 11-2018',
          },
          {
            name: 'Corporate professionals and brokers',
            rate: '10% or 15%',
            base: 'Gross professional or brokerage fees paid to juridical entities: 10% if annual gross income does not exceed ₱720,000, or 15% if over ₱720,000.',
            law: 'NIRC Sec. 57(B); RR 2-98, as amended by RR 11-2018',
          },
          {
            name: 'Rentals of real or personal property',
            rate: '5%',
            base: 'Gross rental paid for the lease of real property or personal property (such as equipment or vehicles) used in business, net of VAT.',
            law: 'NIRC Sec. 57(B); RR 2-98, as amended by RR 11-2018',
          },
          {
            name: 'Prime contractors and subcontractors',
            rate: '2%',
            base: 'Gross payments to general engineering, building, specialty, security, janitorial and service contractors.',
            law: 'NIRC Sec. 57(B); RR 2-98, as amended by RR 11-2018',
          },
          {
            name: 'Top withholding agents (goods and services)',
            rate: '1% goods / 2% svcs',
            base: 'Regular local purchases of goods (1%) and services (2%) by BIR-designated Top Withholding Agents; 0.5% on wholesale motor vehicles, medicines and fuels from manufacturers or direct importers.',
            note: 'RR 6-2026 requires showing applicable CWT as a separate line item on invoices; EOPT repealed Sec. 34(K) so failure to withhold no longer automatically disallows the expense.',
            law: 'RR 2-98, as amended by RR 11-2018 and RR 24-2025; RR 4-2024; RR 6-2026',
          },
          {
            name: 'E-marketplaces and digital financial platforms',
            rate: '0.5%',
            base: 'Gross remittances by e-marketplace operators and DFSPs to online merchants whose annual gross remittances exceed ₱500,000.',
            note: 'RR 5-2025 restated the rate directly as 0.5% of gross remittances (previously phrased as 1% of one-half of gross remittances).',
            law: 'RR 2-98, as amended by RR 16-2023 and RR 5-2025',
          },
          {
            name: 'Compensation withholding tax',
            rate: 'Graduated (0%–35%)',
            base: 'Taxable compensation paid to employees after excluding mandatory contributions, de minimis benefits and up to ₱90,000 of 13th-month pay and other benefits.',
            law: 'NIRC Sec. 79 and Sec. 32(B)(7)(e), as amended by TRAIN (RA 10963); RR 29-2025',
          },
        ],
      },
      {
        heading: 'Fringe benefits tax and key final withholding rates',
        items: [
          {
            name: 'Fringe benefits tax (citizens, residents, NRA-ETB)',
            rate: '35% on MV / 65%',
            base: 'Grossed-up monetary value (actual monetary value divided by 65%) of taxable fringe benefits given to managerial or supervisory employees.',
            note: 'Paid quarterly by the employer (BIR Form 1603Q); benefits given to rank-and-file employees are taxed as regular compensation, not FBT.',
            law: 'NIRC Sec. 33, as amended by TRAIN (RA 10963); RR 11-2018',
          },
          {
            name: 'Fringe benefits tax (NRA-NETB)',
            rate: '25% on MV / 75%',
            base: 'Grossed-up monetary value (actual monetary value divided by 75%) of taxable fringe benefits given to an NRA-NETB.',
            law: 'NIRC Sec. 33 and Sec. 25(B); RR 11-2018',
          },
          {
            name: 'Final withholding tax on passive income',
            rate: '10% / 20% / 25%',
            base: 'Withheld at source as full and final settlement: 10% domestic dividends to residents and literary royalties, 20% bank/FCDU interest and other royalties/prizes, 25% NRA-NETB and NRFC gross income.',
            note: 'Final tax withheld is never credited against regular income tax and is excluded from the annual income tax return.',
            law: 'NIRC Sec. 57(A), Secs. 24(B), 25(B), 27(D) and 28(B), as amended by CMEPA (RA 12214)',
          },
        ],
      },
    ],
  },

  {
    id: 'estate-tax',
    title: 'Estate tax',
    sections: [
      {
        heading: 'Tax rate',
        items: [
          {
            name: 'Estate tax',
            rate: '6%',
            base: 'Net taxable estate (gross estate minus allowable deductions and surviving spouse share) of every decedent.',
            note: 'There is NO ₱250,000 exemption in estate tax (the ₱250,000 annual exemption is for donor\'s tax); Estate Tax Amnesty under RA 11956 expired on June 14, 2025.',
            law: 'NIRC Sec. 84, as amended by TRAIN (RA 10963)',
          },
        ],
      },
      {
        heading: 'Deductions for citizens and resident aliens',
        items: [
          {
            name: 'Standard deduction (citizen or resident)',
            rate: '₱5,000,000',
            base: 'Fixed deduction from gross estate with no receipts or substantiation required.',
            note: 'TRAIN repealed funeral, judicial and medical expense deductions and replaced them with this ₱5,000,000 standard deduction.',
            law: 'NIRC Sec. 86(A)(1), as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Family home',
            rate: 'Up to ₱10,000,000',
            base: 'Fair market value of the decedent\'s actual interest in the family home situated in the Philippines, capped at ₱10,000,000.',
            note: 'If the family home is conjugal or community property, only half of its value is the decedent\'s interest before applying the ₱10,000,000 cap.',
            law: 'NIRC Sec. 86(A)(7), as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Claims against the estate',
            rate: 'Actual amount',
            base: 'Valid personal debts of the decedent existing at death; debt instruments must be notarized when contracted.',
            law: 'NIRC Sec. 86(A)(2), as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Claims against insolvent persons',
            rate: 'Uncollectible part',
            base: 'Uncollectible portion of receivables against insolvent debtors, provided the full claim was included in the gross estate.',
            law: 'NIRC Sec. 86(A)(3), as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Unpaid mortgages, taxes and casualty losses',
            rate: 'Actual amount',
            base: 'Unpaid mortgages (if full property value is in gross estate), unpaid taxes accrued before death (excluding estate tax), and uninsured casualty or theft losses during settlement not claimed for income tax.',
            law: 'NIRC Sec. 86(A)(4), as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Property previously taxed (vanishing deduction)',
            rate: '20% to 100%',
            base: 'Philippine property acquired by gift or inheritance within 5 years before death: 100% (1 year or less), 80% (over 1 to 2 years), 60% (over 2 to 3 years), 40% (over 3 to 4 years), 20% (over 4 to 5 years).',
            law: 'NIRC Sec. 86(A)(5), as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Transfers for public use',
            rate: '100% of value',
            base: 'Bequests, legacies, devises or transfers to the Philippine Government or any political subdivision exclusively for public purposes.',
            law: 'NIRC Sec. 86(A)(6), as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Amount received by heirs under RA 4917',
            rate: '100% of benefit',
            base: 'Retirement benefits received by heirs from the decedent\'s employer under a qualified private benefit plan, provided the amount was included in the gross estate.',
            law: 'NIRC Sec. 86(A)(8); RA 4917',
          },
          {
            name: 'Share of the surviving spouse',
            rate: '50% of net common',
            base: 'Net share of the surviving spouse in the conjugal partnership or absolute community property after deducting common obligations.',
            law: 'NIRC Sec. 86(C)',
          },
        ],
      },
      {
        heading: 'Deductions for non-resident aliens',
        items: [
          {
            name: 'Standard deduction (non-resident alien)',
            rate: '₱500,000',
            base: 'Fixed deduction from Philippine gross estate with no substantiation required.',
            note: 'Non-resident aliens are NOT entitled to the family home deduction or RA 4917 deduction.',
            law: 'NIRC Sec. 86(B)(1), as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Proportionate ordinary deductions (NRA)',
            rate: 'PH / World ratio',
            base: 'Philippine gross estate divided by world gross estate, multiplied by total world claims, unpaid mortgages, taxes and casualty losses.',
            note: 'Vanishing deduction, transfers for public use in the Philippines and the surviving spouse\'s net share in Philippine common property are also allowed.',
            law: 'NIRC Sec. 86(B)(2)–(4) and Sec. 86(C), as amended by TRAIN (RA 10963)',
          },
        ],
      },
    ],
  },

  {
    id: 'donors-tax',
    title: 'Donor\'s tax',
    sections: [
      {
        items: [
          {
            name: 'Donor\'s tax',
            rate: '6% over ₱250,000',
            base: 'Total net gifts in excess of ₱250,000 made during the calendar year, whether the donee is a relative or a stranger.',
            note: 'The ₱250,000 annual exemption applies to donor\'s tax, NOT estate tax; TRAIN also repealed the ₱10,000 wedding dowry exemption.',
            law: 'NIRC Sec. 99, as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Transfer for insufficient consideration',
            rate: '6% on excess FMV',
            base: 'Excess of fair market value over actual consideration paid on property transfers (other than real property capital assets subject to 6% CGT).',
            note: 'A bona fide, arm\'s-length sale made in the ordinary course of business without donative intent is NOT subject to donor\'s tax.',
            law: 'NIRC Sec. 100, as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Exempt gifts (government and accredited NGOs)',
            rate: '0% (exempt)',
            base: 'Gifts to the National Government, political subdivisions, or accredited non-profit educational, charitable, religious, cultural or social welfare institutions where not more than 30% is used for administration.',
            law: 'NIRC Sec. 101, as amended by TRAIN (RA 10963)',
          },
        ],
      },
    ],
  },

  {
    id: 'vat',
    title: 'Value-added tax (VAT)',
    sections: [
      {
        heading: 'Core VAT rates',
        items: [
          {
            name: 'Standard VAT rate',
            rate: '12%',
            base: 'Gross selling price of goods or properties, landed cost of importation, and gross sales of services (accrual/invoice basis under EOPT).',
            note: 'EOPT shifted VAT on services from gross receipts to gross sales and allows an output VAT credit on uncollected credit sales under Sec. 110(D).',
            law: 'NIRC Secs. 106, 107, 108 and 110(D), as amended by EOPT (RA 11976); RR 3-2024',
          },
          {
            name: 'Zero-rated VAT sales',
            rate: '0%',
            base: 'Direct export sales, foreign-currency-paid services to non-residents, and local sales to registered export enterprises directly attributable to registered activities.',
            note: 'CREATE MORE broadened the RBE test from "directly and exclusively used" to "directly attributable"; input VAT remains creditable or refundable.',
            law: 'NIRC Secs. 106(A)(2), 108(B) and 295(D), as amended by CREATE MORE (RA 12066); RR 9-2025',
          },
          {
            name: 'VAT on digital services (including NRDSPs)',
            rate: '12%',
            base: 'Digital services consumed in the Philippines, including those supplied by Non-Resident Digital Service Providers (effective June 2, 2025).',
            note: 'For B2C (non-business consumers), the NRDSP registers and remits VAT with no input VAT credit; for B2B, Philippine business buyers (VAT-registered or non-VAT) withhold and remit via reverse charge on Form 1600-VT.',
            law: 'NIRC Secs. 105, 108-A and 114(C), as amended by RA 12023; RR 3-2025, RR 14-2025 and RMC 47-2025',
          },
          {
            name: 'Withholding VAT by government',
            rate: '5% creditable',
            base: 'Gross payments by the government, its agencies or GOCCs to VAT-registered suppliers of goods or services.',
            note: 'Since January 1, 2021, this 5% withheld VAT is CREDITABLE (not final), and the old 7% standard input VAT was abolished; actual input VAT now applies.',
            law: 'NIRC Sec. 114(C), as amended by TRAIN (RA 10963); RR 4-2021 and RMC 36-2021',
          },
        ],
      },
      {
        heading: 'Key VAT-exempt thresholds',
        items: [
          {
            name: 'General VAT registration threshold',
            rate: 'Up to ₱3,000,000',
            base: 'Annual gross sales not exceeding ₱3,000,000 are VAT-exempt (subject instead to 3% Sec. 116 percentage tax or the 8% income tax option).',
            law: 'NIRC Sec. 109(1)(CC) and Sec. 236(G), as amended by TRAIN (RA 10963) and EOPT (RA 11976)',
          },
          {
            name: 'Sale of residential dwelling (house and lot)',
            rate: 'Up to ₱3,600,000',
            base: 'Sale by real estate dealers of house and lot and other residential dwellings priced at ₱3,600,000 or less (adjusted effective January 1, 2024).',
            note: 'Sale of residential lots alone is no longer VAT-exempt since January 1, 2021.',
            law: 'NIRC Sec. 109(1)(P); RR 1-2024',
          },
          {
            name: 'Lease of residential units',
            rate: 'Up to ₱15,000/mo',
            base: 'Monthly rental per residential unit not exceeding ₱15,000, regardless of the lessor\'s total annual gross sales.',
            note: 'If monthly rent exceeds ₱15,000, VAT applies only if the lessor\'s total annual gross sales from those units exceed ₱3,000,000.',
            law: 'NIRC Sec. 109(1)(Q), as amended by TRAIN (RA 10963)',
          },
        ],
      },
    ],
  },

  {
    id: 'percentage-taxes',
    title: 'Percentage taxes',
    sections: [
      {
        heading: 'General non-VAT, carriers, franchises and communications',
        items: [
          {
            name: 'Non-VAT businesses (Sec. 116)',
            rate: '3%',
            base: 'Quarterly gross sales of persons exempt from VAT under the ₱3,000,000 threshold who did not register for VAT or elect the 8% option.',
            note: 'Reverted from the temporary 1% CREATE rate back to 3% on July 1, 2023; EOPT shifted the base to gross sales.',
            law: 'NIRC Sec. 116, as amended by CREATE (RA 11534) and EOPT (RA 11976)',
          },
          {
            name: 'Domestic common carriers and keepers of garages',
            rate: '3%',
            base: 'Quarterly gross sales of common carriers transporting passengers by land and keepers of garages.',
            note: 'Domestic carriers of cargo by land and domestic air or sea carriers (passengers or cargo) are subject to VAT (if over ₱3,000,000), not Sec. 117.',
            law: 'NIRC Sec. 117, as amended by EOPT (RA 11976)',
          },
          {
            name: 'International air and shipping carriers',
            rate: '3%',
            base: 'Quarterly gross sales derived from transport of cargo, mail and excess baggage from the Philippines to another country.',
            note: 'Passenger revenues of international carriers are exempt from both VAT and percentage tax.',
            law: 'NIRC Sec. 118, as amended by EOPT (RA 11976)',
          },
          {
            name: 'Franchises on gas and water utilities',
            rate: '2%',
            base: 'Gross sales derived from the business covered by the law granting the gas or water franchise.',
            law: 'NIRC Sec. 119, as amended by EOPT (RA 11976)',
          },
          {
            name: 'Radio and TV broadcasting franchises',
            rate: '3%',
            base: 'Gross sales of radio or TV broadcasting companies whose annual gross sales of the preceding year did not exceed ₱10,000,000.',
            note: 'Exceeding ₱10,000,000 triggers mandatory VAT registration; once VAT-registered, the option is irrevocable.',
            law: 'NIRC Sec. 119, as amended by EOPT (RA 11976)',
          },
          {
            name: 'Overseas communications tax',
            rate: '10%',
            base: 'Amount paid for every overseas dispatch, message or conversation transmitted from the Philippines by telephone, telegraph, wireless or other communication equipment.',
            note: 'Exempts the government, diplomatic services, international organizations and news services.',
            law: 'NIRC Sec. 120, as amended by EOPT (RA 11976)',
          },
        ],
      },
      {
        heading: 'Banks, financial intermediaries and insurance',
        items: [
          {
            name: 'Banks and quasi-banks (maturity 5 years or less)',
            rate: '5%',
            base: 'Gross receipts from interest, commissions, discounts from lending activities and financial leasing on instruments with remaining maturity of 5 years or less.',
            law: 'NIRC Sec. 121(a)',
          },
          {
            name: 'Banks and quasi-banks (maturity over 5 years)',
            rate: '1%',
            base: 'Gross receipts from interest, commissions, discounts from lending activities and financial leasing on instruments with remaining maturity of more than 5 years.',
            law: 'NIRC Sec. 121(a)',
          },
          {
            name: 'Banks and quasi-banks (dividends and equity shares)',
            rate: '0%',
            base: 'Dividends and equity shares in net income of subsidiaries.',
            law: 'NIRC Sec. 121(b)',
          },
          {
            name: 'Banks and quasi-banks (other gross receipts)',
            rate: '7%',
            base: 'Royalties, rentals of property, profits from exchange, net trading gains and all other gross income items.',
            law: 'NIRC Sec. 121(c)',
          },
          {
            name: 'Other non-bank financial intermediaries (Sec. 122)',
            rate: '5% / 1%',
            base: '5% on gross receipts from lending/leasing with remaining maturity of 5 years or less (and on other gross income items); 1% when remaining maturity exceeds 5 years.',
            law: 'NIRC Sec. 122',
          },
          {
            name: 'Life insurance companies',
            rate: '2%',
            base: 'Total premiums collected in money, notes, credits or any substitute for money.',
            law: 'NIRC Sec. 123',
          },
          {
            name: 'Agents of foreign insurance companies',
            rate: '4% (5% direct)',
            base: '4% of total premiums collected by authorized agents of foreign insurers; 5% if the property owner obtains insurance directly from a foreign insurer.',
            law: 'NIRC Sec. 124',
          },
        ],
      },
      {
        heading: 'Amusement, winnings, shares and repealed taxes',
        items: [
          {
            name: 'Boxing exhibitions',
            rate: '10%',
            base: 'Gross receipts of the proprietor, lessee or operator of boxing exhibitions.',
            note: 'Exempt if World or Oriental Championship in any division where at least one contender is a Filipino citizen and promoted by Filipino citizens or a 60% Filipino-owned corporation.',
            law: 'NIRC Sec. 125',
          },
          {
            name: 'Professional basketball games',
            rate: '15%',
            base: 'Gross receipts of professional basketball games.',
            note: 'Sec. 125 amusement taxes still use gross receipts (EOPT did not change Sec. 125 to gross sales).',
            law: 'NIRC Sec. 125',
          },
          {
            name: 'Cockpits, cabarets, night or day clubs',
            rate: '18%',
            base: 'Gross receipts of cockpits, cabarets, and night or day clubs (including food and drink served inside).',
            law: 'NIRC Sec. 125',
          },
          {
            name: 'Jai-alai and racetracks',
            rate: '30%',
            base: 'Gross receipts of jai-alai and racetracks, irrespective of whether admission is charged.',
            law: 'NIRC Sec. 125',
          },
          {
            name: 'Winnings in horse races',
            rate: '10% (4% special)',
            base: '10% of actual winnings net of ticket cost (4% on double, forecast, quinella and trifecta bets); 10% of prizes of owners of winning race horses.',
            law: 'NIRC Sec. 126',
          },
          {
            name: 'Stock transaction tax (listed shares)',
            rate: '0.1%',
            base: 'Gross selling price of shares listed and traded through a local stock exchange, or domestic shares listed and traded through a foreign stock exchange.',
            note: 'Cut from 0.6% to 0.1% effective July 1, 2025 under CMEPA.',
            law: 'NIRC Sec. 127(A), as amended by CMEPA (RA 12214); RR 20-2025',
          },
          {
            name: 'Initial public offering (IPO) percentage tax',
            rate: 'Repealed (0%)',
            base: 'Sale of shares of closely held corporations through an IPO is no longer subject to the 1% to 4% percentage tax.',
            law: 'NIRC Sec. 127(B), repealed by Bayanihan II (RA 11494)',
          },
          {
            name: 'POGO 5% gaming tax (Sec. 125-A)',
            rate: 'Repealed',
            base: 'Offshore gaming operations are banned and RA 11590 is repealed, though past unpaid tax liabilities up to shutdown remain collectible.',
            law: 'NIRC Sec. 125-A, repealed by Anti-POGO Act (RA 12312); RMC 13-2026',
          },
        ],
      },
    ],
  },

  {
    id: 'excise-taxes',
    title: 'Excise taxes',
    sections: [
      {
        heading: 'Alcohol (2026 rates after 6% annual indexation)',
        items: [
          {
            name: 'Distilled spirits',
            rate: '22% + ₱74.16/pf L',
            base: '22% ad valorem on net retail price per proof plus ₱74.16 specific tax per proof liter in 2026.',
            note: 'Specific rate increases by 6% every January 1 from the 2024 base of ₱66.00 (₱69.96 in 2025, ₱74.16 in 2026).',
            law: 'NIRC Sec. 141, as amended by RA 11467',
          },
          {
            name: 'Wines (still and sparkling)',
            rate: '₱70.92/liter',
            base: 'Specific tax per liter of volume capacity in 2026.',
            note: 'Increases by 6% every January 1 from the 2020 base of ₱50.00 (₱66.91 in 2025, ₱70.92 in 2026).',
            law: 'NIRC Sec. 142, as amended by RA 11467',
          },
          {
            name: 'Fermented liquors (beer, lager, ale)',
            rate: '₱48.31/liter',
            base: 'Specific tax per liter of volume capacity in 2026.',
            note: 'Increases by 6% every January 1 from the 2024 base of ₱43.00 (₱45.58 in 2025, ₱48.31 in 2026).',
            law: 'NIRC Sec. 143, as amended by RA 11467',
          },
        ],
      },
      {
        heading: 'Tobacco and vapor products (2026 rates after 5% indexation)',
        items: [
          {
            name: 'Cigarettes (packed by hand or machine)',
            rate: '₱69.46/pack',
            base: 'Specific tax per pack of 20 sticks in 2026.',
            note: 'Increases by 5% every January 1 from the 2023 base of ₱60.00 (₱63.00 in 2024, ₱66.15 in 2025, ₱69.46 in 2026).',
            law: 'NIRC Sec. 145(B)–(C), as amended by RA 11346',
          },
          {
            name: 'Cigars',
            rate: '20% + indexed',
            base: '20% ad valorem on net retail price per cigar plus an indexed specific tax per cigar.',
            law: 'NIRC Sec. 145(A), as amended by RA 11346',
          },
          {
            name: 'Heated tobacco products (HTPs)',
            rate: '₱37.63/pack',
            base: 'Specific tax per pack of 20 units (or packaging combinations up to 20 units) in 2026.',
            note: 'Increases by 5% every January 1 from the 2023 base of ₱32.50 (₱34.13 in 2024, ₱35.84 in 2025, ₱37.63 in 2026).',
            law: 'NIRC Sec. 144(B), as amended by RA 11467',
          },
          {
            name: 'Vapor products (salt nicotine)',
            rate: '₱60.20/ml',
            base: 'Specific tax per milliliter or fraction thereof of nicotine salt solution in 2026.',
            note: 'Increases by 5% every January 1 from the 2023 base of ₱52.00/ml (₱54.60 in 2024, ₱57.33 in 2025, ₱60.20 in 2026).',
            law: 'NIRC Sec. 144(C), as amended by RA 11467',
          },
          {
            name: 'Vapor products (conventional freebase)',
            rate: '₱69.46/10 ml',
            base: 'Specific tax per 10 milliliters or fraction thereof of conventional freebase or classic nicotine solution in 2026.',
            note: 'Increases by 5% every January 1 from the 2023 base of ₱60.00/10 ml (₱63.00 in 2024, ₱66.15 in 2025, ₱69.46 in 2026).',
            law: 'NIRC Sec. 144(C), as amended by RA 11467',
          },
        ],
      },
      {
        heading: 'Petroleum products',
        items: [
          {
            name: 'Gasoline, naphtha and lubricating oils',
            rate: '₱10.00/L or kg',
            base: 'Per liter of regular/unleaded gasoline, naphtha, processed gas, denatured motive alcohol and lubricating oils, or per kilogram of greases, waxes and asphalt.',
            law: 'NIRC Sec. 148, as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Diesel fuel oil and bunker fuel oil',
            rate: '₱6.00/liter',
            base: 'Per liter of volume capacity of diesel fuel oil, bunker fuel oil and similar fuel oils.',
            law: 'NIRC Sec. 148, as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Kerosene',
            rate: '₱5.00/L (₱4 av.)',
            base: 'Statutory rate of ₱5.00 per liter (₱4.00 per liter when used as aviation fuel).',
            note: 'Subject to temporary presidential suspension under RA 12316 when MOPS Dubai crude reaches US$80/barrel (non-aviation kerosene suspended under EO 125 / RMC 100-2026).',
            law: 'NIRC Sec. 148, as amended by TRAIN (RA 10963) and RA 12316; EO 125; RMC 100-2026',
          },
          {
            name: 'Aviation turbo jet fuel and avigas',
            rate: '₱4.00/liter',
            base: 'Per liter of volume capacity.',
            law: 'NIRC Sec. 148, as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Liquefied petroleum gas (LPG)',
            rate: '₱3.00/kg (₱6 mot.)',
            base: 'Statutory rate of ₱3.00 per kilogram for regular LPG, or ₱6.00 per kilogram when used as motive power (exempt if used as petrochemical raw material).',
            note: 'Regular household LPG is subject to temporary presidential suspension under RA 12316 (suspended under EO 125 / RMC 100-2026 for up to 3 months unless Dubai crude drops below US$80/barrel).',
            law: 'NIRC Sec. 148, as amended by TRAIN (RA 10963) and RA 12316; EO 125; RMC 100-2026',
          },
        ],
      },
      {
        heading: 'Automobiles',
        items: [
          {
            name: 'Automobiles up to ₱600,000',
            rate: '4%',
            base: 'Net manufacturer\'s or importer\'s selling price (net of excise and VAT) up to ₱600,000.',
            note: 'The bracket rate applies to the entire net selling price, not marginally; pick-up trucks lost their exemption effective July 1, 2025 under CMEPA.',
            law: 'NIRC Sec. 149, as amended by TRAIN (RA 10963) and CMEPA (RA 12214); RR 18-2025',
          },
          {
            name: 'Automobiles over ₱600,000 to ₱1,000,000',
            rate: '10%',
            base: 'Entire net manufacturer\'s or importer\'s selling price when over ₱600,000 up to ₱1,000,000.',
            law: 'NIRC Sec. 149, as amended by TRAIN (RA 10963) and CMEPA (RA 12214)',
          },
          {
            name: 'Automobiles over ₱1,000,000 to ₱4,000,000',
            rate: '20%',
            base: 'Entire net manufacturer\'s or importer\'s selling price when over ₱1,000,000 up to ₱4,000,000.',
            law: 'NIRC Sec. 149, as amended by TRAIN (RA 10963) and CMEPA (RA 12214)',
          },
          {
            name: 'Automobiles over ₱4,000,000',
            rate: '50%',
            base: 'Entire net manufacturer\'s or importer\'s selling price when over ₱4,000,000.',
            law: 'NIRC Sec. 149, as amended by TRAIN (RA 10963) and CMEPA (RA 12214)',
          },
          {
            name: 'Hybrid and purely electric vehicles',
            rate: '50% off / Exempt',
            base: 'Hybrid vehicles pay 50% of the applicable automobile bracket rate; purely electric vehicles are exempt from excise tax.',
            law: 'NIRC Sec. 149, as amended by TRAIN (RA 10963)',
          },
        ],
      },
      {
        heading: 'Minerals, sweetened beverages and non-essential items',
        items: [
          {
            name: 'Coal and coke',
            rate: '₱150/metric ton',
            base: 'Per metric ton of domestic or imported coal and coke.',
            law: 'NIRC Sec. 151(A)(1), as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Metallic and non-metallic minerals',
            rate: '4%',
            base: 'Actual market value of gross output at removal (or BOC import value net of excise and VAT) for metallic minerals, non-metallic minerals and quarry resources.',
            law: 'NIRC Sec. 151(A)(2)–(3), as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Indigenous petroleum',
            rate: '6%',
            base: 'Fair international market price on the first taxable sale, barter or exchange.',
            law: 'NIRC Sec. 151(A)(4), as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Large-scale metallic mining royalty and WPT',
            rate: '5% / 1%–5% + WPT',
            base: '5% royalty on gross output inside mineral reservations, or 1% to 5% margin-based royalty on mining income outside reservations (0.1% of gross output floor), plus 1% to 10% windfall profits tax.',
            note: 'Imposed in addition to the 4% mineral excise tax under Sec. 151.',
            law: 'NIRC Secs. 151-A to 151-D, added by RA 12253; RMC 93-2026',
          },
          {
            name: 'Sweetened beverages (caloric or non-caloric)',
            rate: '₱6.00/liter',
            base: 'Per liter of volume capacity of sweetened beverages using purely caloric sweeteners, purely non-caloric sweeteners, or a mix.',
            note: '100% natural fruit or vegetable juices, plain milk, ground/instant coffee and drinks using purely stevia or coconut sap sugar are exempt.',
            law: 'NIRC Sec. 150-B, inserted by TRAIN (RA 10963)',
          },
          {
            name: 'Sweetened beverages (HFCS)',
            rate: '₱12.00/liter',
            base: 'Per liter of volume capacity of sweetened beverages using high fructose corn syrup (HFCS) or in combination with any sweetener.',
            law: 'NIRC Sec. 150-B, inserted by TRAIN (RA 10963)',
          },
          {
            name: 'Non-essential goods (luxury items)',
            rate: '20%',
            base: 'Wholesale price or BOC import value (net of excise and VAT) of jewelry, perfumes, toilet waters, and yachts or pleasure vessels.',
            law: 'NIRC Sec. 150',
          },
          {
            name: 'Non-essential services (invasive cosmetics)',
            rate: '5%',
            base: 'Gross receipts (net of excise and VAT) from invasive cosmetic procedures, surgeries and body enhancements purely to alter appearance.',
            note: 'Reconstructive procedures for congenital defects, trauma, accidents or diseases are exempt; note Sec. 150-A is cosmetics and Sec. 150-B is sweetened beverages.',
            law: 'NIRC Sec. 150-A, inserted by TRAIN (RA 10963)',
          },
        ],
      },
    ],
  },

  {
    id: 'documentary-stamp-tax',
    title: 'Documentary stamp tax (DST)',
    sections: [
      {
        heading: 'Capital market and debt instruments (CMEPA updates)',
        items: [
          {
            name: 'Original issue of shares of stock',
            rate: '0.75%',
            base: 'Par value of shares issued (actual consideration for no-par shares, or actual value for stock dividends).',
            note: 'CMEPA reduced this rate from 1% (₱2.00 per ₱200) to 0.75% effective July 1, 2025.',
            law: 'NIRC Sec. 174, as amended by CMEPA (RA 12214); RR 19-2025',
          },
          {
            name: 'Secondary sale or transfer of shares',
            rate: '₱1.50 per ₱200',
            base: 'Par value of unlisted shares sold, bartered or transferred (or 50% of DST paid on original issue for no-par shares).',
            note: 'Sale, redemption or disposition of shares listed and traded through a local or foreign stock exchange is exempt from DST.',
            law: 'NIRC Sec. 175 and Sec. 199, as amended by CMEPA (RA 12214); RR 19-2025',
          },
          {
            name: 'Foreign-issued bonds, shares and debt certificates',
            rate: '0.75%',
            base: 'Transaction value of bonds, debentures, certificates of stock or indebtedness issued in foreign countries and sold or transferred in the Philippines.',
            law: 'NIRC Sec. 176, as amended by CMEPA (RA 12214); RR 19-2025',
          },
          {
            name: 'All debt instruments (loans, bonds, notes)',
            rate: '0.75%',
            base: 'Issue price of loan agreements, promissory notes, bonds and debentures; prorated over 365 days if the term is less than 1 year.',
            note: 'If multiple instruments (such as a loan agreement and a mortgage) secure a single loan, only one DST applies based on the instrument yielding the highest tax.',
            law: 'NIRC Sec. 179, as amended by CMEPA (RA 12214); RR 19-2025',
          },
          {
            name: 'Mutual fund shares and UITF certificates',
            rate: '0% (exempt)',
            base: 'Original issue, redemption or transfer of mutual fund shares and Unit Investment Trust Fund (UITF) participation certificates.',
            law: 'NIRC Sec. 199, as amended by CMEPA (RA 12214); RR 19-2025',
          },
        ],
      },
      {
        heading: 'Real property, leases, insurance and certificates',
        items: [
          {
            name: 'Deeds of sale, conveyances and donations of realty',
            rate: '₱15 per ₱1,000',
            base: 'Consideration or fair market value of real property sold, conveyed or donated, whichever is higher (effectively 1.5%).',
            note: 'TRAIN extended Sec. 196 DST to donations of real property (unless exempt under Sec. 101).',
            law: 'NIRC Sec. 196, as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Mortgages, pledges and deeds of trust',
            rate: '₱40 + ₱20/₱5k',
            base: '₱40 on the first ₱5,000 secured plus ₱20 for each ₱5,000 or fraction thereof in excess of ₱5,000.',
            law: 'NIRC Sec. 195, as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Leases and other hiring agreements',
            rate: '₱6 + ₱2/₱1k / yr',
            base: '₱6 for the first ₱2,000 plus ₱2 for every ₱1,000 or fraction thereof in excess of ₱2,000, for each year of the lease term.',
            law: 'NIRC Sec. 194, as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Life insurance policies',
            rate: 'Exempt to ₱200',
            base: 'Amount of coverage: up to ₱100,000 exempt; over ₱100k–₱300k ₱20; over ₱300k–₱500k ₱50; over ₱500k–₱750k ₱100; over ₱750k–₱1M ₱150; over ₱1M ₱200.',
            law: 'NIRC Sec. 183, as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Property insurance and fidelity bonds',
            rate: '₱0.50 per ₱4.00',
            base: 'Amount of premium charged on property insurance policies (Sec. 184) and fidelity or non-life indemnity bonds (Sec. 185), effectively 12.5%.',
            law: 'NIRC Secs. 184 and 185',
          },
          {
            name: 'Certificates',
            rate: '₱30.00',
            base: 'Each taxable certificate issued by a public officer or required by law.',
            note: 'DST is filed within 5 days after close of the month; if one party is exempt, the non-exempt party pays in full.',
            law: 'NIRC Secs. 173, 188 and 200, as amended by TRAIN (RA 10963)',
          },
        ],
      },
    ],
  },

  {
    id: 'local-taxes',
    title: 'Local taxes',
    sections: [
      {
        heading: 'Local business tax ceilings (municipal base)',
        items: [
          {
            name: 'Manufacturers, assemblers and processors',
            rate: 'Up to 0.375%',
            base: 'Graduated schedule up to 37.5% of 1% (0.375%) on preceding-year gross sales of ₱6,500,000 or more.',
            note: 'Cities may increase municipal LBT maximums by up to 50% under Sec. 151.',
            law: 'Local Government Code (RA 7160) Sec. 143(a) and Sec. 151',
          },
          {
            name: 'Wholesalers, distributors and contractors',
            rate: 'Up to 0.5%',
            base: 'Graduated schedule up to 50% of 1% (0.5%) on preceding-year gross sales or receipts of ₱2,000,000 or more.',
            law: 'Local Government Code (RA 7160) Sec. 143(b) and (e)',
          },
          {
            name: 'Exporters and essential commodities',
            rate: 'Up to 1/2 of max',
            base: 'Not more than one-half of the ceilings for manufacturers, wholesalers or retailers on basic commodities and exports.',
            law: 'Local Government Code (RA 7160) Sec. 143(c)',
          },
          {
            name: 'Retailers',
            rate: '2% / 1% excess',
            base: 'Up to 2% on the first ₱400,000 of preceding-year gross sales and up to 1% on the excess over ₱400,000.',
            note: 'For cities under Sec. 151, the maximum rises by 50% to 3% on the first ₱400,000 and 1.5% on the excess.',
            law: 'Local Government Code (RA 7160) Sec. 143(d) and Sec. 151',
          },
          {
            name: 'Banks and other financial institutions',
            rate: 'Up to 0.5%',
            base: 'Up to 50% of 1% on preceding-year gross receipts from interest, commissions, discounts, lending, financial leasing, dividends and rentals.',
            law: 'Local Government Code (RA 7160) Sec. 143(f)',
          },
          {
            name: 'Peddlers and other businesses',
            rate: '₱50 / Up to 2%',
            base: 'Up to ₱50 per year for peddlers; up to 2% of preceding-year gross sales for other businesses not otherwise enumerated.',
            law: 'Local Government Code (RA 7160) Sec. 143(g)–(h)',
          },
        ],
      },
      {
        heading: 'Real property tax and RPVARA (RA 12001)',
        items: [
          {
            name: 'Basic real property tax (provinces)',
            rate: 'Up to 1%',
            base: 'Assessed value (fair market value multiplied by assessment level) of real property located in a province.',
            law: 'Local Government Code (RA 7160) Sec. 233(a)',
          },
          {
            name: 'Basic real property tax (cities and Metro Manila)',
            rate: 'Up to 2%',
            base: 'Assessed value of real property located in a city or in a municipality within Metro Manila.',
            law: 'Local Government Code (RA 7160) Sec. 233(b)',
          },
          {
            name: 'Special Education Fund (SEF) levy',
            rate: '1%',
            base: 'Assessed value of real property, collected in addition to basic real property tax.',
            law: 'Local Government Code (RA 7160) Sec. 235',
          },
          {
            name: 'Additional ad valorem tax on idle lands',
            rate: 'Up to 5%',
            base: 'Assessed value of uncultivated or unimproved idle lands, in addition to basic RPT and SEF.',
            law: 'Local Government Code (RA 7160) Sec. 236',
          },
          {
            name: 'RPVARA first-year RPT increase cap',
            rate: 'Max 6% increase',
            base: 'In the first year a DOF/BLGF-approved Schedule of Market Values (SMV) takes effect, any increase in basic RPT, SEF or idle land tax is capped at 6% over the prior assessment.',
            note: 'RPVARA establishes a single SMV updated every 3 years for both national and local taxes; its 2-year RPT penalty amnesty expired on July 5, 2026.',
            law: 'RPVARA (RA 12001) Secs. 29 and 30',
          },
        ],
      },
      {
        heading: 'Transfer, professional, community and local amusement taxes',
        items: [
          {
            name: 'Local transfer tax on real property',
            rate: '0.5% / 0.75% max',
            base: 'Consideration or fair market value, whichever is higher: up to 0.5% in provinces, or up to 0.75% in cities and Metro Manila municipalities.',
            note: 'Paid by the seller, donor or transferor within 60 days from execution of the deed or from the decedent\'s death.',
            law: 'Local Government Code (RA 7160) Sec. 135 and Sec. 151',
          },
          {
            name: 'Professional tax',
            rate: 'Up to ₱300/year',
            base: 'Annual tax on each person engaged in a profession requiring a government licensure exam (such as CPAs, lawyers and doctors).',
            note: 'Professionals exclusively employed by the government are exempt.',
            law: 'Local Government Code (RA 7160) Sec. 139',
          },
          {
            name: 'Community tax (individuals)',
            rate: '₱5 + ₱1/₱1,000',
            base: '₱5 basic tax plus ₱1 for every ₱1,000 of income from business, profession or property, with the additional tax capped at ₱5,000 (total max ₱5,005).',
            law: 'Local Government Code (RA 7160) Sec. 157',
          },
          {
            name: 'Community tax (corporations)',
            rate: '₱500 + ₱2/₱5,000',
            base: '₱500 basic tax plus ₱2 for every ₱5,000 of assessed real property and gross receipts, with the additional tax capped at ₱10,000 (total max ₱10,500).',
            law: 'Local Government Code (RA 7160) Sec. 158',
          },
          {
            name: 'Local amusement tax on admission',
            rate: 'Up to 10%',
            base: 'Gross receipts from admission fees of theaters, cinemas, concert halls, circuses and boxing stadia.',
            law: 'Local Government Code (RA 7160) Sec. 140, as amended by RA 9640',
          },
        ],
      },
    ],
  },

  {
    id: 'preferential-taxation',
    title: 'Preferential taxation',
    sections: [
      {
        heading: 'Senior citizens, PWDs and BMBEs',
        items: [
          {
            name: 'Senior citizen and PWD discount plus VAT exemption',
            rate: '20% off, VAT-exempt',
            base: '20% discount and VAT exemption on covered goods and services (such as medicines, dining, hotels and domestic transport) for exclusive personal use.',
            note: 'The sale is VAT-exempt, not zero-rated, so take out the 12% VAT first, then apply the 20%. Sellers claim the discount as a deduction; under RR 7-2026, parties in pharmaceutical burden-sharing agreements deduct only the share they actually bear.',
            law: 'RA 9994 (Expanded Senior Citizens Act); RA 10754 (PWD Act); RR 7-2010, as amended by RR 7-2026',
          },
          {
            name: 'Barangay Micro Business Enterprise (BMBE)',
            rate: '0% income tax',
            base: 'Income from registered BMBE operations for enterprises with total assets not exceeding ₱3,000,000 (excluding land where the office or plant sits).',
            note: 'Excludes licensed professionals; BMBEs are NOT exempt from VAT, percentage tax or withholding taxes.',
            law: 'RA 9178 (BMBE Act of 2002)',
          },
        ],
      },
      {
        heading: 'CREATE MORE incentives for registered enterprises',
        items: [
          {
            name: 'Income Tax Holiday (ITH)',
            rate: '0% (4 to 7 yrs)',
            base: 'Exemption from corporate income tax on registered projects or activities for 4 to 7 years depending on location and industry tier.',
            note: 'Exempts income tax on registered activities only; passive income, non-registered income and withholding obligations still apply.',
            law: 'NIRC Secs. 294(A) and 296, as amended by CREATE MORE (RA 12066)',
          },
          {
            name: 'Special Corporate Income Tax (SCIT)',
            rate: '5% of GIE',
            base: 'Gross Income Earned of qualified registered export enterprises, in lieu of all national and local taxes and local fees.',
            note: 'Available to export enterprises after ITH (or immediately); RBEs under SCIT are NOT subject to the 2% RBELT.',
            law: 'NIRC Sec. 294(B), as amended by CREATE MORE (RA 12066)',
          },
          {
            name: 'Enhanced Deductions Regime (EDR)',
            rate: '20% CIT + extras',
            base: 'Reduced 20% CIT on taxable income from registered activities plus enhanced deductions: 100% power, 50% labor, 100% R&D and training, 50% domestic input, 10% building/20% machinery depreciation, and 50% trade fairs.',
            note: 'CREATE MORE cut the EDR CIT rate from 25% to 20% and doubled the extra power deduction from 50% to 100%.',
            law: 'NIRC Sec. 294(C), as amended by CREATE MORE (RA 12066); RR 7-2025',
          },
          {
            name: 'RBE Local Tax (RBELT)',
            rate: 'Up to 2% gross',
            base: 'Gross income of RBEs under ITH or EDR, imposed by LGU ordinance in lieu of all local taxes, fees and charges.',
            note: 'Cannot be imposed on export enterprises availing of the 5% SCIT.',
            law: 'NIRC Sec. 294(F), added by CREATE MORE (RA 12066)',
          },
          {
            name: 'RBE VAT zero-rating and duty exemption',
            rate: '0% VAT / 0% duty',
            base: 'Local purchases and importations directly attributable to the registered project or activity of qualified export enterprises (and qualified high-value domestic enterprises).',
            law: 'NIRC Sec. 294(D)–(E) and Sec. 295(D), as amended by CREATE MORE (RA 12066); RR 9-2025 and RR 1-2026',
          },
        ],
      },
    ],
  },

  {
    id: 'penalties',
    title: 'Penalties',
    sections: [
      {
        heading: 'Civil surcharges and interest (EOPT tiers)',
        items: [
          {
            name: 'Regular surcharge (medium and large)',
            rate: '25%',
            base: 'Tax due for failure to file a return, late payment, or failure to pay deficiency tax on time, for medium (₱20M to <₱1B) and large (₱1B+) taxpayers.',
            note: 'EOPT repealed the 25% wrong-venue surcharge under the "file and pay anywhere" rule.',
            law: 'NIRC Sec. 248(A), as amended by EOPT (RA 11976); RR 6-2024 and RR 8-2024',
          },
          {
            name: 'Reduced surcharge (micro and small)',
            rate: '10%',
            base: 'Tax due for late filing or late payment by micro (<₱3,000,000 sales) and small (₱3,000,000 to <₱20,000,000) taxpayers.',
            law: 'NIRC Sec. 248(A), as amended by EOPT (RA 11976); RR 6-2024',
          },
          {
            name: 'Fraud or willful neglect surcharge',
            rate: '50%',
            base: 'Tax or deficiency tax in case of willful neglect to file a return or filing a false or fraudulent return (such as over 30% under-declaration of sales or overstatement of deductions).',
            note: 'Applies at 50% to ALL taxpayer tiers, including micro and small taxpayers.',
            law: 'NIRC Sec. 248(B); RR 6-2024',
          },
          {
            name: 'Deficiency and delinquency interest (medium/large)',
            rate: '12% per year',
            base: 'Unpaid basic tax per annum (double the 6% legal interest rate) from the date prescribed for payment until fully paid.',
            note: 'Deficiency interest and delinquency interest are never imposed simultaneously on the same unpaid tax.',
            law: 'NIRC Sec. 249, as amended by TRAIN (RA 10963)',
          },
          {
            name: 'Reduced interest (micro and small)',
            rate: '6% per year',
            base: 'Unpaid basic tax per annum for micro and small taxpayers (50% of the regular 12% interest rate).',
            law: 'NIRC Sec. 249, as amended by EOPT (RA 11976); RR 6-2024',
          },
        ],
      },
      {
        heading: 'Information returns and compromise',
        items: [
          {
            name: 'Failure to file information returns',
            rate: '₱1,000 / ₱500',
            base: '₱1,000 per failure capped at ₱25,000 per year for medium/large taxpayers, reduced to ₱500 per failure capped at ₱12,500 per year for micro and small taxpayers.',
            law: 'NIRC Sec. 250, as amended by EOPT (RA 11976); RR 6-2024',
          },
          {
            name: 'Compromise penalty (in lieu of prosecution)',
            rate: '₱1,000 to ₱50,000',
            base: 'Schedule of suggested compromise amounts in lieu of criminal prosecution (such as Sec. 255 late filing); micro and small taxpayers get a 50% reduction on Secs. 113, 237 and 238 invoicing/bookkeeping violations.',
            note: 'Compromise penalties are voluntary and cannot be imposed without the taxpayer\'s consent; the 50% EOPT cut does not apply to Sec. 255 late filing/non-payment.',
            law: 'NIRC Sec. 204(A) and Sec. 255; RMO 7-2015; RR 6-2024',
          },
          {
            name: 'Minimum compromise of assessed basic tax',
            rate: '10% / 40% min',
            base: 'Minimum settlement of basic assessed tax under Sec. 204(A): 10% for financial incapacity, or 40% for doubtful validity and other cases.',
            note: 'Lower offers or basic tax exceeding ₱1,000,000 require National Evaluation Board approval.',
            law: 'NIRC Sec. 204(A); RR 30-2002',
          },
        ],
      },
    ],
  },
];
