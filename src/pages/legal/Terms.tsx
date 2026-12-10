import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpenCheck, Gift, UserCheck } from 'lucide-react';
import { LegalPage, type LegalSection } from '../../components/legal/LegalPage';
import { DPO_EMAIL } from '../../lib/auth';

const TERMS_UPDATED = 'December 10, 2026';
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
    id: 'plans',
    title: 'Free and Pro plans',
    body: (
      <>
        <p>
          CEEPA has a <strong>Free plan</strong> that stays free, and a paid <strong>Pro plan</strong> that removes the Free plan&rsquo;s
          limits. The current plans, prices, limits and what Pro includes are shown on the Plans page in the app before you pay.
        </p>
        <ul>
          <li>
            Pro is a <strong>fixed period of access</strong> (for example 30 days or the 180-day Season Pass) that starts once your payment
            is confirmed. Buying again, or earning Pro days, adds days on top of the time you have left.
          </li>
          <li>
            <strong>One-time plans never renew automatically.</strong> Auto-renew is optional, available only on monthly plans, and only
            charges you after you choose it at checkout. When your Pro time ends, your account returns to the Free plan and keeps all
            your progress.
          </li>
          <li>
            Pro is for your own account only. It cannot be transferred, sold or exchanged for cash.
          </li>
          <li>
            The <strong>student plan</strong> is only for people currently enrolled in a school. You confirm a school email
            address before paying (and again once a year), or attach a photo of your school ID or current enrollment form.
            Each school email can be used on one account.
          </li>
          <li>
            We may change prices, limits or what each plan includes. Changes do not shorten Pro time you have already paid for.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'auto-renew',
    title: 'Auto-renewing plans',
    body: (
      <>
        <p>
          Auto-renew is <strong>optional</strong>, available only on monthly plans, and applies only if you choose it at checkout.
        </p>
        <ul>
          <li>
            When you turn on auto-renew, you authorize HitPay to charge the price shown every month until you cancel. Each charge adds
            about one month (31 days) of Pro.
          </li>
          <li>
            You can cancel any time on the Plans page in the app. You can also revoke the payment authorization in your GCash or wallet
            app, or with your card issuer.
          </li>
          <li>
            Cancelling stops future charges. Pro time you already paid for stays active until its end date, with no partial refunds for
            the current month.
          </li>
          <li>
            We send an in-app or push reminder a few days before each renewal.
          </li>
          <li>
            If we change the price of an auto-renewing plan, we will tell you at least 30 days before the new price applies to you, and
            you can cancel before then.
          </li>
          <li>
            If a renewal charge fails, we may retry it. If it still fails, Pro ends when your paid time runs out and your account
            returns to the Free plan with all your progress kept.
          </li>
          <li>
            Promo codes do not apply to auto-renew charges unless the code says so.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'payments',
    title: 'Payments and refunds',
    body: (
      <>
        <p>
          Depending on what&rsquo;s available at checkout, you pay online through HitPay or by manual transfer.
        </p>
        <h3 className="font-display font-semibold text-lg text-slate-900 dark:text-slate-50 pt-2">Online checkout (HitPay)</h3>
        <ul>
          <li>
            Online payments are processed by <strong>HitPay</strong>, a third-party licensed payment provider, under its own terms, using
            the payment methods shown at checkout (such as GCash, Maya, cards, QR Ph or ShopeePay).
          </li>
          <li>
            We never see or store full card numbers, wallet PINs or bank logins.
          </li>
          <li>
            Pro starts automatically once HitPay confirms your payment (usually within minutes). HitPay may also email you a receipt.
          </li>
        </ul>
        <h3 className="font-display font-semibold text-lg text-slate-900 dark:text-slate-50 pt-2">Manual transfer</h3>
        <ul>
          <li>
            You send the exact amount to one of the accounts shown at checkout (such as GCash, Maya or a bank account), then submit your
            reference number in the app. Your payment is made directly with that wallet or bank, under its own terms, and we do not
            receive or store your wallet PIN, card or bank login.
          </li>
          <li>
            We check each payment by hand and usually confirm it within 24 hours. Pro starts only after we confirm the amount and
            reference number.
          </li>
          <li>
            Send only to the accounts shown at checkout. We are not responsible for money sent to the wrong account or number.
          </li>
          <li>
            If we cannot match your payment, or we reject it by mistake, contact us at {mail} with your receipt and we will fix it or
            refund the amount we received.
          </li>
        </ul>
        <h3 className="font-display font-semibold text-lg text-slate-900 dark:text-slate-50 pt-2">Refunds and disputes</h3>
        <ul>
          <li>
            HitPay refunds go back to the original payment method. How long a refund takes depends on your bank or wallet (often
            5&ndash;15 business days).
          </li>
          <li>
            Manual-transfer refunds go back to the account the money came from.
          </li>
          <li>
            Duplicate charges or overpayments are always refunded. When a payment is refunded, the Pro days it gave may be removed.
          </li>
          <li>
            Once Pro is active, payments are not refundable for change of mind. This does not limit your rights under the Consumer Act
            of the Philippines, for example if CEEPA does not work as described.
          </li>
          <li>
            Please contact us at {mail} before filing a chargeback or dispute with your bank or wallet so we can help resolve it first.
            Fraudulent chargebacks may lead to account suspension.
          </li>
          <li>Submitting a fake or someone else&rsquo;s reference number may lead to account suspension.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'referrals',
    title: 'Referral program and promo codes',
    body: (
      <>
        <p>
          You can invite friends with your referral link or code. When a friend creates a new account with it, confirms their email and
          answers the required number of questions, both of you earn free Pro days, as shown on the Refer &amp; earn page.
        </p>
        <ul>
          <li>Rewards are Pro days only. They have no cash value and cannot be transferred.</li>
          <li>
            Each new account can use one referral code, within its first week. You cannot refer yourself or create extra accounts to
            earn rewards. Monthly limits and bonus milestones are shown in the app.
          </li>
          <li>
            Your friend will see your first name as the person who invited them, and you will see their first name and whether they
            have qualified.
          </li>
          <li>
            We may remove rewards earned through fake, duplicate or automated accounts, and may change or end the program at any time.
            Pro days already earned fairly are kept.
          </li>
          <li>
            <strong>Promo codes</strong> give the discount shown at checkout, only on the plans and dates stated, up to their usage
            limits. Unless stated otherwise, they apply only to one-time payments (or the first payment), not to auto-renew charges.
            They have no cash value, cannot be combined, and may be withdrawn if misused.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'schools',
    title: 'Schools and organizations',
    body: (
      <p>
        Schools, student councils, review centers and other organizations can ask us about Pro for their members. Any such arrangement,
        including its price, number of seats and duration, is agreed separately in writing. These terms still apply to each student
        who uses CEEPA.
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
      { icon: Gift, title: 'Free plan, always', text: 'Pro is optional, auto-renew is always your choice, and you see the price before you pay.' },
      { icon: BookOpenCheck, title: 'A study aid, not a guarantee', text: 'Not affiliated with PRC or BOA. Always check official sources.' },
      { icon: UserCheck, title: "You're in control", text: 'Download your data or delete your account any time.' },
    ]}
    sections={sections}
  />
);

export default Terms;
