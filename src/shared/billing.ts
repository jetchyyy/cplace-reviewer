/** Plans and manual payments, shared by the app and the Worker. */

/** The paid plan that needs a confirmed school email (enforced in `submit_payment`). */
export const STUDENT_PLAN_ID = 'student';

/**
 * Lowercase school addresses: .edu.ph (Philippine schools only) or .edu (e.g. student.ateneo.edu).
 * No "+" tags, so one mailbox can't unlock several accounts.
 */
export const SCHOOL_EMAIL_RE = /^[a-z0-9._%-]{1,64}@([a-z0-9-]+\.)+edu(\.ph)?$/;

/** Known non-.edu school email domains (e.g. PHINMA Education schools use @phinmaed.com). */
export const SCHOOL_EMAIL_DOMAINS = ['phinmaed.com'] as const;

const GENERAL_EMAIL_RE = /^[a-z0-9._%-]{1,64}@([a-z0-9-]+\.)+[a-z]{2,}$/;

/** True for .edu.ph, .edu, or allowlisted school email domains (no "+" tags). */
export function isSchoolEmail(raw: string): boolean {
  const email = raw.trim().toLowerCase();
  if (SCHOOL_EMAIL_RE.test(email)) return true;
  if (!GENERAL_EMAIL_RE.test(email)) return false;
  const domain = email.slice(email.indexOf('@') + 1);
  return SCHOOL_EMAIL_DOMAINS.some((d) => domain === d || domain.endsWith(`.${d}`));
}

export type PlanKind = 'free' | 'paid' | 'custom';

export interface Plan {
  id: string;
  name: string;
  kind: PlanKind;
  pricePhp: number | null;
  /** Regular price shown struck through, if discounted. */
  comparePhp: number | null;
  /** Days of Pro a paid plan adds. */
  durationDays: number | null;
  periodLabel: string | null;
  tagline: string | null;
  features: string[];
  highlight: boolean;
  active: boolean;
  sort: number;
}

export interface PaymentMethod {
  id: number;
  label: string;
  accountName: string;
  accountNumber: string;
  instructions: string | null;
  /** Optional data:image URL of the QR code. */
  qrImage: string | null;
  active: boolean;
  sort: number;
}

export type PaymentStatus = 'pending' | 'approved' | 'rejected';

export interface Payment {
  id: number;
  planId: string;
  planName: string;
  methodLabel: string | null;
  /** What the user pays (after any promo discount). */
  amountPhp: number;
  /** Plan price before the discount (null on payments made before promo codes). */
  originalAmountPhp: number | null;
  discountPhp: number;
  promoCode: string | null;
  referenceNo: string;
  payerName: string;
  note: string | null;
  status: PaymentStatus;
  daysGranted: number | null;
  adminNote: string | null;
  createdAt: string;
  reviewedAt: string | null;
}

/** Admin list row: a payment plus who sent it. */
export interface AdminPayment extends Payment {
  userId: string;
  userEmail: string | null;
  userName: string | null;
  proUntil: string | null;
  /** Optional data:image URL of a school ID / enrollment proof for student plan payments. */
  studentProof?: string | null;
}

/** GET /api/plans */
export interface PlansResponse {
  plans: Plan[];
  methods: PaymentMethod[];
  /** This user's last 10 submissions, newest first. */
  payments: Payment[];
  proUntil: string | null;
  /** School email confirmed in the last year, for the student plan. */
  studentEmail: string | null;
}

/** POST /api/payments */
export interface SubmitPaymentBody {
  planId: string;
  methodId: number;
  referenceNo: string;
  payerName: string;
  note?: string;
  promoCode?: string;
  /** Optional data:image URL of a school ID / enrollment proof when applying without a school email. */
  studentProof?: string;
}

export const ORG_TYPES = ['school', 'council', 'review-center', 'jpia', 'other'] as const;
export type OrgType = (typeof ORG_TYPES)[number];
export const ORG_TYPE_LABELS: Record<OrgType, string> = {
  school: 'School / university',
  council: 'Student council',
  'review-center': 'Review center',
  jpia: 'JPIA chapter',
  other: 'Other organization',
};

/** POST /api/partners */
export interface PartnerInquiryBody {
  orgName: string;
  orgType: OrgType;
  contactName: string;
  contactRole?: string;
  email: string;
  phone?: string;
  seats?: number;
  message?: string;
}

