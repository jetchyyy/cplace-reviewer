/**
 * Small HitPay API client (https://docs.hitpayapp.com).
 *
 * Secrets (Worker only): HITPAY_API_KEY, HITPAY_WEBHOOK_SALT (from the webhook endpoint's page
 * in HitPay > Developers > Webhook endpoints), and HITPAY_SANDBOX=true while testing.
 *
 * Webhook bodies are never trusted on their own: the Worker uses them only to learn which
 * payment or subscription changed, then reads it back from this API before granting Pro.
 */

export interface HitpayEnv {
  HITPAY_API_KEY?: string;
  HITPAY_WEBHOOK_SALT?: string;
  /** "true" uses api.sandbox.hit-pay.com. */
  HITPAY_SANDBOX?: string;
}

export class HitpayError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const hitpayConfigured = (env: HitpayEnv) => Boolean(env.HITPAY_API_KEY);
export const hitpaySandbox = (env: HitpayEnv) => env.HITPAY_SANDBOX === 'true';
const base = (env: HitpayEnv) => (hitpaySandbox(env) ? 'https://api.sandbox.hit-pay.com/v1' : 'https://api.hit-pay.com/v1');

type Params = Record<string, string | number | boolean | string[] | undefined | null>;

/** Form-encodes like HitPay's own samples (arrays as key[]=value). */
function form(params: Params): string {
  const out = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue;
    if (Array.isArray(v)) v.forEach((x) => out.append(`${k}[]`, x));
    else out.append(k, String(v));
  }
  return out.toString();
}

async function call<T>(env: HitpayEnv, method: string, path: string, params?: Params, extraHeaders: Record<string, string> = {}): Promise<T> {
  if (!env.HITPAY_API_KEY) throw new HitpayError(503, 'HitPay is not set up yet.');
  const res = await fetch(`${base(env)}${path}`, {
    method,
    headers: {
      'X-BUSINESS-API-KEY': env.HITPAY_API_KEY,
      'X-Requested-With': 'XMLHttpRequest',
      Accept: 'application/json',
      ...(params ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
      ...extraHeaders,
    },
    body: params ? form(params) : undefined,
  });
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    /* non-JSON error page */
  }
  if (!res.ok) {
    const d = data as { message?: string; errors?: Record<string, string[]> } | null;
    const detail = d?.errors ? Object.values(d.errors).flat().join(' ') : d?.message;
    console.error('HitPay', method, path, res.status, text.slice(0, 500));
    throw new HitpayError(res.status, detail || `HitPay error ${res.status}`);
  }
  return data as T;
}

// ---------------------------------------------------------------------------
// One-time payments
// ---------------------------------------------------------------------------

export interface HitpayPayment {
  id: string;
  status: string; // succeeded, refunded, partially_refunded, failed, ...
  amount: string;
  currency: string;
  payment_type?: string | null;
  fees?: string | number | null;
  refunded_amount?: string | number | null;
}

export interface HitpayPaymentRequest {
  id: string;
  url: string;
  status: string; // pending, completed, failed, expired, canceled
  amount: string;
  currency: string;
  reference_number?: string | null;
  payments?: HitpayPayment[];
}

export function createPaymentRequest(
  env: HitpayEnv,
  p: { amountPhp: number; email?: string | null; name?: string | null; purpose: string; reference: string; redirectUrl: string },
): Promise<HitpayPaymentRequest> {
  return call(env, 'POST', '/payment-requests', {
    amount: p.amountPhp.toFixed(2),
    currency: 'PHP',
    email: p.email ?? undefined,
    name: p.name ?? undefined,
    purpose: p.purpose.slice(0, 255),
    reference_number: p.reference,
    redirect_url: p.redirectUrl,
    // HitPay emails its own receipt.
    send_email: 'true',
    expires_after: '3 hours',
  });
}

export const getPaymentRequest = (env: HitpayEnv, id: string) =>
  call<HitpayPaymentRequest>(env, 'GET', `/payment-requests/${encodeURIComponent(id)}`);

/** The successful payment inside a completed payment request, if any. */
export function paidPayment(pr: HitpayPaymentRequest): HitpayPayment | null {
  if (pr.status !== 'completed') return null;
  return (pr.payments ?? []).find((p) => ['succeeded', 'succeeded_manually', 'refunded', 'partially_refunded'].includes(p.status)) ?? pr.payments?.[0] ?? null;
}

