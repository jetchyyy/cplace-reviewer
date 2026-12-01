import React, { useState } from 'react';
import { Building2, Check, GraduationCap, Headphones, LineChart, Users } from 'lucide-react';
import { Button } from '../common/Button';
import { EMAIL_RE, inputClass } from '../auth/styles';
import { api } from '../../lib/api';
import { useSession } from '../../lib/auth';
import { cn } from '../../lib/utils';
import { ORG_TYPES, ORG_TYPE_LABELS } from '../../shared/billing';
import type { OrgType, PartnerInquiryBody } from '../../shared/billing';

const PITCH_ITEMS = [
  { icon: Users, title: 'Pro seats for every student', desc: 'Unlimited daily practice, mocks, and full mistake drills for your batch.' },
  { icon: LineChart, title: 'Class progress dashboard', desc: 'See which CPALE subjects and topics your sections need help with.' },
  { icon: GraduationCap, title: 'Bulk pricing', desc: 'Discounted per-seat rates for schools, review centers, JPIA, and councils.' },
  { icon: Headphones, title: 'Onboarding support', desc: 'We help your officers or faculty set up accounts and get students started.' },
] as const;

/** Schools, student councils, review centers and JPIA chapters inquiry section. */
export const PartnerInquirySection: React.FC = () => {
  const { session } = useSession();
  const [orgName, setOrgName] = useState('');
  const [orgType, setOrgType] = useState<OrgType>('school');
  const [contactName, setContactName] = useState(session?.name ?? '');
  const [contactRole, setContactRole] = useState('');
  const [email, setEmail] = useState(session?.email ?? '');
  const [phone, setPhone] = useState('');
  const [seats, setSeats] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanOrg = orgName.trim();
    const cleanContact = contactName.trim();
    const cleanEmail = email.trim();

    if (cleanOrg.length < 2) {
      setError('Enter your school or organization\u2019s name.');
      return;
    }
    if (cleanContact.length < 2) {
      setError('Enter your name.');
      return;
    }
    if (!EMAIL_RE.test(cleanEmail)) {
      setError('Enter a valid email address.');
      return;
    }

    let parsedSeats: number | undefined;
    if (seats.trim() !== '') {
      const n = Number(seats);
      if (!Number.isInteger(n) || n < 1 || n > 100000) {
        setError('Enter a whole number of students from 1 to 100,000.');
        return;
      }
      parsedSeats = n;
    }

    setBusy(true);
    setError(null);
    try {
      const payload: PartnerInquiryBody = {
        orgName: cleanOrg,
        orgType,
        contactName: cleanContact,
        contactRole: contactRole.trim() || undefined,
        email: cleanEmail,
        phone: phone.trim() || undefined,
        seats: parsedSeats,
        message: message.trim() || undefined,
      };
      await api('/api/partners', { body: payload });
      setSent(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      id="partner"
      className="scroll-mt-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 md:p-8"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Pitch */}
        <div className="lg:col-span-5 space-y-5">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-2">
              <Building2 className="w-4 h-4" />
              Schools &amp; Councils
            </div>
            <h2 className="font-display font-extrabold text-2xl text-slate-900 dark:text-slate-50">
              Bring CEEPA Pro to your batch
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
              Working with a BSA department, JPIA chapter, student council, or review center? Tell us about your group
              and we&rsquo;ll send bulk pricing.
            </p>
          </div>

          <ul className="space-y-4">
            {PITCH_ITEMS.map(({ icon: Icon, title, desc }) => (
              <li key={title} className="flex items-start gap-3">
                <span className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-4.5 h-4.5 text-blue-600 dark:text-blue-400" />
                </span>
                <div>
                  <p className="font-semibold text-sm text-slate-900 dark:text-slate-100">{title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">{desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Form / Thank-you state */}
        <div className="lg:col-span-7">
          {sent ? (
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-8 text-center space-y-3">
              <span className="w-12 h-12 rounded-full bg-green-500 inline-flex items-center justify-center">
                <Check className="w-6 h-6 text-white" strokeWidth={3} />
              </span>
              <h3 className="font-display font-bold text-xl text-slate-900 dark:text-slate-50">
                Inquiry received
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
                Thank you for reaching out about <span className="font-semibold text-slate-800 dark:text-slate-100">{orgName}</span>.
                We&rsquo;ll reply to <span className="font-semibold text-slate-800 dark:text-slate-100">{email}</span> within
                1 to 2 business days.
              </p>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                    School or organization
                  </span>
                  <input
                    className={inputClass}
                    value={orgName}
                    onChange={(e) => {
                      setOrgName(e.target.value);
                      setError(null);
                    }}
                    maxLength={120}
                    placeholder="e.g. PUP JPIA"
                    required
                  />
                </label>

                <label className="block">
                  <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                    Organization type
                  </span>
                  <select
                    className={inputClass}
                    value={orgType}
                    onChange={(e) => {
                      setOrgType(e.target.value as OrgType);
                      setError(null);
                    }}
                  >
                    {ORG_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {ORG_TYPE_LABELS[t]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                    Your name
                  </span>
                  <input
                    className={inputClass}
                    value={contactName}
                    onChange={(e) => {
                      setContactName(e.target.value);
                      setError(null);
                    }}
                    maxLength={80}
                    placeholder="Maria Santos"
                    required
                  />
                </label>

                <label className="block">
                  <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                    Role or position <span className="font-normal text-slate-400">(optional)</span>
                  </span>
                  <input
                    className={inputClass}
                    value={contactRole}
                    onChange={(e) => setContactRole(e.target.value)}
                    maxLength={80}
                    placeholder="e.g. VP for Academics, Faculty"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                    Email address
                  </span>
                  <input
                    type="email"
                    className={inputClass}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError(null);
                    }}
                    maxLength={200}
                    placeholder="you@school.edu.ph"
                    required
                  />
                </label>

                <label className="block">
                  <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                    Phone or Viber <span className="font-normal text-slate-400">(optional)</span>
                  </span>
                  <input
                    type="tel"
                    className={inputClass}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    maxLength={40}
                    placeholder="0917 123 4567"
                  />
                </label>
              </div>

              <label className="block">
                <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                  Estimated students / seats <span className="font-normal text-slate-400">(optional)</span>
                </span>
                <input
                  type="number"
                  min={1}
                  max={100000}
                  step={1}
                  inputMode="numeric"
                  className={cn(inputClass, 'sm:max-w-xs tabular-nums')}
                  value={seats}
                  onChange={(e) => {
                    setSeats(e.target.value);
                    setError(null);
                  }}
                  placeholder="e.g. 120"
                />
              </label>

              <label className="block">
                <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                  Message <span className="font-normal text-slate-400">(optional)</span>
                </span>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={1000}
                  rows={3}
                  placeholder="Target review period, questions, or how we can help your batch"
                  className={cn(inputClass, 'h-auto py-3 resize-y')}
                />
              </label>

              {error && (
                <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                  {error}
                </p>
              )}

              <Button type="submit" variant="primary" size="lg" disabled={busy}>
                {busy ? 'Sending…' : 'Send inquiry'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default PartnerInquirySection;
