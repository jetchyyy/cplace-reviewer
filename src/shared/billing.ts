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
  /** Can be bought with monthly auto-renew (HitPay recurring billing). */
  autoRenew: boolean;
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

/**
 * pending: waiting for an admin (manual) or for HitPay (automated checkout).
 * expired: a HitPay checkout that was never paid. refunded: fully refunded.
 */
export type PaymentStatus = 'pending' | 'approved' | 'rejected' | 'expired' | 'refunded';

/** manual: transfer + reference number, approved by hand. hitpay: online checkout or auto-renew charge. */
export type PaymentProvider = 'manual' | 'hitpay';

/** Admin switch: which checkout the Plans page offers. */
export type PaymentMode = 'manual' | 'automated';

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
  provider: PaymentProvider;
  /** How the buyer paid on HitPay (gcash, card, qrph_netbank, ...). */
  paymentType: string | null;
  /** HitPay checkout page, while a checkout is pending. */
  checkoutUrl: string | null;
  /** Set on auto-renew charges. */
  subscriptionId: number | null;
  refundedPhp: number;
  refundedAt: string | null;
  paidAt: string | null;
}

/** Admin list row: a payment plus who sent it. */
export interface AdminPayment extends Payment {
  userId: string;
  userEmail: string | null;
  userName: string | null;
  proUntil: string | null;
  /** Optional data:image URL of a school ID / enrollment proof for student plan payments. */
  studentProof?: string | null;
  /** HitPay processing fee in pesos, when known. */
  feePhp?: number | null;
  /** HitPay payment id (what a refund uses). */
  providerPaymentId?: string | null;
}

export type SubscriptionStatus = 'pending' | 'active' | 'past_due' | 'cancelled' | 'expired';

/** Monthly auto-renew through HitPay recurring billing. */
export interface Subscription {
  id: number;
  planId: string;
  planName: string;
  status: SubscriptionStatus;
  amountPhp: number;
  /** Pro days each charge adds. */
  creditDays: number;
  chargesCredited: number;
  createdAt: string;
  activatedAt: string | null;
  lastChargeAt: string | null;
  cancelledAt: string | null;
  /** Roughly when the next charge happens (last charge + one month); null if none is expected. */
  nextChargeAt: string | null;
  /** HitPay page to finish setting it up, while pending. */
  checkoutUrl: string | null;
}

/** What checkout the Plans page should show. */
export interface CheckoutInfo {
  /** The admin's choice. */
  mode: PaymentMode;
  /** True when mode is automated and HitPay is configured on the server. Otherwise show manual payment. */
  online: boolean;
  /** Offer the monthly auto-renew option (plans with autoRenew). */
  autoRenew: boolean;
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
  checkout: CheckoutInfo;
  /** The user's live (pending, active or past_due) auto-renew, else their latest one, else null. */
  subscription: Subscription | null;
}

/** POST /api/checkout: open a HitPay checkout (online mode only). */
export interface CheckoutBody {
  planId: string;
  promoCode?: string;
  /** Same rules as SubmitPaymentBody.studentProof. */
  studentProof?: string;
}

/** POST /api/checkout → send the browser to `url`, or (free with a promo code) Pro is already on. */
export type CheckoutResponse =
  | { free: false; paymentId: number; url: string }
  | { free: true; paymentId: number; proUntil: string };

/**
 * POST /api/checkout/verify { paymentId } → asks HitPay now (used on return from checkout,
 * in case the webhook is late). Poll every few seconds until status isn't 'pending'.
 */
export interface CheckoutVerifyResponse {
  status: PaymentStatus;
  proUntil: string | null;
}

/** POST /api/subscription { planId } → send the browser to `url` to authorize GCash/card. */
export interface SubscriptionStartResponse {
  subscriptionId: number;
  url: string;
}

/**
 * POST /api/subscription/cancel → stops future charges; Pro already paid for stays.
 * POST /api/subscription/sync → re-reads the subscription from HitPay (use on return from HitPay).
 * Both return { subscription, proUntil }.
 */
export interface SubscriptionStateResponse {
  subscription: Subscription | null;
  proUntil: string | null;
}

/** Return URLs: /plans?checkout=<paymentId> and /plans?subscription=<subscriptionId>. */
export const CHECKOUT_RETURN_PARAM = 'checkout';
export const SUBSCRIPTION_RETURN_PARAM = 'subscription';