export function refund(env: HitpayEnv, paymentId: string, amountPhp: number, idempotencyKey: string) {
  return call<{ id: string; status: string; amount_refunded: number | string }>(
    env,
    'POST',
    '/refund',
    { payment_id: paymentId, amount: amountPhp.toFixed(2), send_email: 'true' },
    { 'Idempotency-Key': idempotencyKey },
  );
}

// ---------------------------------------------------------------------------
// Recurring billing (auto-renew)
// ---------------------------------------------------------------------------

export interface HitpayRecurring {
  id: string;
  url?: string | null;
  status: string; // scheduled, active, canceled, inactive, paused, expired, ...
  amount?: string | number | null;
  currency?: string | null;
  times_charged?: number | null;
  reference?: string | null;
}

/** Today in Singapore time (HitPay's start_date timezone). */
const sgToday = () => new Date(Date.now() + 8 * 3_600_000).toISOString().slice(0, 10);

export function createRecurringBilling(
  env: HitpayEnv,
  p: { amountPhp: number; email: string; name?: string | null; planName: string; reference: string; redirectUrl: string; methods: string[] },
): Promise<HitpayRecurring> {
  return call(env, 'POST', '/recurring-billing', {
    name: `CEEPA ${p.planName}`.slice(0, 255),
    description: 'CEEPA Pro, renews every month until you cancel.',
    customer_email: p.email,
    customer_name: p.name ?? undefined,
    amount: p.amountPhp.toFixed(2),
    currency: 'PHP',
    cycle: 'monthly',
    start_date: sgToday(),
    // HitPay's maximum; the person cancels whenever they like.
    times_to_be_charged: 100,
    reference: p.reference,
    redirect_url: p.redirectUrl,
    payment_methods: p.methods.length ? p.methods : undefined,
    generate_direct_link: p.methods.length === 1 ? 'true' : undefined,
    send_email: 'true',
  });
}

export const getRecurringBilling = (env: HitpayEnv, id: string) =>
  call<HitpayRecurring>(env, 'GET', `/recurring-billing/${encodeURIComponent(id)}`);

export const cancelRecurringBilling = (env: HitpayEnv, id: string) =>
  call<HitpayRecurring>(env, 'DELETE', `/recurring-billing/${encodeURIComponent(id)}`);

// ---------------------------------------------------------------------------
// Webhooks
// ---------------------------------------------------------------------------

/** HMAC-SHA256 hex of the raw body with the webhook salt, compared in constant time. */
export async function verifySignature(salt: string, rawBody: string, signature: string | null): Promise<boolean> {
  if (!signature) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(salt), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(rawBody)));
  const hex = [...mac].map((b) => b.toString(16).padStart(2, '0')).join('');
  const given = signature.trim().toLowerCase();
  if (given.length !== hex.length) return false;
  let diff = 0;
  for (let i = 0; i < hex.length; i++) diff |= hex.charCodeAt(i) ^ given.charCodeAt(i);
  return diff === 0;
}

/** Ids and references a webhook body may carry, wherever HitPay puts them. Used only to look rows up. */
export function webhookHints(raw: string, contentType: string | null): { ids: string[]; refs: string[]; emails: string[]; recurring: boolean } {
  let obj: Record<string, unknown> = {};
  try {
    obj = contentType?.includes('application/x-www-form-urlencoded') ? Object.fromEntries(new URLSearchParams(raw)) : JSON.parse(raw);
  } catch {
    /* ignore */
  }
  const ids = new Set<string>();
  const refs = new Set<string>();
  const emails = new Set<string>();
  const take = (o: Record<string, unknown> | null | undefined) => {
    if (!o || typeof o !== 'object') return;
    for (const k of ['id', 'payment_request_id', 'recurring_billing_id', 'business_recurring_billing_id', 'subscription_id']) {
      if (typeof o[k] === 'string') ids.add(o[k] as string);
    }
    for (const k of ['reference_number', 'reference']) if (typeof o[k] === 'string') refs.add(o[k] as string);
    for (const k of ['email', 'customer_email', 'buyer_email']) if (typeof o[k] === 'string') emails.add((o[k] as string).toLowerCase());
    const c = o.customer as Record<string, unknown> | undefined;
    if (c && typeof c.email === 'string') emails.add(c.email.toLowerCase());
  };
  take(obj);
  for (const k of ['payment_request', 'recurring_billing', 'subscription', 'data', 'object']) take(obj[k] as Record<string, unknown>);
  const recurring = JSON.stringify(obj).includes('recurr');
  return { ids: [...ids].slice(0, 6), refs: [...refs].slice(0, 4), emails: [...emails].slice(0, 2), recurring };
}
