import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookOpen, FileText, Activity, Key, Scale, Award, ListTree } from 'lucide-react';
import { TopicStudy } from '../components/resources/TopicStudy';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Card } from '../components/common/Card';
import formulasData from '../data/formulas.json';

export const Resources: React.FC = () => {
  type Tab = 'topics' | 'formulas' | 'tax' | 'audit' | 'mnemonics';
  const [params, setParams] = useSearchParams();
  const rawTab = params.get('tab');
  const activeTab: Tab = (['topics', 'formulas', 'tax', 'audit', 'mnemonics'] as const).includes(rawTab as Tab) ? (rawTab as Tab) : 'topics';
  const setActiveTab = (tab: Tab) => {
    const p = new URLSearchParams(params);
    p.set('tab', tab);
    setParams(p, { replace: true });
  };

  const tabs = [
    { id: 'topics', label: 'By Topic', icon: ListTree },
    { id: 'formulas', label: 'Accounting Formulas', icon: Activity },
    { id: 'tax', label: 'Tax Rates Summary', icon: Scale },
    { id: 'audit', label: 'Audit Checklists', icon: FileText },
    { id: 'mnemonics', label: 'Study Mnemonics', icon: Key },
  ];

  return (
    <PageWrapper>
      {/* Title */}
      <div className="text-left mb-8">
        <h2 className="font-display font-extrabold text-2xl text-slate-800 dark:text-slate-100">
          Study Resources
        </h2>
        <p className="text-xs text-slate-400 font-medium mt-0.5">
          Study any syllabus topic by reading its key facts, terms and flashcards, or browse formulas, tax tables, audit checklists and mnemonics.
        </p>
      </div>

      {/* Tabs list */}
      <div className="flex gap-1.5 overflow-x-auto pb-3 mb-6 scrollbar-hide border-b border-slate-50 dark:border-slate-800/80">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/10'
                  : 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200/40 dark:border-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <div className="space-y-6">
        {activeTab === 'topics' && <TopicStudy />}

        {/* Formulas Panel */}
        {activeTab === 'formulas' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {formulasData.map((f) => (
              <Card key={f.id} className="p-5 border-t-4 border-t-blue-500">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-display font-bold text-sm text-slate-800 dark:text-slate-100">
                    {f.name}
                  </h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400">
                    {f.subjectCode}
                  </span>
                </div>
                
                {/* Equation Block */}
                <div className="bg-slate-50 dark:bg-slate-850 p-3 rounded-xl border border-slate-100 dark:border-slate-800 font-mono text-xs md:text-sm font-semibold text-blue-700 dark:text-blue-400 mb-4 select-all text-center">
                  {f.equation}
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                  {f.explanation}
                </p>

                {/* Variables */}
                <div className="space-y-1 mb-4 pt-3 border-t border-slate-50 dark:border-slate-800/80">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Variable Details</span>
                  <ul className="list-disc pl-4 space-y-1">
                    {f.variables.map((v, idx) => (
                      <li key={idx} className="text-xs text-slate-500 dark:text-slate-400">{v}</li>
                    ))}
                  </ul>
                </div>

                {/* Example */}
                <div className="bg-slate-50/50 dark:bg-slate-900/50 p-2.5 rounded-lg text-[11px] leading-relaxed text-slate-400 italic">
                  <strong>Example:</strong> {f.example}
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Tax Rates Panel */}
        {activeTab === 'tax' && (
          <div className="space-y-6 max-w-3xl mx-auto text-left">
            {/* TRAIN Graduated Tax */}
            <Card className="p-6">
              <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 mb-2">
                Individual Income Tax Table (TRAIN Law)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                Effective January 1, 2023 onwards, as mandated under Republic Act No. 10963.
              </p>
              
              <div className="overflow-x-auto">
                <table className="w-full text-xs font-medium text-slate-500 dark:text-slate-400">
                  <thead className="bg-slate-50 dark:bg-slate-800 text-[10px] text-slate-400 uppercase tracking-wider">
                    <tr>
                      <th className="p-3">Taxable Income Range</th>
                      <th className="p-3">Basic Tax</th>
                      <th className="p-3">Marginal Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                    <tr>
                      <td className="p-3 font-bold text-slate-700 dark:text-slate-300">Not over P250,000</td>
                      <td className="p-3">None</td>
                      <td className="p-3">0%</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-slate-700 dark:text-slate-300">P250,000 to P400,000</td>
                      <td className="p-3">None</td>
                      <td className="p-3">15% of excess over P250,000</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-slate-700 dark:text-slate-300">P400,000 to P800,000</td>
                      <td className="p-3">P22,500</td>
                      <td className="p-3">20% of excess over P400,000</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-slate-700 dark:text-slate-300">P800,000 to P2,000,000</td>
                      <td className="p-3">P102,500</td>
                      <td className="p-3">25% of excess over P800,000</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-slate-700 dark:text-slate-300">P2,000,000 to P8,000,000</td>
                      <td className="p-3">P402,500</td>
                      <td className="p-3">30% of excess over P2,000,000</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-slate-700 dark:text-slate-300">Over P8,000,000</td>
                      <td className="p-3">P2,202,500</td>
                      <td className="p-3">35% of excess over P8,000,000</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Corporate Income Tax (CREATE) */}
            <Card className="p-6">
              <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 mb-2">
                Corporate Income Tax Rates (CREATE Law)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                Corporate tax frameworks established under Republic Act No. 11534.
              </p>

              <ul className="space-y-4">
                <li className="p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 flex justify-between items-start gap-4">
                  <div>
                    <h5 className="text-xs font-bold text-slate-700 dark:text-slate-200">Regular Corporate Income Tax (RCIT) - General</h5>
                    <p className="text-[10px] text-slate-400 mt-0.5">Applied to standard domestic and resident foreign corporations.</p>
                  </div>
                  <span className="text-sm font-extrabold text-blue-600 shrink-0">25% Rate</span>
                </li>
                <li className="p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 flex justify-between items-start gap-4">
                  <div>
                    <h5 className="text-xs font-bold text-slate-700 dark:text-slate-200">Regular Corporate Income Tax (RCIT) - MSMEs</h5>
                    <p className="text-[10px] text-slate-400 mt-0.5">Assets &lt;= P100M (excl. land) AND taxable income &lt;= P5M.</p>
                  </div>
                  <span className="text-sm font-extrabold text-teal-600 shrink-0">20% Rate</span>
                </li>
                <li className="p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 flex justify-between items-start gap-4">
                  <div>
                    <h5 className="text-xs font-bold text-slate-700 dark:text-slate-200">Minimum Corporate Income Tax (MCIT)</h5>
                    <p className="text-[10px] text-slate-400 mt-0.5">Applied beginning 4th year of operations if MCIT is higher than RCIT.</p>
                  </div>
                  <span className="text-sm font-extrabold text-amber-600 shrink-0">2% of Gross Income</span>
                </li>
              </ul>
            </Card>
          </div>
        )}

        {/* Audit Panel */}
        {activeTab === 'audit' && (
          <div className="space-y-6 max-w-3xl mx-auto text-left">
            <Card className="p-6">
              <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 mb-3 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                Substantive Auditing Procedures
              </h3>
              
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-bold text-blue-600 uppercase mb-1">1. Cash Audit Checklist</h4>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <li>Perform independent cash counts of petty cash funds.</li>
                    <li>Verify bank reconciliation statements & scan cut-off bank statements.</li>
                    <li>Test for window-dressing, kiting, and lapping controls.</li>
                  </ul>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-blue-600 uppercase mb-1">2. Inventory Audit Checklist</h4>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <li>Observe physical inventory counts & run tags tracking checks.</li>
                    <li>Verify FOB shipping term cut-offs for purchases & sales.</li>
                    <li>Test Lower of Cost or Net Realizable Value (LCNRV) calculations.</li>
                  </ul>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-blue-600 uppercase mb-1">3. Receivables Audit Checklist</h4>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <li>Send positive confirmations for large customer account balances.</li>
                    <li>Evaluate historical bad debts schedules & aging of accounts.</li>
                    <li>Perform subsequent collection testing after the balance sheet date.</li>
                  </ul>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Mnemonics Panel */}
        {activeTab === 'mnemonics' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
            <Card className="p-5 border-l-4 border-l-purple-500">
              <h4 className="font-display font-bold text-sm text-purple-600 dark:text-purple-400 uppercase tracking-wider mb-2">
                DEAD CLIC (Accounting Debits/Credits)
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                Helps remember which accounts are increased by debits versus credits.
              </p>
              <div className="grid grid-cols-2 gap-3 text-xs font-semibold bg-slate-50 dark:bg-slate-850 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                <div>
                  <span className="block font-bold text-slate-700 dark:text-slate-200 border-b pb-1 mb-1">DEBIT (DEAD)</span>
                  <span className="block text-blue-600">&bull; Debits increase</span>
                  <span>&bull; Expenses</span>
                  <span>&bull; Assets</span>
                  <span>&bull; Drawings (Dividends)</span>
                </div>
                <div>
                  <span className="block font-bold text-slate-700 dark:text-slate-200 border-b pb-1 mb-1">CREDIT (CLIC)</span>
                  <span className="block text-teal-600">&bull; Credits increase</span>
                  <span>&bull; Liabilities</span>
                  <span>&bull; Income (Revenues)</span>
                  <span>&bull; Capital (Equity)</span>
                </div>
              </div>
            </Card>

            <Card className="p-5 border-l-4 border-l-amber-500">
              <h4 className="font-display font-bold text-sm text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-2">
                AMLA COVERED TRANSACTIONS
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                Helps remember thresholds triggering Covered Transaction Reports (CTRs) under AMLA.
              </p>
              <ul className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400 pl-1">
                <li>&bull; <strong>General:</strong> Exceeding <strong>P500,000</strong> within 1 banking day.</li>
                <li>&bull; <strong>Jewelry Dealers:</strong> Exceeding <strong>P1,000,000</strong>.</li>
                <li>&bull; <strong>Casinos:</strong> Exceeding <strong>P5,000,050</strong> (or equivalent in foreign currency).</li>
              </ul>
            </Card>
          </div>
        )}

      </div>
    </PageWrapper>
  );
};
export default Resources;