/** HitPay recurring payment methods an admin can offer. */
export const AUTO_RENEW_METHODS = ['gcash', 'card', 'shopee_pay'] as const;
export type AutoRenewMethod = (typeof AUTO_RENEW_METHODS)[number];

export interface BillingSettings {
  paymentMode: PaymentMode;
  autoRenewEnabled: boolean;
  /** Empty = HitPay decides. */
  autoRenewMethods: AutoRenewMethod[];
  updatedAt: string | null;
}

/** HitPay setup as the Worker sees it (secrets are never sent, only whether they are set). */
export interface HitpayStatus {
  /** HITPAY_API_KEY is set. Without it, automated mode falls back to manual. */
  configured: boolean;
  /** HITPAY_WEBHOOK_SALT is set (webhooks are signature-checked). */
  webhookSalt: boolean;
  sandbox: boolean;
  /** Paste this into HitPay > Developers > Webhook endpoints. */
  webhookUrl: string;
}

/** PUT /api/admin/billing/settings (any subset). */
export type BillingSettingsInput = Partial<Omit<BillingSettings, 'updatedAt'>>;

/** POST /api/admin/payments/:id/refund. Omit amountPhp for a full refund. */
export interface AdminRefundBody {
  amountPhp?: number;
  /** Take the payment's Pro days back off the account. */
  revokePro: boolean;
  note?: string;
}

/** GET /api/admin/subscriptions?status=active|past_due|cancelled|pending|expired|all */
export interface AdminSubscription extends Subscription {
  userId: string | null;
  userEmail: string | null;
  userName: string | null;
}

export type RevenueBucket = 'day' | 'week' | 'month';

/** GET /api/admin/revenue?from=YYYY-MM-DD&to=YYYY-MM-DD&bucket=day|week|month (Manila dates, `to` inclusive). */
export interface AdminRevenueResponse {
  from: string;
  to: string;
  bucket: RevenueBucket;
  totals: {
    /** Money received in the range (approved + later refunded payments), before refunds and fees. */
    grossPhp: number;
    /** Refunds made in the range. */
    refundsPhp: number;
    /** HitPay fees on payments in the range (manual payments have none recorded). */
    feesPhp: number;
    /** Promo discounts given on paid payments in the range. */
    discountsPhp: number;
    paidCount: number;
    /** Plans unlocked with a 100% promo code. */
    freePromoCount: number;
    payingUsers: number;
    /** Paying users whose first ever payment is in the range. */
    newPayingUsers: number;
    /** Auto-renew charges in the range. */
    renewalsCount: number;
    /** Manual payments waiting for review now (not range-bound). */
    pendingCount: number;
    pendingPhp: number;
    /** HitPay one-time checkouts opened in the range, and how many were paid. */
    checkoutsStarted: number;
    checkoutsPaid: number;
    /** Now (not range-bound). */
    activeSubscriptions: number;
    pastDueSubscriptions: number;
    /** Monthly recurring revenue: sum of active auto-renew prices. */
    mrrPhp: number;
    cancelledSubscriptions: number;
    /** Accounts with Pro right now (any source). */
    activePro: number;
  };
  lifetime: { grossPhp: number; refundsPhp: number; feesPhp: number; paidCount: number };
  /** One point per bucket, oldest first. bucket is the bucket's start date (YYYY-MM-DD, Manila). */
  series: { bucket: string; grossPhp: number; refundsPhp: number; feesPhp: number; count: number }[];
  byPlan: { planId: string; planName: string; count: number; grossPhp: number }[];
  byProvider: { provider: PaymentProvider; count: number; grossPhp: number; feesPhp: number }[];
  /** gcash, card, a manual method label, ... */
  byMethod: { method: string; count: number; grossPhp: number }[];
  byPromo: { code: string; uses: number; grossPhp: number; discountPhp: number }[];
}

/** Net = gross - refunds - fees. */
export function netRevenue(t: { grossPhp: number; refundsPhp: number; feesPhp: number }): number {
  return Math.round((t.grossPhp - t.refundsPhp - t.feesPhp) * 100) / 100;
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
  settings: BillingSettings;
  hitpay: HitpayStatus;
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
