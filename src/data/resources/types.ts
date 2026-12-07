/** Reference content on the Resources page. */

export interface RateItem {
  /** What is taxed, e.g. "Donor's tax". */
  name: string;
  /** Short and scannable, e.g. "6%", "₱15,000 + 20%". */
  rate: string;
  /** What the rate applies to, including any deduction or exemption. */
  base: string;
  /** Common trap, exception or who is covered. One sentence. */
  note?: string;
  /** Legal basis, e.g. "NIRC Sec. 99, as amended by TRAIN". */
  law: string;
}

export interface RateGroup {
  id: string;
  /** Plain topic heading, e.g. "Percentage taxes". */
  title: string;
  sections: { heading?: string; items: RateItem[] }[];
}

/**
 * A flow chart, read top to bottom. A decision splits into branches; each branch is its
 * own short list of steps. Steps after a decision continue for the branches that don't end.
 */
export type FlowNode =
  | { kind: 'step'; title: string; detail?: string; deadline?: string; basis?: string }
  | { kind: 'decision'; question: string; branches: { label: string; nodes: FlowNode[] }[] }
  | { kind: 'end'; title: string; detail?: string };

export interface Flow {
  id: string;
  title: string;
  intro: string;
  nodes: FlowNode[];
}

/** A deadline worth memorising on its own. */
export interface KeyDate {
  what: string;
  deadline: string;
  countedFrom: string;
  basis: string;
}

export interface ChecklistGroup {
  id: string;
  title: string;
  /** Assertions first in mind: which one each procedure tests. */
  items: { procedure: string; assertion: string }[];
}

export interface FormulaItem {
  id: string;
  name: string;
  /** Plain text with × ÷ − + =. */
  formula: string;
  /** What the number tells you, in one simple sentence. */
  meaning: string;
  /** How a manager uses it, e.g. "Accept if above zero." */
  decision: string;
  /** Short worked example with numbers that check out. */
  example?: string;
}

export interface FormulaGroup {
  id: string;
  /** A topic from the MAS coverage in subjects.json, word for word. */
  topic: string;
  formulas: FormulaItem[];
}

/** How to solve one kind of FAR or AFAR problem. */
export interface SolutionItem {
  id: string;
  /** The kind of problem, e.g. "Goodwill with non-controlling interest". */
  name: string;
  /** Plain text with × ÷ − + =. One formula per entry. */
  formulas: string[];
  /** Short steps in solving order, when a formula alone isn't enough. */
  steps?: string[];
  /** The mistake examiners set up. One sentence. */
  trap?: string;
  /** Worked example with numbers that check out. */
  example: string;
}

export interface SolutionGroup {
  id: string;
  /** A FAR or AFAR topic from subjects.json, word for word. */
  topic: string;
  items: SolutionItem[];
}

export interface LawRule {
  /** The general rule, in one sentence. */
  rule: string;
  exceptions: string[];
  basis: string;
}

export interface Requisites {
  /** What needs them, e.g. "Valid tender of payment and consignation". */
  what: string;
  items: string[];
  /** One sentence, e.g. what happens when one is missing. */
  note?: string;
  basis: string;
}

export interface LawGroup {
  id: string;
  /** An RFBT topic from subjects.json, word for word. */
  topic: string;
  rules: LawRule[];
  requisites: Requisites[];
}

export interface PeriodGroup {
  id: string;
  /** An RFBT topic from subjects.json, word for word. */
  topic: string;
  periods: KeyDate[];
}

export interface LatinGroup {
  id: string;
  /** Area of law, e.g. "Obligations and contracts". */
  title: string;
  terms: { term: string; meaning: string; /** How it shows up in RFBT. One sentence. */ use: string }[];
}

export interface BirForm {
  /** Form number, e.g. "2550Q". */
  form: string;
  name: string;
  /** Who files it. */
  who: string;
  deadline: string;
  /** Filing platform, e.g. "eFPS if mandated; eBIRForms for everyone else". */
  platform: string;
  /** Where to submit and pay. */
  where: string;
  /** Attachments, changes or a common trap. One sentence. */
  note?: string;
  basis: string;
}

export interface BirFormGroup {
  id: string;
  title: string;
  forms: BirForm[];
}
