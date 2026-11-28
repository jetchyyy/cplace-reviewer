import React from 'react';
import { HelpCircle, Scale, Award, Info, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Ody } from '../components/common/Ody';
import { Card } from '../components/common/Card';

export const AboutCPA: React.FC = () => {
  const faqs = [
    {
      q: "What is the passing grade requirement for the CPALE?",
      a: "To pass the Philippine Certified Public Accountant Licensure Examination (CPALE), a candidate must obtain a general average of at least seventy-five percent (75%), with no grade lower than sixty-five percent (65%) in any given subject. If a candidate obtains a grade of 75% or above in the majority of subjects but fails to reach a 75% general average, they are considered 'conditional' and must retake the subjects where they scored below 75%."
    },
    {
      q: "What happens if a candidate obtains a 'Conditional' status?",
      a: "A conditional candidate must retake the subject/s where they got a grade below 75% within two (2) years from the preceding examination. If they fail to take or pass those subjects within this period, they must retake all subjects of the board exam."
    },
    {
      q: "Who is eligible to take the CPALE?",
      a: "A candidate must be a Filipino citizen, of good moral character, and a graduate of a Bachelor of Science in Accountancy (BSA) program from a university recognized by the Commission on Higher Education (CHED)."
    },
    {
      q: "How many times can a candidate take the board exam?",
      a: "There is no official cap on the number of attempts. However, any candidate who fails the examination twice (2 complete failures) must take a refresher course (comprising at least 24 units of subjects) before being allowed to take a third exam."
    }
  ];

  return (
    <PageWrapper>
      {/* Title */}
      <div className="text-left mb-8">
        <h2 className="font-display font-extrabold text-2xl text-slate-800 dark:text-slate-100">
          About the CPA Licensure Exam
        </h2>
        <p className="text-xs text-slate-400 font-medium mt-0.5">
          Important disclosures, registration policies, and grading requirements for the Philippine Board Exam.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (Main description) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Exam Structure */}
          <Card className="p-6">
            <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
              <Scale className="w-5 h-5 text-blue-600" />
              CPALE General Format
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
              The CPA Board Exam is administered twice a year (typically in May and October) by the Professional Regulation Commission (PRC) and the Board of Accountancy (BOA). The exam takes place over three consecutive days.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800">
                <span className="block font-bold text-xs text-slate-700 dark:text-slate-200">Exam Scope</span>
                <span className="block text-[11px] text-slate-400 leading-relaxed mt-1">
                  6 subjects: Financial Accounting (FAR), Advanced Financial Accounting (AFAR), Auditing (AUD), Taxation (TAX), Law (RFBT), and Management Services (MAS).
                </span>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800">
                <span className="block font-bold text-xs text-slate-700 dark:text-slate-200">Question Types</span>
                <span className="block text-[11px] text-slate-400 leading-relaxed mt-1">
                  100% Multiple Choice Questions (MCQ). Usually contains 70 items per subject (RFBT has 100 items). Timed strictly at 3 hours per subject.
                </span>
              </div>
            </div>
          </Card>

          {/* Grading Guidelines */}
          <Card className="p-6">
            <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
              <Award className="w-5 h-5 text-teal-600" />
              PRC Grading Policy
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
              A candidate is graded based on their performance in the six subjects. There are three possible outcomes:
            </p>

            <div className="space-y-3.5">
              <div className="flex gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">PASS (Passed Status)</h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed">General Average &gt;= 75% AND no grade below 65% in any subject.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <Info className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">CONDITIONAL (Conditional Status)</h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed">General Average &lt; 75%, but obtained 75% or higher in the majority of subjects. Must retake the subjects graded below 75% within 2 years.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">FAILED (Failed Status)</h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed">Does not meet the passing or conditional requirements, e.g., General Average &lt; 75% without a 75% grade in the majority of subjects.</p>
                </div>
              </div>
            </div>
          </Card>

        </div>

        {/* Right Column (FAQ list) */}
        <div className="space-y-6">
          <div className="flex items-end gap-3 mb-2">
            <Ody expression="thinking" size={72} />
            <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 flex items-center gap-2 pb-2">
              <HelpCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              Frequently Asked Questions
            </h3>
          </div>

          {faqs.map((faq, idx) => (
            <Card key={idx} className="p-5">
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-2">
                Q: {faq.q}
              </h4>
              <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                {faq.a}
              </p>
            </Card>
          ))}
        </div>

      </div>
    </PageWrapper>
  );
};
export default AboutCPA;
