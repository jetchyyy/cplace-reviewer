/** Plans and manual payments, shared by the app and the Worker. */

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
  amountPhp: number;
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
}

/** GET /api/plans */
export interface PlansResponse {
  plans: Plan[];
  methods: PaymentMethod[];
  /** This user's last 10 submissions, newest first. */
  payments: Payment[];
  proUntil: string | null;
}

/** POST /api/payments */
export interface SubmitPaymentBody {
  planId: string;
  methodId: number;
  referenceNo: string;
  payerName: string;
  note?: string;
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

/** Largest QR data URL the database accepts (characters). */
export const QR_MAX_CHARS = 700_000;
