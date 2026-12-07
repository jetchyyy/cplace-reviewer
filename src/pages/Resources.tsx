import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Activity, BookOpenCheck, Calculator, FileText, Gavel, Key, ListTree, Scale } from 'lucide-react';
import { TopicStudy } from '../components/resources/TopicStudy';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Card } from '../components/common/Card';
import { InlineLoader } from '../components/common/Loader';
import { inputClass } from '../components/auth/styles';
import formulasData from '../data/formulas.json';

// Each tab's content downloads when first opened; together they're large for mobile data.
const AuditReference = lazy(() => import('../components/resources/AuditReference').then((m) => ({ default: m.AuditReference })));
const MasFormulas = lazy(() => import('../components/resources/MasFormulas').then((m) => ({ default: m.MasFormulas })));
const RfbtReference = lazy(() => import('../components/resources/RfbtReference').then((m) => ({ default: m.RfbtReference })));
const SolutionGuides = lazy(() => import('../components/resources/SolutionGuides').then((m) => ({ default: m.SolutionGuides })));
const TaxReference = lazy(() => import('../components/resources/TaxReference').then((m) => ({ default: m.TaxReference })));
const TABS = ['topics', 'solutions', 'formulas', 'mas', 'rfbt', 'tax', 'audit', 'mnemonics'] as const;
type Tab = (typeof TABS)[number];

export const Resources: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const rawTab = params.get('tab');
  const activeTab: Tab = TABS.includes(rawTab as Tab) ? (rawTab as Tab) : 'topics';
  const setActiveTab = (tab: Tab) => {
    const p = new URLSearchParams(params);
    p.set('tab', tab);
    setParams(p, { replace: true });
  };

  // Narrow windows scroll the tab bar sideways; keep the open tab in view.
  const tabBar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const bar = tabBar.current;
    const tab = bar?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (bar && tab) bar.scrollLeft = tab.offsetLeft - bar.offsetLeft - 16;
  }, [activeTab]);

  const tabs = [
    { id: 'topics', label: 'By Topic', icon: ListTree },
    { id: 'solutions', label: 'FAR & AFAR Solutions', icon: BookOpenCheck },
    { id: 'formulas', label: 'Accounting Formulas', icon: Activity },
    { id: 'mas', label: 'MAS Formulas', icon: Calculator },
    { id: 'rfbt', label: 'RFBT Laws & Terms', icon: Gavel },
    { id: 'tax', label: 'Tax Rates, Remedies & Forms', icon: Scale },
    { id: 'audit', label: 'Audit Flow & Checklists', icon: FileText },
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
          Study any syllabus topic by reading its key facts, terms and flashcards, or browse solution guides, formulas, RFBT rules, tax rates, BIR forms, audit flow charts and mnemonics.
        </p>
      </div>

      {/* Phones pick from a list: eight tabs don't fit across. */}
      <div className="md:hidden mb-6">
        <label htmlFor="resource-tab" className="block mb-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200">Choose a resource</label>
        <select id="resource-tab" value={activeTab} onChange={(e) => setActiveTab(e.target.value as Tab)} className={inputClass}>
          {tabs.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
        </select>
      </div>

      {/* Tabs list */}
      <div ref={tabBar} className="hidden md:flex gap-1.5 overflow-x-auto pb-3 mb-6 scrollbar-hide border-b border-slate-50 dark:border-slate-800/80">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={activeTab === tab.id}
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

        <Suspense fallback={<InlineLoader label="Opening" />}>
          {activeTab === 'solutions' && <SolutionGuides />}
          {activeTab === 'mas' && <MasFormulas />}
          {activeTab === 'rfbt' && <RfbtReference />}
          {activeTab === 'tax' && <TaxReference />}
          {activeTab === 'audit' && <AuditReference />}
        </Suspense>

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
                <li>&bull; <strong>Casinos:</strong> Exceeding <strong>P5,000,000</strong> (or equivalent in foreign currency).</li>
              </ul>
            </Card>
          </div>
        )}

      </div>
    </PageWrapper>
  );
};
export default Resources;
