import { expect, test } from 'vitest';
import { topicsFor } from '../../lib/topics';
import { AFAR_SOLUTIONS } from './afarSolutions';
import { AUDIT_CHECKLISTS, AUDIT_FLOWS } from './audit';
import { BIR_FORMS } from './birForms';
import { FAR_SOLUTIONS } from './farSolutions';
import { MAS_FORMULAS } from './masFormulas';
import { RFBT_LATIN } from './rfbtLatin';
import { RFBT_PERIODS } from './rfbtPeriods';
import { RFBT_RULES } from './rfbtRules';
import { TAX_RATES } from './taxRates';
import { TAX_REMEDY_DATES, TAX_REMEDY_FLOWS } from './taxRemedies';

const unique = (xs: string[]) => expect(xs.filter((x, i) => xs.indexOf(x) !== i)).toEqual([]);

test('reference content has unique keys and real MAS topics', () => {
  unique([...TAX_RATES, ...AUDIT_CHECKLISTS].map((g) => g.id));
  unique([...AUDIT_FLOWS, ...TAX_REMEDY_FLOWS].map((f) => f.id));
  unique(TAX_REMEDY_DATES.map((d) => d.what));
  unique(MAS_FORMULAS.flatMap((g) => g.formulas.map((f) => f.id)));
  for (const s of TAX_RATES.flatMap((g) => g.sections)) unique(s.items.map((i) => i.name + i.rate));
  for (const g of AUDIT_CHECKLISTS) unique(g.items.map((i) => i.procedure));
  for (const g of MAS_FORMULAS) expect(topicsFor('MAS')).toContain(g.topic);
});

test('FAR, AFAR, RFBT and BIR form content has unique keys and real topics', () => {
  for (const [code, groups] of [['FAR', FAR_SOLUTIONS], ['AFAR', AFAR_SOLUTIONS], ['RFBT', RFBT_RULES], ['RFBT', RFBT_PERIODS]] as const) {
    unique(groups.map((g) => g.id));
    for (const g of groups) expect(topicsFor(code)).toContain(g.topic);
  }
  unique([...FAR_SOLUTIONS, ...AFAR_SOLUTIONS].flatMap((g) => g.items.map((i) => i.id)));
  for (const i of [...FAR_SOLUTIONS, ...AFAR_SOLUTIONS].flatMap((g) => g.items)) {
    unique(i.formulas);
    unique(i.steps ?? []);
  }
  for (const g of RFBT_RULES) {
    unique(g.rules.map((r) => r.rule));
    unique(g.requisites.map((r) => r.what));
    for (const r of g.rules) {
      expect(r.exceptions, r.rule).not.toHaveLength(0);
      unique(r.exceptions);
    }
    for (const r of g.requisites) unique(r.items);
  }
  for (const g of RFBT_PERIODS) unique(g.periods.map((p) => p.what));
  unique(RFBT_LATIN.flatMap((g) => g.terms.map((t) => t.term.toLowerCase())));
  for (const g of BIR_FORMS) unique(g.forms.map((f) => f.form + f.name));
});
