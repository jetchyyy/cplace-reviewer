import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpenCheck, Gift, UserCheck } from 'lucide-react';
import { LegalPage, type LegalSection } from '../../components/legal/LegalPage';
import { DPO_EMAIL } from '../../lib/auth';

const TERMS_UPDATED = 'November 30, 2026';
const mail = <a href={`mailto:${DPO_EMAIL}`}>{DPO_EMAIL}</a>;

const sections: LegalSection[] = [
  {
    id: 'about',
    title: 'About these terms',
    body: (
      <>
        <p>
          These terms are an agreement between you and <strong>OdysseyPH IT Solutions</strong> (&ldquo;Odyssey&rdquo;, &ldquo;we&rdquo;)
          for the use of CEEPA, our Philippine CPA Licensure Examination reviewer. By creating an account or using CEEPA, you agree to
          them and to our <Link to="/privacy">Data Privacy Policy</Link>.
        </p>
        <p>
          If you are under 18, you may use CEEPA with the consent of a parent or guardian, who should read these terms with you. By
          creating an account, you confirm that they agree.
        </p>
      </>
    ),
  },
  {
    id: 'account',
    title: 'Your account',
    body: (
      <ul>
        <li>Give accurate information and keep your login details private. One account is for one person.</li>
        <li>You are responsible for what happens under your account. Tell us at {mail} if you think someone else has used it.</li>
        <li>You can delete your account at any time in Settings.</li>
      </ul>
    ),
  },
  {
    id: 'free',
    title: 'Free service and future paid features',
    body: (
      <p>
        CEEPA is currently free to use. We may introduce paid features in the future. If we do, we will announce them first, show the
        price and what it includes before you pay, and never charge you without your clear agreement. These terms will be updated
        before any paid feature starts.
      </p>
    ),
  },
  {
    id: 'content',
    title: 'Study content',
    body: (
      <ul>
        <li>
          CEEPA is an independent study aid. It is <strong>not affiliated with or endorsed by</strong> the Professional Regulation
          Commission (PRC) or the Board of Accountancy (BOA).
        </li>
        <li>
          Questions, explanations and notes follow the current CPALE syllabus, laws and standards, but these change. Always check
          official sources such as PRC announcements, the NIRC and BIR issuances, and the PFRS and PSA in force for your exam.
        </li>
        <li>Using CEEPA does not guarantee that you will pass the CPA Licensure Examination.</li>
        <li>Found a mistake? Use &ldquo;Report a problem&rdquo; under the question. We review every report.</li>
      </ul>
    ),
  },
  {
    id: 'use',
    title: 'Acceptable use',
    body: (
      <>
        <p>When using CEEPA, you agree not to:</p>
        <ul>
          <li>Copy, scrape, download in bulk, resell or republish the question bank, flashcards or other content.</li>
          <li>Share your account or use bots or scripts to play games, answer questions or collect XP.</li>
          <li>Try to break, overload or get around the security of CEEPA, or access other people&rsquo;s data.</li>
          <li>Send abusive, misleading or unlawful content in feedback or reports, or pretend to be someone else.</li>
        </ul>
        <p>We may suspend or close accounts that break these rules. Where possible, we will tell you why.</p>
      </>
    ),
  },
  {
    id: 'feedback',
    title: 'Feedback and reports',
    body: (
      <p>
        You can send feedback and question reports at any time. We may use them to improve CEEPA without owing you anything. We show your
        feedback publicly as a testimonial only if you tick the box allowing it, using the name you choose, and you can withdraw that
        permission at any time by emailing {mail}.
      </p>
    ),
  },
  {
    id: 'ip',
    title: 'Intellectual property',
    body: (
      <p>
        CEEPA, the Odyssey and ODC names and logos, Ody the mascot, and the questions, explanations, flashcards, games and design are
        owned by Odyssey or used with permission. Laws, regulations and official standards belong to their respective authorities. We
        give you a personal, non-transferable right to use CEEPA for your own review. You may not use our content for commercial
        purposes without written permission.
      </p>
    ),
  },
  {
    id: 'availability',
    title: 'Availability and changes',
    body: (
      <p>
        We work to keep CEEPA available, but it may sometimes be down for maintenance or because of problems outside our control. We may
        add, change or remove features and content. Your progress is saved on your device and synced to your account, so short outages
        should not lose your work.
      </p>
    ),
  },
  {
    id: 'liability',
    title: 'Responsibility and liability',
    body: (
      <p>
        CEEPA is provided &ldquo;as is&rdquo;. To the extent allowed by Philippine law, Odyssey is not liable for indirect or consequential
        losses, including exam results or decisions you make based on the content. Nothing in these terms limits rights you have under
        the Consumer Act of the Philippines (Republic Act No. 7394) or other laws that cannot be waived.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Changes, governing law and contact',
    body: (
      <p>
        We may update these terms and will show the new date at the top. Significant changes are announced in the app, and continuing to
        use CEEPA after that means you accept them. These terms are governed by the laws of the Republic of the Philippines. For
        questions, contact us at {mail}. See also our <Link to="/privacy">Data Privacy Policy</Link>.
      </p>
    ),
  },
];

const Terms: React.FC = () => (
  <LegalPage
    eyebrow="Odyssey Agreements"
    title="Terms & Conditions"
    intro="Please read these terms before using CEEPA, the Philippine CPALE reviewer by OdysseyPH IT Solutions."
    updated={TERMS_UPDATED}
    cards={[
      { icon: Gift, title: 'Free to use', text: "No payment needed. We'll tell you before any paid feature starts." },
      { icon: BookOpenCheck, title: 'A study aid, not a guarantee', text: 'Not affiliated with PRC or BOA. Always check official sources.' },
      { icon: UserCheck, title: "You're in control", text: 'Download your data or delete your account any time.' },
    ]}
    sections={sections}
  />
);

export default Terms;
