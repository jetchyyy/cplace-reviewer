import { expect, test } from 'vitest';
import { topicsFor } from '../../lib/topics';
import { AUDIT_CHECKLISTS, AUDIT_FLOWS } from './audit';
import { MAS_FORMULAS } from './masFormulas';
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