export type InquiryStatus = 'new' | 'contacted' | 'won' | 'lost';

export interface PartnerInquiry extends Required<Omit<PartnerInquiryBody, 'contactRole' | 'phone' | 'seats' | 'message'>> {
  id: number;
  contactRole: string | null;
  phone: string | null;
  seats: number | null;
  message: string | null;
  status: InquiryStatus;
  createdAt: string;
}

/** GET /api/admin/billing */
export interface AdminBillingResponse {
  plans: Plan[];
  methods: PaymentMethod[];
}

/** Body for POST /api/admin/methods and PATCH /api/admin/methods/:id (PATCH may send a subset). */
export type PaymentMethodInput = Omit<PaymentMethod, 'id'>;

/** Body for PATCH /api/admin/plans/:id (any subset; id and kind can't change). */
export type PlanInput = Partial<Omit<Plan, 'id' | 'kind'>>;

/** Largest QR or student proof data URL the database accepts (characters). */
export const QR_MAX_CHARS = 700_000;
export const STUDENT_PROOF_MAX_CHARS = QR_MAX_CHARS;

export type PromoKind = 'percent' | 'fixed';

/** POST /api/promo/quote body { planId, code? } → PromoQuote */
export interface PromoQuote {
  ok: boolean;
  error?: string;
  planId?: string;
  originalPhp?: number;
  discountPhp?: number;
  finalPhp?: number;
  code?: string;
  kind?: PromoKind;
  value?: number;
}

export type OfferPlace = 'both' | 'landing' | 'app';
export const OFFER_TEXT_MAX = 60;

/** The live promo code shown as a banner (live_offer() in the database). */
export interface Offer {
  id: number;
  code: string;
  text: string | null;
  kind: PromoKind;
  value: number;
  endsAt: string | null;
  /** Set only when the code works on exactly one plan. */
  plan: { id: string; name: string; originalPhp: number; finalPhp: number } | null;
}

export interface PromoCode {
  id: number;
  code: string;
  kind: PromoKind;
  /** percent: 1-100. fixed: pesos off. */
  value: number;
  /** null = every paid plan. */
  planIds: string[] | null;
  /** null = unlimited. */
  maxUses: number | null;
  perUserLimit: number;
  startsAt: string | null;
  endsAt: string | null;
  active: boolean;
  note: string | null;
  /** Where its offer banner shows; null = no banner. */
  banner: OfferPlace | null;
  /** Banner headline; null = written from the plan and price. */
  bannerText: string | null;
  createdAt: string;
  /** Pending + approved payments using it. */
  uses: number;
  /** Approved payments using it. */
  approvedUses: number;
  /** Total pesos discounted on approved payments. */
  discountGivenPhp: number;
}

/** POST /api/admin/promos and PATCH /api/admin/promos/:id (PATCH may send a subset; code can't change). */
export type PromoCodeInput = Pick<PromoCode, 'code' | 'kind' | 'value' | 'planIds' | 'maxUses' | 'perUserLimit' | 'startsAt' | 'endsAt' | 'active' | 'note'> & Partial<Pick<PromoCode, 'banner' | 'bannerText'>>;

export const PROMO_CODE_RE = /^[A-Z0-9-]{3,30}$/;
/** /plans#promo=CODE opens the plans with the code ready. Works as a link to share too. */
export const PROMO_HASH_RE = /^#promo=([A-Z0-9-]{3,30})$/i;

/** Maximum number of Pro days an admin can grant in one action. */
export const PRO_MAX_DAYS = 3650;

/** POST /api/admin/users/:id/pro */
export interface AdminProBody {
  days?: number;
  revoke?: boolean;
  note?: string;
}

/**
 * Computes a new ISO `pro_until` timestamp by adding `days` to the later of
 * `currentProUntil` or `nowMs` (matching `admin_review_payment` in SQL).
 */
export function extendProUntil(currentProUntil: string | null | undefined, days: number, nowMs = Date.now()): string {
  const prevMs = currentProUntil ? Date.parse(currentProUntil) : 0;
  const baseMs = Number.isFinite(prevMs) && prevMs > nowMs ? prevMs : nowMs;
  return new Date(baseMs + days * 86_400_000).toISOString();
}
