import React from 'react';
import { Link } from 'react-router-dom';
import { Download, Lock, ShieldCheck } from 'lucide-react';
import { LegalPage, Short, type LegalSection } from '../../components/legal/LegalPage';
import { DPO_EMAIL } from '../../lib/auth';

const PRIVACY_UPDATED = 'December 10, 2026';
const mail = <a href={`mailto:${DPO_EMAIL}`}>{DPO_EMAIL}</a>;

const sections: LegalSection[] = [
  {
    id: 'responsible',
    title: 'Who is responsible for your data',
    body: (
      <>
        <p>
          CEEPA is a CPA Licensure Examination reviewer operated by <strong>OdysseyPH IT Solutions</strong> (&ldquo;Odyssey&rdquo;,
          &ldquo;we&rdquo;). We decide how and why your personal data is used in CEEPA, so we are the{' '}
          <em>personal information controller</em> under Republic Act No. 10173, the Data Privacy Act of 2012.
        </p>
        <p>Our Data Protection Officer can be reached at {mail}.</p>
      </>
    ),
  },
  {
    id: 'collect',
    title: 'Information we collect',
    body: (
      <ul>
        <li>
          <strong>Account:</strong> your first name and email address. We send a code to your email to confirm it and to log you in. If
          you choose to set a password, it is stored only as a secure hash by our login provider, and we never see it. If you use Google sign-in, Google shares your name, email
          address and profile picture link with us; we use only your name and email.
        </li>
        <li>
          <strong>Onboarding answers:</strong> whether you are a student, first-time taker, retaker or working reviewee; your year level
          or target exam date; the subjects you want to focus on; and your daily goal.
        </li>
        <li>
          <strong>Study progress:</strong> your quiz and game results, scores, mistakes, bookmarks, flashcard review schedule, streak,
          XP, badges, saved games and study settings.
        </li>
        <li>
          <strong>Things you send us:</strong> feedback and ratings, permission to show your feedback as a testimonial, and reports about
          questions.
        </li>
        <li>
          <strong>Plan and payment details:</strong> your plan, when your Pro time ends, and whether monthly auto-renew is active; and,
          for each payment, the plan, amount, date, any promo code and discount, the payment type (such as GCash, Maya, card or bank
          transfer), HitPay&rsquo;s payment reference or the reference number you submit, any refund record, and (for manual transfers)
          the name on the paying account and any note you add. For the student plan, also your school email address and when you
          confirmed it, or any school ID / enrollment proof photo you upload. For online checkout, HitPay collects your payment details
          directly under its own privacy policy; for manual transfers, you pay directly through your wallet or bank. We never see or
          store your full card number, wallet PIN or bank login.
        </li>
        <li>
          <strong>Referrals:</strong> your referral code, who invited you (if anyone), the friends who joined with your code, whether
          each referral qualified, and the Pro days earned.
        </li>
        <li>
          <strong>School and organization inquiries:</strong> the organization&rsquo;s name and type, the contact person&rsquo;s name,
          role, email and phone number, the estimated number of students, and the message sent.
        </li>
        <li>
          <strong>Notifications (only if you turn them on):</strong> the address your browser gives us to reach that device, and which
          kinds of notification you chose.
        </li>
        <li>
          <strong>Technical data:</strong> IP address, browser and device type, and security logs used to keep accounts safe and stop
          abuse; plus the cookies and on-device storage described in section 9.
        </li>
      </ul>
    ),
  },
  {
    id: 'why',
    title: 'Why we use it',
    body: (
      <>
        <ul>
          <li>To create your account, sign you in, and save and sync your progress across your devices (to provide the service you asked for).</li>
          <li>To set your daily goal and study focus from your onboarding answers (to provide the service you asked for).</li>
          <li>To keep accounts secure, limit repeated login attempts and prevent misuse (legitimate interest in protecting the service and its users).</li>
          <li>
            To improve the question bank, using reports you send and totals such as which questions are most often missed (legitimate
            interest in giving accurate review material).
          </li>
          <li>
            To sell and provide Pro: process online payments through HitPay or check manual transfers, apply promo codes, manage
            auto-renew if you choose it, handle refunds, and give you the Pro time you paid for (to provide the service you asked for).
          </li>
          <li>To check that you qualify for the student plan, by sending a code to your school email or checking your school ID / enrollment proof (to provide the service you asked for).</li>
          <li>
            To run the referral program: link your account to the friend who invited you, check that referrals qualify, give rewards
            and stop abuse (to provide the service you asked for, and legitimate interest in preventing fraud).
          </li>
          <li>
            To keep payment records for tax and accounting, including after you delete your account (legal obligation).
          </li>
          <li>To reply to school and organization inquiries about partnerships (legitimate interest, or steps you asked for before a contract).</li>
          <li>To reply to your feedback and to show it on our website as a testimonial, only if you allow it (consent).</li>
          <li>To post service announcements inside the app, such as new content or exam reminders (legitimate interest).</li>
          <li>To send the notifications you turn on: study reminders based on your streak, payment and renewal updates and, only if you choose them, news and Pro offers (consent). You can turn each kind off in Settings.</li>
          <li>To meet legal obligations and respond to lawful requests from authorities (legal obligation).</li>
        </ul>
        <p>
          <strong>We do not use your data to show other companies&rsquo; ads, and we do not sell it.</strong> We only send you our own offers if you
          choose to get them.
        </p>
      </>
    ),
  },
  {
    id: 'receives',
    title: 'Who receives it',
    body: (
      <ul>
        <li>
          <strong>Our authorised staff</strong>, only as needed to run CEEPA and help you. Admin access is limited by role, and every admin
          action is logged.
        </li>
        <li>
          <strong>Service providers</strong> that run the platform for us, bound by data protection obligations: Supabase (database and
          sign-in), Cloudflare (hosting, security and bot protection) and our email delivery provider (account emails such as confirmations,
          login codes, password resets and student codes). If you choose Google sign-in, Google processes that sign-in under its own privacy policy. These providers&rsquo;
          servers may be outside the Philippines; we use providers that apply industry-standard safeguards.
        </li>
        <li>
          <strong>Your referral friends:</strong> a friend you invite sees your first name as the person who invited them; you see the
          first names of friends who joined with your code and whether they qualified. Nothing else about either account is shared.
        </li>
        <li>
          <strong>HitPay (payment processor):</strong> when you pay online, we share your name, email address, the plan and the amount
          with HitPay to process your payment. HitPay collects your payment details directly under its own privacy policy. If you choose
          monthly auto-renew, HitPay keeps the payment authorization needed to charge you monthly until you cancel.
        </li>
        <li>
          <strong>Your wallet or bank:</strong> for manual transfers, you deal directly with GCash, Maya or your bank under their own
          privacy policies. We see only what you submit to us and what appears in our receiving account.
        </li>
        <li>
          <strong>Your browser&rsquo;s notification service</strong> (Google, Apple, Mozilla or Microsoft), if you turn on notifications. It
          delivers them to your device; the message itself is encrypted so it cannot read it.
        </li>
        <li>
          <strong>The public</strong>, only for testimonials you agreed to share, shown with the name you chose.
        </li>
        <li>
          <strong>Authorities</strong>, only when required by law or a valid court order.
        </li>
      </ul>
    ),
  },
  {
    id: 'keep',
    title: 'How long we keep it',
    body: (
      <>
        <p>We keep personal data only for as long as it is needed for the purposes above, then delete it.</p>
        <table>
          <thead>
            <tr>
              <th>Data</th>
              <th>How long we keep it</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Account, onboarding answers and study progress</td>
              <td>Until you delete your account or ask us to.</td>
            </tr>
            <tr>
              <td>Feedback and testimonials</td>
              <td>Until you delete your account. A testimonial is taken down as soon as you withdraw permission.</td>
            </tr>
            <tr>
              <td>Payment records (plan, amount, date, payment type, promo, HitPay or transfer reference, refunds, payer name, review result)</td>
              <td>
                As long as Philippine tax and accounting rules require us to keep sales records. If you delete your account, these
                records are kept but no longer linked to it.
              </td>
            </tr>
            <tr>
              <td>School email (student plan)</td>
              <td>Until you delete your account or ask us to.</td>
            </tr>
            <tr>
              <td>School ID or enrollment form photo (student plan)</td>
              <td>
                Only while your payment waits for review. It is deleted as soon as we approve or reject the payment, or when you
                delete your account.
              </td>
            </tr>
            <tr>
              <td>Count of account emails sent to an address (to stop abuse)</td>
              <td>About 1 day.</td>
            </tr>
            <tr>
              <td>Notification addresses and choices</td>
              <td>The address until you turn notifications off or log out on that device. Your choices until you delete your account.</td>
            </tr>
            <tr>
              <td>Referral records</td>
              <td>Until you or the other person deletes their account.</td>
            </tr>
            <tr>
              <td>School and organization inquiries</td>
              <td>Up to 2 years after our last contact, or longer if a partnership agreement is signed.</td>
            </tr>
            <tr>
              <td>Question reports</td>
              <td>While the question is reviewed, then up to 12 months. Reports are unlinked from you if you delete your account.</td>
            </tr>
            <tr>
              <td>Security logs</td>
              <td>Up to 30 days, or longer only while investigating a specific incident.</td>
            </tr>
            <tr>
              <td>Record of admin actions</td>
              <td>Up to 2 years, to show who changed what.</td>
            </tr>
            <tr>
              <td>Backup copies</td>
              <td>Overwritten automatically in our hosting provider&rsquo;s backup cycle, within 30 days of deletion from the live system.</td>
            </tr>
          </tbody>
        </table>
        <p>
          Totals with no personal information (for example, how many questions were answered in a month) may be kept after deletion.
        </p>
        <Short>
          Delete your account and your data leaves our live system right away, except payment records the law requires us to keep.
          Backups are gone within 30 days.
        </Short>
      </>
    ),
  },
  {
    id: 'children',
    title: 'Students under 18',
    body: (
      <>
        <p>
          Many accountancy students are under 18, and they are welcome to use CEEPA. If you are under 18, please use CEEPA with the
          consent of a parent or guardian, and read this policy with them. By creating an account, you confirm that they agree.
        </p>
        <p>
          We collect only what CEEPA needs to work, and we never show a minor&rsquo;s feedback publicly without that permission. A parent
          or guardian can ask to see, correct or delete a minor&rsquo;s data by emailing {mail}. If we learn a minor&rsquo;s data was
          collected without that consent, we will delete it.
        </p>
      </>
    ),
  },
  {
    id: 'rights',
    title: 'Your rights',
    body: (
      <>
        <p>Under the Data Privacy Act, you have the right to:</p>
        <ul>
          <li>Be informed about how your data is processed.</li>
          <li>Access your personal data and get a copy of it.</li>
          <li>Correct inaccurate or outdated information.</li>
          <li>Object to processing, or withdraw consent you gave (for example, for a testimonial).</li>
          <li>Ask for your data to be deleted or blocked, unless the law requires it to be kept.</li>
          <li>Receive your data in a commonly used format (data portability).</li>
          <li>Claim damages, and file a complaint with the National Privacy Commission (privacy.gov.ph).</li>
        </ul>
        <p>
          You can do the most common ones yourself in <Link to="/settings">Settings</Link>: <strong>Download my data</strong> and{' '}
          <strong>Delete my account</strong>. For anything else, email {mail}. We respond within 15 working days.
        </p>
      </>
    ),
  },
  {
    id: 'protect',
    title: 'How we protect it',
    body: (
      <p>
        Data is encrypted in transit. Your login session is kept in a secure cookie that page scripts cannot read, and passwords are
        stored only as secure hashes. The database lets each account read and change only its own records. Admin access is limited by
        role and every admin action is logged, and repeated login attempts are slowed down. No online system is perfectly secure; if a
        personal data breach is likely to put you at risk, we will notify you and the National Privacy Commission within 72 hours of
        discovery, as the law requires.
      </p>
    ),
  },
  {
    id: 'cookies',
    title: 'Cookies and on-device storage',
    body: (
      <ul>
        <li>
          <strong>Login cookies:</strong> keep you signed in securely. They are required for CEEPA to work.
        </li>
        <li>
          <strong>On-device storage:</strong> your progress and preferences (such as dark mode) are also saved on your device, so the app
          is fast and works offline. They are removed from the device when you log out. If you open an invite link, the referral code
          is kept on your device for up to 30 days so it can be applied when you sign up.
        </li>
        <li>We do not use advertising or cross-site tracking cookies.</li>
      </ul>
    ),
  },
  {
    id: 'contact',
    title: 'Changes and contact',
    body: (
      <p>
        We may update this policy and will show the new date at the top. Significant changes are announced in the app. For questions
        or requests, contact our Data Protection Officer at {mail}. See also our <Link to="/terms">Terms &amp; Conditions</Link>.
      </p>
    ),
  },
];

const PrivacyPolicy: React.FC = () => (
  <LegalPage
    eyebrow="Odyssey Trust Center"
    title="Data Privacy Policy"
    intro="How your personal data is collected, used, kept and deleted when you review with CEEPA, in line with Republic Act No. 10173, the Data Privacy Act of 2012."
    updated={PRIVACY_UPDATED}
    cards={[
      { icon: ShieldCheck, title: 'Used only to run your review', text: 'Your data powers your progress and goals. We never sell it or use it for ads.' },
      { icon: Download, title: 'Yours to take or delete', text: 'Download a copy or delete your account any time in Settings.' },
      { icon: Lock, title: 'Private by design', text: 'Each account sees only its own data. Every admin action is logged.' },
    ]}
    sections={sections}
  />
);

export default PrivacyPolicy;
