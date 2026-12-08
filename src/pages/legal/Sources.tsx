import React from 'react';
import { Link } from 'react-router-dom';
import { BookMarked, Bot, Flag } from 'lucide-react';
import { LegalPage, Short, type LegalSection } from '../../components/legal/LegalPage';
import { SITE_STATS } from '../../data/siteStats';
import { DPO_EMAIL } from '../../lib/auth';

const SOURCES_UPDATED = 'December 8, 2026';
const questions = SITE_STATS.questions.toLocaleString('en-PH');
const site = (href: string, label: string) => <a href={href} target="_blank" rel="noopener noreferrer">{label}</a>;

const sections: LegalSection[] = [
  {
    id: 'coverage',
    title: 'How we choose the topics',
    body: (
      <>
        <p>
          The CPALE topics follow the official syllabus, <strong>Board of Accountancy Resolution No. 30, Series of 2022</strong>, which
          covers board exams through 2028. A new syllabus, Resolution No. 20, Series of 2026, starts with the 2029 exams.
        </p>
        <p>
          For CTT, CTB, CB and CAT, we follow what the exam bodies and their training partners have published. Some of them don&rsquo;t
          publish a full syllabus, item count or passing score, so parts of those mock exams are our best estimate.
        </p>
      </>
    ),
  },
  {
    id: 'sources',
    title: 'Where the facts come from',
    body: (
      <>
        <p>These are the laws, standards and rules our content is based on.</p>
        <ul>
          <li><strong>FAR and AFAR:</strong> Philippine Financial Reporting Standards (PFRS and PAS), which follow the {site('https://www.ifrs.org', 'IFRS Standards')}; the Government Accounting Manual and circulars of the {site('https://www.coa.gov.ph', 'Commission on Audit')}; and US guidance (ASC 958) for not-for-profit topics.</li>
          <li><strong>Auditing:</strong> Philippine Standards on Auditing, the quality management standards (PSQM), the Code of Ethics, and RA 9298, the Accountancy Act.</li>
          <li><strong>Taxation:</strong> the National Internal Revenue Code and its amendments, such as TRAIN, CREATE, the Ease of Paying Taxes Act, CREATE MORE and CMEPA; the Local Government Code; and regulations and circulars from the {site('https://www.bir.gov.ph', 'Bureau of Internal Revenue')}.</li>
          <li><strong>RFBT:</strong> the Civil Code, the Revised Corporation Code and other business laws, read on {site('https://lawphil.net', 'Lawphil')}, the {site('https://www.officialgazette.gov.ph', 'Official Gazette')} and the {site('https://elibrary.judiciary.gov.ph', 'Supreme Court E-Library')}; plus rules from agencies such as the SEC, BSP, PDIC, AMLC and DOLE.</li>
          <li><strong>Management Services:</strong> standard cost accounting, finance and economics methods taught in accountancy programs.</li>
          <li><strong>CTT, CTB, CB and CAT:</strong> the Tax Code, BIR rules and bookkeeping standards, with exam details from PACTT, NIT, NIAT and ICB Philippines.</li>
        </ul>
        <p>
          When we couldn&rsquo;t open an official document, we used summaries from accounting firms, law firms and news reports. This
          happens most often with rules from 2025 and 2026.
        </p>
      </>
    ),
  },
  {
    id: 'writing',
    title: 'How the questions are written',
    body: (
      <>
        <Short>We use AI tools to research, write and check our content. Our team directs the work and decides what to publish.</Short>
        <ol>
          <li><strong>Research.</strong> AI tools study the syllabus and look up the current laws and standards for each topic.</li>
          <li><strong>Write.</strong> They draft each question with an answer, an explanation and a reference.</li>
          <li><strong>Check.</strong> A separate AI review looks for wrong answers, math errors and outdated rules. We fix what it finds.</li>
          <li><strong>Test.</strong> Automatic checks catch problems such as broken answer keys before an update goes live.</li>
        </ol>
        <p>The flashcards, games and study resources are made in a similar way.</p>
      </>
    ),
  },
  {
    id: 'limits',
    title: 'What to keep in mind',
    body: (
      <ul>
        <li><strong>Mistakes can still happen.</strong> AI can be wrong, and a licensed CPA or lawyer has not reviewed every item.</li>
        <li><strong>Laws and standards change.</strong> If CEEPA and the official text disagree, follow the official text.</li>
        <li><strong>These are practice questions.</strong> They are not official PRC questions, and we can&rsquo;t promise that similar ones will appear on your exam.</li>
        <li><strong>CEEPA is independent.</strong> We are not connected with or endorsed by the PRC, the Board of Accountancy or the other exam bodies named here.</li>
        <li><strong>CEEPA is for studying.</strong> Please don&rsquo;t use it as tax, legal or accounting advice.</li>
      </ul>
    ),
  },
  {
    id: 'check',
    title: 'Check a source or report a mistake',
    body: (
      <>
        <p>
          All {questions} questions have a reference, such as a law, a standard or the method used. You&rsquo;ll see it with the question
          in quizzes and practice.
        </p>
        <p>
          Found something wrong? Answer the question, then tap <strong>Report a problem</strong> under it. Our team reviews the reports and corrects
          mistakes. You can also email <a href={`mailto:${DPO_EMAIL}`}>{DPO_EMAIL}</a>.
        </p>
      </>
    ),
  },
  {
    id: 'suggestions',
    title: 'Send us your suggestions',
    body: (
      <p>
        Have a recommendation or suggestion, like a topic to add or a better source? Feel free to send it. If you have an account, use{' '}
        <Link to="/feedback">Send feedback</Link>, or email <a href={`mailto:${DPO_EMAIL}`}>{DPO_EMAIL}</a>. Many of our study
        resources started as suggestions from users.
      </p>
    ),
  },
];

/** Public page: where the content comes from and how it is made. */
const Sources: React.FC = () => (
  <LegalPage
    eyebrow="About our content"
    title="Our sources"
    intro="Where CEEPA's facts come from, how the questions are written, and what to do if you find a mistake."
    updated={SOURCES_UPDATED}
    cards={[
      { icon: BookMarked, title: 'Based on the official syllabus', text: 'CPALE topics follow Board of Accountancy Resolution No. 30, Series of 2022.' },
      { icon: Bot, title: 'Written with AI tools', text: 'Each question has a reference and goes through a separate AI check.' },
      { icon: Flag, title: 'Corrected with your help', text: 'Tap "Report a problem" on a question and our team will look into it.' },
    ]}
    sections={sections}
  />
);

export default Sources;
