import React from 'react';
import { Card } from '../common/Card';
import { AUDIT_CHECKLISTS, AUDIT_FLOWS } from '../../data/resources/audit';
import { FlowChart } from './FlowChart';
import { SubTabs } from './SubTabs';

const Flows = () => (
  <div className="space-y-6">
    {AUDIT_FLOWS.map((f) => (
      <Card key={f.id} className="p-4 sm:p-6"><FlowChart flow={f} /></Card>
    ))}
  </div>
);

const Checklists = () => (
  <div className="space-y-5">
    {AUDIT_CHECKLISTS.map((c) => (
      <Card key={c.id} className="p-5">
        <h3 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50">{c.title}</h3>
        <ul className="mt-2 divide-y divide-slate-100 dark:divide-slate-800">
          {c.items.map((i) => (
            <li key={i.procedure} className="py-3 grid gap-x-5 gap-y-1 sm:grid-cols-[1fr_12rem]">
              <span className="text-sm text-slate-700 dark:text-slate-200">{i.procedure}</span>
              <span className="sm:text-right text-sm font-semibold text-blue-600 dark:text-blue-400">{i.assertion}</span>
            </li>
          ))}
        </ul>
      </Card>
    ))}
  </div>
);

export const AuditReference: React.FC = () => (
  <SubTabs tabs={[{ id: 'flow', label: 'Audit flow chart', content: <Flows /> }, { id: 'checklists', label: 'Checklists by account', content: <Checklists /> }]} />
);
