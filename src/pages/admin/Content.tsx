import React, { useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import { api } from '../../lib/api';
import { findQuestion } from '../../data/questionBank';
import { useAdminAction, useAdminData } from './useAdmin';
import { Badge, Bars, Btn, ErrorNote, Loading, PageTitle, Panel, Tabs, dateTime, fmt, pct, useCanEdit } from './ui';

const REASON: Record<string, string> = {
  'wrong-answer': 'Answer key looks wrong',
  outdated: 'Outdated law or standard',
  unclear: 'Confusing or unclear',
  typo: 'Typo or formatting',
  other: 'Something else',
};
const LETTERS = ['A', 'B', 'C', 'D'];

interface Report {
  id: number;
  question_id: string;
  reason: string;
  note: string | null;
  status: string;
  created_at: string;
}
interface QuestionStats {
  mostMissed: { questionId: string; users: number }[];
  subjects: Record<string, { answered: number; correct: number }>;
}

/** The question as stored in the bank, so admins can check the report against it. */
const QuestionPreview: React.FC<{ id: string }> = ({ id }) => {
  const q = findQuestion(id);
  if (!q) return <p className="text-sm text-slate-400">Question {id} is no longer in the bank.</p>;
  return (
    <div className="text-sm">
      <p className="font-medium text-slate-900 dark:text-slate-50">{q.question}</p>
      <ol className="mt-2 space-y-1">
        {q.options.map((o, i) => (
          <li key={i} className={i === q.answer ? 'font-semibold text-green-700 dark:text-green-400' : 'text-slate-600 dark:text-slate-300'}>
            {LETTERS[i]}. {o} {i === q.answer && '✓'}
          </li>
        ))}
      </ol>
      <p className="text-xs text-slate-500 mt-2">
        {q.topic} · {q.reference}
      </p>
    </div>
  );
};

const Reports: React.FC = () => {
  const canEdit = useCanEdit();
  const [status, setStatus] = useState('open');
  const { data, error, loading, reload } = useAdminData<{ items: Report[] }>(`/api/admin/reports?status=${status}`);
  const action = useAdminAction();
  const setReport = (id: number, s: string) => action.run(() => api(`/api/admin/reports/${id}`, { body: { status: s } }), reload);

  return (
    <Panel title="Question reports">
      <Tabs
        value={status}
        onChange={setStatus}
        options={[
          { value: 'open', label: 'Open' },
          { value: 'resolved', label: 'Resolved' },
          { value: 'dismissed', label: 'Dismissed' },
        ]}
      />
      {action.error && <ErrorNote error={action.error} />}
      {error && <ErrorNote error={error} />}
      {loading && !data ? (
        <Loading />
      ) : !data?.items.length ? (
        <p className="text-sm text-slate-400 py-6 text-center">No {status} reports.</p>
      ) : (
        <ul className="space-y-3">
          {data.items.map((r) => (
            <li key={r.id} className="rounded-xl border border-slate-100 dark:border-slate-800 p-4">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <Badge tone="orange">{REASON[r.reason] ?? r.reason}</Badge>
                <span className="text-xs text-slate-500">
                  {r.question_id.toUpperCase()} · {dateTime(r.created_at)}
                </span>
              </div>
              {r.note && <p className="text-sm italic text-slate-700 dark:text-slate-200 mb-3">&ldquo;{r.note}&rdquo;</p>}
              <QuestionPreview id={r.question_id} />
              {canEdit && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {r.status === 'open' ? (
                    <>
                      <Btn tone="primary" disabled={action.busy} onClick={() => setReport(r.id, 'resolved')}>
                        <Check className="w-4 h-4" /> Fixed
                      </Btn>
                      <Btn disabled={action.busy} onClick={() => setReport(r.id, 'dismissed')}>
                        <X className="w-4 h-4" /> Dismiss
                      </Btn>
                    </>
                  ) : (
                    <Btn disabled={action.busy} onClick={() => setReport(r.id, 'open')}>
                      <RotateCcw className="w-4 h-4" /> Reopen
                    </Btn>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs text-slate-400 mt-4">
        To fix a question, edit it in <code>src/data/quizzes/</code> and deploy, then mark the report as fixed.
      </p>
    </Panel>
  );
};

const Content: React.FC = () => {
  const { data, error, loading } = useAdminData<QuestionStats>('/api/admin/questions');
  const [open, setOpen] = useState<string | null>(null);

  const subjects = Object.entries(data?.subjects ?? {})
    .filter(([, s]) => s.answered > 0)
    .map(([code, s]) => ({ label: `${code} · ${pct(s.correct, s.answered)} correct`, value: s.answered }))
    .sort((a, b) => b.value - a.value);

  return (
    <>
      <PageTitle title="Content" sub="Reports from reviewees and where people struggle." />
      <div className="space-y-6">
        <Reports />

        <div className="grid lg:grid-cols-[3fr_2fr] gap-6 items-start">
          <Panel title="Most-missed questions">
            {error && <ErrorNote error={error} />}
            {loading && !data ? (
              <Loading />
            ) : !data?.mostMissed.length ? (
              <p className="text-sm text-slate-400">No mistakes recorded yet.</p>
            ) : (
              <>
                <p className="text-xs text-slate-500 mb-3">Questions in the most people&rsquo;s mistakes pools. A very high count can mean a confusing question or a wrong answer key.</p>
                <ol className="divide-y divide-slate-100 dark:divide-slate-800">
                  {data.mostMissed.slice(0, 25).map((m) => (
                    <li key={m.questionId} className="py-2.5">
                      <button type="button" onClick={() => setOpen(open === m.questionId ? null : m.questionId)} className="w-full flex items-start justify-between gap-3 text-left">
                        <span className="text-sm text-slate-700 dark:text-slate-200 line-clamp-2">
                          <span className="font-semibold text-slate-900 dark:text-slate-50">{m.questionId.toUpperCase()}</span>{' '}
                          {findQuestion(m.questionId)?.question ?? ''}
                        </span>
                        <span className="shrink-0 text-sm font-semibold tabular-nums">{fmt(m.users)}</span>
                      </button>
                      {open === m.questionId && (
                        <div className="mt-3 rounded-xl bg-slate-50 dark:bg-slate-950 p-3">
                          <QuestionPreview id={m.questionId} />
                        </div>
                      )}
                    </li>
                  ))}
                </ol>
              </>
            )}
          </Panel>
          <Panel title="Accuracy by subject (games)">
            <Bars data={subjects} empty="No game answers yet." />
          </Panel>
        </div>
      </div>
    </>
  );
};

export default Content;
