/**
 * CEEPA Worker: serves the app's static files and a small /api in front of Supabase.
 *
 * The browser never talks to Supabase. The Supabase keys live here as secrets,
 * and the login session lives in HttpOnly cookies that page scripts cannot read.
 * Row-level security in Postgres still applies: user queries run as the signed-in user.
 * Admin queries use the secret key, and only after the caller is checked to be staff.
 */
import { createServerClient, parseCookieHeader, serializeCookieHeader } from '@supabase/ssr';
import { createClient, type EmailOtpType, type SupabaseClient, type User } from '@supabase/supabase-js';
import { isSyncedKey, STATUSES, SUBJECTS, TRACKS, type ApiProfile, type MeResponse, type Role } from '../src/shared/sync-keys';
import {
  extendProUntil,
  isSchoolEmail,
  ORG_TYPES,
  PRO_MAX_DAYS,
  OFFER_TEXT_MAX,
  PROMO_CODE_RE,
  QR_MAX_CHARS,
  STUDENT_PROOF_MAX_CHARS,
  AUTO_RENEW_METHODS,
  type AdminPayment,
  type AdminProBody,
  type AdminRefundBody,
  type AdminSubscription,
  type BillingSettings,
  type CheckoutBody,
  type CheckoutInfo,
  type CheckoutResponse,
  type Subscription,
  type Payment,
  type PaymentMethod,
  type PartnerInquiry,
  type PartnerInquiryBody,
  type Plan,
  type Offer,
  type PromoCode,
  type SubmitPaymentBody,
} from '../src/shared/billing';
import { confirmEmail, loginEmail, resetPasswordEmail, studentCodeEmail, type EmailMessage } from '../src/shared/emails';
import { DEFAULT_PUSH_PREFS, PUSH_BODY_MAX, PUSH_TITLE_MAX, isAppPath, isPushEndpoint, type AdminPushInfo, type PushInfo, type PushPayload, type PushPrefs, type PushSubscribeBody } from '../src/shared/push';
import { encryptPush, vapidPublicKey, vapidSigner, type PushTarget } from './webPush';
import { GameRoom, RoomDirectory, type RoomsEnv } from './rooms';
import {
  cancelRecurringBilling,
  createPaymentRequest,
  createRecurringBilling,
  getPaymentRequest,
  getRecurringBilling,
  HitpayError,
  hitpayConfigured,
  hitpaySandbox,
  paidPayment,
  refund as hitpayRefund,
  verifySignature,
  webhookHints,
  type HitpayEnv,
} from './hitpay';
import { cleanSettings } from '../src/shared/mpRoom';
import { ROOM_CODE_ALPHABET, ROOM_CODE_RE, type CreateRoomBody, type RoomKind } from '../src/shared/multiplayer';

export { GameRoom, RoomDirectory };

interface Env extends RoomsEnv, HitpayEnv {
  ASSETS: Fetcher;
  SUPABASE_URL: string;
  /** Publishable (or legacy anon) key: user requests, row-level security applies. */
  SUPABASE_KEY: string;
  /** Secret (service_role) key: admin dashboard, account deletion and testimonials only. */
  SUPABASE_SECRET_KEY?: string;
  /** Resend API key and a sender on a domain verified there: every email the app sends. */
  RESEND_API_KEY?: string;
  MAIL_FROM?: string;
  /** Key that signs push notifications (npm run push:keys). */
  VAPID_JWK?: string;
  /** Cloudflare rate limiting binding (see wrangler.jsonc). */
  AUTH_LIMITER?: RateLimit;
}

const MAX_BODY = 2_000_000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const QUESTION_ID_RE = /^[a-z]{2,4}-[0-9a-z-]{1,40}$/;
const OTP_TYPES: EmailOtpType[] = ['signup', 'email', 'recovery', 'invite', 'magiclink', 'email_change'];
const REPORT_REASONS = ['wrong-answer', 'unclear', 'outdated', 'typo', 'other'];
const REFERRAL_CODE_RE = /^[A-Za-z0-9]{4,12}$/;

class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);

    const cookies: string[] = [];
    try {
      const ws = url.pathname.match(/^\/api\/mp\/rooms\/([^/]+)\/ws$/);
      if (ws) return await roomSocket(request, url, env, ws[1], cookies);
      // HitPay calls this from its servers, so it skips the same-origin guard (it checks a signature instead).
      if (url.pathname === '/api/hitpay/webhook' && request.method === 'POST') return await hitpayWebhook(request, env);
      guard(request, url);
      const sb = supabaseFor(request, env, url, cookies);
      const res = url.pathname.startsWith('/api/admin/') ? await adminRoute(request, url, env, sb) : await route(request, url, env, sb);
      for (const c of cookies) res.headers.append('Set-Cookie', c);
      return res;
    } catch (e) {
      const status = e instanceof HttpError ? e.status : 500;
      if (status === 500) console.error(e);
      const res = json({ error: status === 500 ? 'Something went wrong.' : (e as Error).message }, status);
      for (const c of cookies) res.headers.append('Set-Cookie', c);
      return res;
    }
  },

  /** Every minute (see wrangler.jsonc): send waiting push notifications. */
  async scheduled(_event: ScheduledController, env: Env): Promise<void> {
    // Billing first: it may queue renewal reminders for the push run to send.
    await billingTick(env).catch((e) => console.error('billing tick', e));
    await sendDuePushes(env);
  },
} satisfies ExportedHandler<Env>;

/** Blocks cross-site writes: same-origin only, plus a custom header other sites cannot send without CORS. */
function guard(request: Request, url: URL) {
  if (request.method === 'GET') return;
  const origin = request.headers.get('Origin');
  if (origin && origin !== url.origin) throw new HttpError(403, 'Forbidden');
  if (request.headers.get('X-CEEPA') !== '1') throw new HttpError(403, 'Forbidden');
  const len = Number(request.headers.get('Content-Length') ?? 0);
  if (len > MAX_BODY) throw new HttpError(413, 'Too large');
}

/** Supabase client acting as the visitor, with its session kept in HttpOnly cookies. */
function supabaseFor(request: Request, env: Env, url: URL, out: string[]): SupabaseClient {
  if (!env.SUPABASE_URL || !env.SUPABASE_KEY) throw new Error('SUPABASE_URL / SUPABASE_KEY are not set on the Worker');
  const secure = url.protocol === 'https:';
  return createServerClient(env.SUPABASE_URL, env.SUPABASE_KEY, {
    cookies: {
      getAll: () => parseCookieHeader(request.headers.get('Cookie') ?? '').map((c) => ({ name: c.name, value: c.value ?? '' })),
      setAll: (list) => {
        for (const { name, value, options } of list) {
          out.push(serializeCookieHeader(name, value, { ...options, httpOnly: true, secure, sameSite: 'lax', path: '/' }));
        }
      },
    },
    // Lets Supabase apply its per-IP auth limits to the visitor rather than to Cloudflare.
    global: { headers: { 'X-Forwarded-For': request.headers.get('CF-Connecting-IP') ?? '' } },
  });
}

/** Client with the secret key. Bypasses row-level security, so callers must check permissions first. */
function serviceClient(env: Env): SupabaseClient {
  if (!env.SUPABASE_SECRET_KEY) throw new HttpError(503, 'The admin key (SUPABASE_SECRET_KEY) is not set on the Worker.');
  return createClient(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
}

// ---------------------------------------------------------------------------
// User routes
// ---------------------------------------------------------------------------

async function route(request: Request, url: URL, env: Env, sb: SupabaseClient): Promise<Response> {
  const path = url.pathname;
  const method = request.method;

  if (
    (method === 'POST' && (path.startsWith('/api/auth/') || path.startsWith('/api/student/') || path.startsWith('/api/push/') || path === '/api/reports' || path === '/api/feedback' || path === '/api/referrals/claim' || path === '/api/payments' || path === '/api/checkout' || path === '/api/subscription' || path === '/api/subscription/cancel' || path === '/api/partners' || path === '/api/promo/quote' || path === '/api/mp/rooms')) ||
    path === '/api/referrals/inviter'
  ) {
    await rateLimit(request, env, path);
  }

  switch (`${method} ${path}`) {
    case 'GET /api/me':
      return me(sb);

    case 'POST /api/auth/login': {
      const { email, password } = await body<{ email: string; password: string }>(request);
      if (!EMAIL_RE.test(email ?? '') || !password) throw new HttpError(400, 'Enter your email and password.');
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw new HttpError(400, error.message);
      return json({ ok: true });
    }

    case 'POST /api/auth/signup': {
      // No password: the account opens once the email is confirmed. Later logins use an emailed code or Google.
      const b = await body<{ email: string; profile: Partial<ApiProfile>; acceptTerms: boolean; referralCode?: string }>(request);
      if (b.acceptTerms !== true) throw new HttpError(400, 'Please agree to the Terms and Privacy Policy.');
      const p = cleanProfile(b.profile ?? {});
      // The database trigger turns this metadata into the profile row.
      await sendAccountEmail(env, url.origin, 'signup', b.email, {
        first_name: p.firstName,
        track: p.track,
        status: p.status,
        year_level: p.yearLevel,
        target_exam: p.targetExam,
        focus_subjects: p.focusSubjects,
        daily_questions: p.dailyQuestions,
        terms_accepted: true,
        // The database trigger links the new account to the inviter.
        referral_code: typeof b.referralCode === 'string' && REFERRAL_CODE_RE.test(b.referralCode.trim()) ? b.referralCode.trim().toUpperCase() : undefined,
      });
      return json({ session: false });
    }

    case 'POST /api/auth/code': {
      const { email } = await body<{ email: string }>(request);
      await sendAccountEmail(env, url.origin, 'login', email);
      return json({ ok: true }); // same answer either way, so accounts can't be probed
    }

    case 'POST /api/auth/logout':
      await sb.auth.signOut();
      return json({ ok: true });

    case 'POST /api/auth/forgot': {
      const { email } = await body<{ email: string }>(request);
      await sendAccountEmail(env, url.origin, 'reset', email);
      return json({ ok: true }); // same answer either way, so accounts can't be probed
    }

    case 'POST /api/auth/verify': {
      const b = await body<{ tokenHash?: string; type?: EmailOtpType; email?: string; code?: string }>(request);
      if (b.code !== undefined) {
        const email = cleanEmail(b.email);
        if (typeof b.code !== 'string' || !/^\d{6,10}$/.test(b.code)) throw new HttpError(400, 'Enter the code from the email.');
        // Per address too, so a code can't be guessed from many connections.
        const guess = await env.AUTH_LIMITER?.limit({ key: `code:${email}` });
        if (guess && !guess.success) throw new HttpError(429, 'Too many tries. Wait a minute and try again.');
        const { error } = await sb.auth.verifyOtp({ email, token: b.code, type: 'email' });
        if (error) throw new HttpError(400, error.code === 'user_banned' ? 'This account is suspended.' : 'That code isn’t right or has expired. Check it or send a new one.');
        return json({ ok: true });
      }
      if (!b.tokenHash || !b.type || !OTP_TYPES.includes(b.type)) throw new HttpError(400, 'Invalid link.');
      const { error } = await sb.auth.verifyOtp({ token_hash: b.tokenHash, type: b.type });
      if (error) throw new HttpError(400, error.message);
      return json({ ok: true });
    }

    case 'POST /api/auth/password': {
      const { password } = await body<{ password: string }>(request);
      if (typeof password !== 'string' || password.length < 8) throw new HttpError(400, 'Use at least 8 characters.');
      await requireUser(sb);
      const { error } = await sb.auth.updateUser({ password });
      if (error) throw new HttpError(400, error.message);
      return json({ ok: true });
    }

    case 'GET /api/auth/providers':
      return json({ google: await googleEnabled(env) }, 200, 'public, max-age=300');

    case 'GET /api/auth/google': {
      if (!(await googleEnabled(env))) return redirect(`${url.origin}/login?error=google`);
      const { data, error } = await sb.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${url.origin}/api/auth/callback`, skipBrowserRedirect: true },
      });
      if (error || !data.url) return redirect(`${url.origin}/login?error=google`);
      return redirect(data.url);
    }

    case 'GET /api/auth/callback': {
      const code = url.searchParams.get('code');
      if (!code) return redirect(`${url.origin}/login?error=google`);
      const { error } = await sb.auth.exchangeCodeForSession(code);
      return redirect(`${url.origin}${error ? '/login?error=google' : '/'}`);
    }

    case 'PUT /api/profile': {
      const user = await requireUser(sb);
      const b = await body<Partial<ApiProfile> & { acceptTerms?: boolean }>(request);
      const p = cleanProfile(b);
      const row: Record<string, unknown> = {
        track: p.track,
        status: p.status,
        year_level: p.yearLevel,
        target_exam: p.targetExam,
        focus_subjects: p.focusSubjects,
        daily_questions: p.dailyQuestions,
      };
      if (p.firstName) row.first_name = p.firstName;
      if (b.acceptTerms === true) row.terms_accepted_at = new Date().toISOString();
      const { data, error } = await sb.from('profiles').update(row).eq('id', user.id).select('id');
      if (error) throw new HttpError(400, 'Could not save your profile.');
      if (!data?.length) {
        const { error: insertError } = await sb.from('profiles').insert({ id: user.id, ...row });
        if (insertError) throw new HttpError(400, 'Could not save your profile.');
      }
      return json({ ok: true });
    }

    case 'POST /api/state': {
      const user = await requireUser(sb);
      const b = await body<{ upserts?: { key: string; data: unknown }[]; deletes?: string[] }>(request);
      const upserts = (b.upserts ?? []).filter((u) => isSyncedKey(u.key)).map((u) => ({ user_id: user.id, key: u.key, data: u.data }));
      const deletes = (b.deletes ?? []).filter(isSyncedKey);
      if (upserts.length) {
        const { error } = await sb.from('user_state').upsert(upserts, { onConflict: 'user_id,key' });
        if (error) throw new HttpError(400, 'Could not save progress.');
      }
      if (deletes.length) {
        const { error } = await sb.from('user_state').delete().eq('user_id', user.id).in('key', deletes);
        if (error) throw new HttpError(400, 'Could not save progress.');
      }
      await sb.rpc('touch_last_active');
      // A referred friend qualifies once they've answered enough questions; this pays both sides.
      const { data: reward } = await sb.rpc('qualify_my_referral');
      return json({ ok: true, referralReward: reward ?? null });
    }

    case 'GET /api/referrals': {
      await requireUser(sb);
      const { data, error } = await sb.rpc('my_referrals');
      if (error) throw new HttpError(503, 'Referrals are not set up yet.');
      return json(data);
    }

    case 'POST /api/referrals/claim': {
      await requireUser(sb);
      const { code } = await body<{ code: string }>(request);
      if (typeof code !== 'string' || !REFERRAL_CODE_RE.test(code.trim())) throw new HttpError(400, 'That code doesn’t look right.');
      const { data, error } = await sb.rpc('claim_referral', { p_code: code.trim() });
      if (error) throw new HttpError(400, 'Could not use that code.');
      if (!data) throw new HttpError(400, 'That code can’t be used on this account.');
      return json({ ok: true });
    }

    case 'GET /api/referrals/inviter': {
      const code = url.searchParams.get('code')?.trim() ?? '';
      if (!REFERRAL_CODE_RE.test(code)) return json({ name: null });
      const { data } = await sb.rpc('referral_inviter', { p_code: code });
      return json({ name: typeof data === 'string' ? data : null }, 200, 'private, max-age=300');
    }

    case 'GET /api/plans/public': {
      // Plan cards for the landing page (no payment details). Empty until the secret key is set.
      if (!env.SUPABASE_SECRET_KEY) return json({ plans: [], offer: null }, 200, 'public, max-age=60');
      const svc = serviceClient(env);
      const [plans, offer] = await Promise.all([
        svc.from('plans').select('*').eq('active', true).order('sort'),
        svc.rpc('live_offer', { p_place: 'landing' }),
      ]);
      // Short cache, so an offer turned off in the dashboard goes away within a minute.
      return json({ plans: (plans.data ?? []).map(toPlan), offer: (offer.data as Offer | null) ?? null }, 200, 'public, max-age=60');
    }

    case 'GET /api/plans': {
      const user = await requireUser(sb);
      const [plans, methods, payments, profile, studentEmail, settings, subscription] = await Promise.all([
        sb.from('plans').select('*').order('sort'),
        sb.from('payment_methods').select('*').order('sort'),
        sb.from('payments').select('*, plans(name), payment_methods(label), promo_codes(code)').eq('user_id', user.id).order('created_at', { ascending: false }).limit(10),
        sb.from('profiles').select('pro_until').eq('id', user.id).maybeSingle(),
        confirmedSchoolEmail(env, user.id),
        loadSettings(sb),
        latestSubscription(sb, user.id),
      ]);
      if (plans.error) throw new HttpError(503, 'Plans are not set up yet.');
      return json({
        plans: (plans.data ?? []).map(toPlan),
        methods: (methods.data ?? []).map(toMethod),
        payments: (payments.data ?? []).map(toPayment),
        proUntil: profile.data?.pro_until ?? null,
        studentEmail,
        checkout: checkoutInfo(env, settings),
        subscription,
      });
    }

    case 'POST /api/student/code': {
      const user = await requireUser(sb);
      const b = await body<{ email: string }>(request);
      const email = str(b.email, 200).toLowerCase();
      if (!isSchoolEmail(email)) throw new HttpError(400, 'Use your school email (such as .edu.ph, .edu, or @phinmaed.com), or upload your school ID instead.');
      if (!env.RESEND_API_KEY || !env.MAIL_FROM) throw new HttpError(503, 'School email checks are not set up yet.');
      const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, '0');
      const { data, error } = await serviceClient(env).rpc('start_student_verification', { p_user: user.id, p_email: email, p_code: code });
      if (error) throw new HttpError(503, 'School email checks are not set up yet.');
      if (!data.ok) throw new HttpError(400, data.error);
      await sendMail(env, email, studentCodeEmail(code, url.origin));
      return json({ ok: true });
    }

    case 'POST /api/student/confirm': {
      const user = await requireUser(sb);
      const { code } = await body<{ code: string }>(request);
      if (typeof code !== 'string' || !/^\d{6}$/.test(code)) throw new HttpError(400, 'Enter the 6-digit code.');
      const { data, error } = await serviceClient(env).rpc('confirm_student_verification', { p_user: user.id, p_code: code });
      if (error) throw new HttpError(503, 'School email checks are not set up yet.');
      if (!data.ok) throw new HttpError(400, data.error);
      return json({ email: data.email });
    }

    case 'GET /api/push': {
      const user = await requireUser(sb);
      const info: PushInfo = { publicKey: env.SUPABASE_SECRET_KEY ? vapidPublicKey(env.VAPID_JWK) : null, prefs: DEFAULT_PUSH_PREFS };
      if (!info.publicKey) return json(info);
      const { data, error } = await serviceClient(env).from('push_prefs').select('reminders, account, offers').eq('user_id', user.id).maybeSingle();
      if (error) return json({ ...info, publicKey: null }); // the migration hasn't been run
      return json({ ...info, prefs: data ?? info.prefs });
    }

    case 'POST /api/push/subscribe': {
      const user = await requireUser(sb);
      const b = await body<PushSubscribeBody>(request);
      if (!isPushEndpoint(b.endpoint) || !/^[\w-]{87}=?$/.test(b.p256dh ?? '') || !/^[\w-]{22}(==)?$/.test(b.auth ?? '')) {
        throw new HttpError(400, 'This browser’s notifications aren’t supported.');
      }
      const svc = serviceClient(env);
      const { error } = await svc.rpc('save_push_subscription', { p_user: user.id, p_endpoint: b.endpoint, p_p256dh: b.p256dh, p_auth: b.auth });
      if (error) throw new HttpError(503, 'Notifications are not set up yet.');
      if (typeof b.offers === 'boolean') await svc.from('push_prefs').update({ offers: b.offers }).eq('user_id', user.id);
      return json({ ok: true });
    }

    case 'POST /api/push/unsubscribe': {
      const user = await requireUser(sb);
      const { endpoint } = await body<{ endpoint: string }>(request);
      // Whoever holds the endpoint is on that device, so a subscription left by someone else goes too.
      const { error } = await serviceClient(env).from('push_subscriptions').delete().eq('endpoint', String(endpoint ?? ''));
      if (error) console.error('push unsubscribe', user.id, error.message);
      return json({ ok: true });
    }

    case 'PUT /api/push/prefs': {
      const user = await requireUser(sb);
      const b = await body<PushPrefs>(request);
      const row = { user_id: user.id, reminders: b.reminders === true, account: b.account === true, offers: b.offers === true };
      const { error } = await serviceClient(env).from('push_prefs').upsert(row);
      if (error) throw new HttpError(503, 'Could not save. Try again.');
      return json({ ok: true });
    }

    case 'POST /api/promo/quote': {
      await requireUser(sb);
      const b = await body<{ planId: string; code?: string }>(request);
      const code = typeof b.code === 'string' ? b.code.trim().toUpperCase() : '';
      if (code && !PROMO_CODE_RE.test(code)) return json({ ok: false, error: 'That promo code isn’t valid.' });
      const { data, error } = await sb.rpc('quote_plan', { p_plan: String(b.planId ?? ''), p_code: code || null });
      if (error) throw new HttpError(503, 'Promo codes are not set up yet.');
      const quote = { ...((data ?? {}) as Record<string, unknown>) };
      delete quote.promoId; // internal id, not needed by the app
      return json(quote);
    }

    case 'POST /api/payments': {
      await requireUser(sb);
      if (checkoutInfo(env, await loadSettings(sb)).online) throw new HttpError(400, 'Pay online with the Pay button instead.');
      const b = await body<SubmitPaymentBody>(request);
      const code = typeof b.promoCode === 'string' ? b.promoCode.trim().toUpperCase() : '';
      if (code && !PROMO_CODE_RE.test(code)) throw new HttpError(400, 'That promo code isn’t valid.');
      let proof: string | null = null;
      if (b.studentProof !== undefined && b.studentProof !== null && b.studentProof !== '') {
        if (
          typeof b.studentProof !== 'string' ||
          !/^data:image\/(png|jpeg|webp);base64,/.test(b.studentProof) ||
          b.studentProof.length > STUDENT_PROOF_MAX_CHARS
        ) {
          throw new HttpError(400, 'Upload your school ID as a PNG, JPG, or WebP image under 500 KB.');
        }
        proof = b.studentProof;
      }
      // The database prices the plan (with the code) and checks everything; the browser never sends an amount.
      const { data, error } = await sb.rpc('submit_payment', {
        p_plan: String(b.planId ?? ''),
        p_method: Number.isInteger(Number(b.methodId)) ? Number(b.methodId) : null,
        p_reference: typeof b.referenceNo === 'string' ? b.referenceNo : '',
        p_payer: typeof b.payerName === 'string' ? b.payerName : '',
        p_note: typeof b.note === 'string' ? b.note : null,
        p_code: code || null,
        p_student_proof: proof,
      });
      if (error) throw new HttpError(400, error.code === 'P0001' ? error.message : 'Could not submit your payment.');
      return json({ ok: true, ...(data as object) });
    }

    case 'POST /api/checkout': {
      await requireUser(sb);
      if (!checkoutInfo(env, await loadSettings(sb)).online) throw new HttpError(400, 'Online checkout is turned off right now. Pay by transfer instead.');
      const b = await body<CheckoutBody>(request);
      const code = typeof b.promoCode === 'string' ? b.promoCode.trim().toUpperCase() : '';
      if (code && !PROMO_CODE_RE.test(code)) throw new HttpError(400, 'That promo code isn’t valid.');
      const proof = cleanStudentProof(b.studentProof);
      const { data, error } = await sb.rpc('start_checkout', { p_plan: String(b.planId ?? ''), p_code: code || null, p_student_proof: proof });
      if (error) throw new HttpError(400, error.code === 'P0001' ? error.message : 'Could not start checkout.');
      const c = data as { id: number; free: boolean; amountPhp: number; planName: string; reference?: string; email?: string; name?: string; proUntil?: string };
      if (c.free) return json({ free: true, paymentId: c.id, proUntil: c.proUntil ?? '' } satisfies CheckoutResponse);
      const svc = serviceClient(env);
      try {
        const pr = await createPaymentRequest(env, {
          amountPhp: c.amountPhp,
          email: c.email,
          name: c.name,
          purpose: `CEEPA ${c.planName}`,
          reference: c.reference ?? `CEEPA-P${c.id}`,
          redirectUrl: `${url.origin}/plans?checkout=${c.id}`,
        });
        await svc.rpc('attach_checkout', { p_id: c.id, p_ref: pr.id, p_url: pr.url });
        return json({ free: false, paymentId: c.id, url: pr.url } satisfies CheckoutResponse);
      } catch (e) {
        await svc.from('payments').update({ status: 'expired', admin_note: 'HitPay checkout could not be opened.' }).eq('id', c.id);
        throw e instanceof HitpayError ? new HttpError(502, 'We couldn’t open the checkout. Try again in a minute.') : e;
      }
    }

    case 'POST /api/checkout/verify': {
      const user = await requireUser(sb);
      const { paymentId } = await body<{ paymentId: number }>(request);
      const { data: pay } = await sb.from('payments').select('id, status, provider, provider_ref').eq('id', Number(paymentId)).eq('user_id', user.id).maybeSingle();
      if (!pay) throw new HttpError(404, 'Payment not found.');
      let status = pay.status as string;
      if (pay.provider === 'hitpay' && pay.provider_ref && (status === 'pending' || status === 'expired') && hitpayConfigured(env)) {
        const r = await confirmCheckout(env, pay.provider_ref);
        if (r === 'approved') status = 'approved';
      }
      const { data: prof } = await sb.from('profiles').select('pro_until').eq('id', user.id).maybeSingle();
      return json({ status, proUntil: prof?.pro_until ?? null });
    }

    case 'POST /api/subscription': {
      const user = await requireUser(sb);
      const settings = await loadSettings(sb);
      if (!checkoutInfo(env, settings).autoRenew) throw new HttpError(400, 'Auto-renew isn’t available right now.');
      const { planId } = await body<{ planId: string }>(request);
      const { data, error } = await sb.rpc('start_subscription', { p_plan: String(planId ?? '') });
      if (error) throw new HttpError(400, error.code === 'P0001' ? error.message : 'Could not start auto-renew.');
      const c = data as { id: number; amountPhp: number; planName: string; reference: string; email: string; name: string };
      const svc = serviceClient(env);
      try {
        const rb = await createRecurringBilling(env, {
          amountPhp: c.amountPhp,
          email: c.email,
          name: c.name,
          planName: c.planName,
          reference: c.reference,
          redirectUrl: `${url.origin}/plans?subscription=${c.id}`,
          methods: settings.autoRenewMethods,
        });
        if (!rb?.id || !rb.url) throw new HitpayError(502, 'HitPay returned no sign-up page.');
        await svc.rpc('attach_subscription', { p_id: c.id, p_ref: rb.id, p_url: rb.url });
        return json({ subscriptionId: c.id, url: rb.url });
      } catch (e) {
        await svc.from('subscriptions').update({ status: 'expired', next_check_at: null }).eq('id', c.id);
        console.error('start subscription', user.id, e);
        // Show HitPay's reason (e.g. a payment method not enabled for recurring) so it can be fixed in HitPay.
        throw e instanceof HitpayError ? new HttpError(502, `HitPay couldn’t start auto-renew: ${e.message}`) : e;
      }
    }

    case 'POST /api/subscription/sync': {
      const user = await requireUser(sb);
      const { data: sub } = await sb.from('subscriptions').select('provider_ref, status').eq('user_id', user.id).in('status', ['pending', 'active', 'past_due']).maybeSingle();
      if (sub?.provider_ref && hitpayConfigured(env)) await reconcileSubscription(env, sub.provider_ref);
      return subscriptionState(sb, user.id);
    }

    case 'POST /api/subscription/cancel': {
      const user = await requireUser(sb);
      const { data: sub } = await sb.from('subscriptions').select('id, provider_ref').eq('user_id', user.id).in('status', ['pending', 'active', 'past_due']).maybeSingle();
      if (!sub) throw new HttpError(400, 'You don’t have auto-renew on.');
      if (sub.provider_ref) {
        try {
          await cancelRecurringBilling(env, sub.provider_ref);
        } catch (e) {
          // Already gone on HitPay's side is fine; anything else must not look cancelled when it isn't.
          if (!(e instanceof HitpayError && e.status === 404)) throw new HttpError(502, 'We couldn’t reach HitPay to cancel. Try again in a minute.');
        }
      }
      await serviceClient(env).from('subscriptions').update({ status: 'cancelled', cancelled_at: new Date().toISOString(), next_check_at: null }).eq('id', sub.id);
      return subscriptionState(sb, user.id);
    }

    case 'POST /api/partners': {
      // Schools and councils may not have an account: visitors send through the secret key (rate-limited above).
      const { data: who } = await sb.auth.getUser();
      const row = cleanInquiry(await body<PartnerInquiryBody>(request));
      const { error } = who.user
        ? await sb.from('partner_inquiries').insert({ ...row, user_id: who.user.id })
        : await serviceClient(env).from('partner_inquiries').insert({ ...row, user_id: null });
      if (error) throw new HttpError(400, 'Could not send your inquiry.');
      return json({ ok: true });
    }

    case 'POST /api/reports': {
      const user = await requireUser(sb);
      const b = await body<{ questionId: string; reason: string; note?: string }>(request);
      if (typeof b.questionId !== 'string' || !QUESTION_ID_RE.test(b.questionId)) throw new HttpError(400, 'Invalid question.');
      if (!REPORT_REASONS.includes(b.reason)) throw new HttpError(400, 'Pick a reason.');
      const note = typeof b.note === 'string' ? b.note.trim().slice(0, 500) : '';
      const { error } = await sb.from('question_reports').insert({ user_id: user.id, question_id: b.questionId, reason: b.reason, note: note || null });
      if (error) throw new HttpError(400, 'Could not send the report.');
      return json({ ok: true });
    }

    case 'POST /api/feedback': {
      const user = await requireUser(sb);
      const b = await body<{ rating?: number; message: string; allowTestimonial?: boolean; displayName?: string; displayRole?: string }>(request);
      const message = typeof b.message === 'string' ? b.message.trim() : '';
      if (!message || message.length > 1000) throw new HttpError(400, 'Write a message (up to 1,000 characters).');
      const rating = Number.isInteger(b.rating) && (b.rating as number) >= 1 && (b.rating as number) <= 5 ? b.rating : null;
      const allow = b.allowTestimonial === true;
      const { error } = await sb.from('feedback').insert({
        user_id: user.id,
        rating,
        message,
        allow_testimonial: allow,
        display_name: allow && typeof b.displayName === 'string' ? b.displayName.trim().slice(0, 40) || null : null,
        display_role: allow && typeof b.displayRole === 'string' ? b.displayRole.trim().slice(0, 60) || null : null,
      });
      if (error) throw new HttpError(400, 'Could not send your feedback.');
      return json({ ok: true });
    }

    case 'GET /api/mp/rooms': {
      await requireUser(sb);
      const kind = url.searchParams.get('kind');
      const dir = env.ROOM_DIRECTORY.get(env.ROOM_DIRECTORY.idFromName('global'));
      return json({ rooms: await dir.list(ROOM_KINDS.includes(kind as RoomKind) ? (kind as RoomKind) : undefined) });
    }

    case 'POST /api/mp/rooms': {
      const player = await mpPlayer(sb);
      const b = await body<Partial<CreateRoomBody>>(request);
      if (!ROOM_KINDS.includes(b.kind as RoomKind)) throw new HttpError(400, 'Pick a game.');
      const kind = b.kind as RoomKind;
      const visibility = b.visibility === 'public' ? 'public' : 'private';
      const settings = cleanSettings(kind, b.settings);
      for (let i = 0; i < 5; i++) {
        const code = newRoomCode();
        const ok = await env.ROOMS.get(env.ROOMS.idFromName(code)).init({ code, kind, visibility, hostId: player.id, hostName: player.name, settings });
        if (ok) return json({ code });
      }
      throw new HttpError(503, 'Could not create a room. Try again.');
    }

    case 'GET /api/leaderboard': {
      const user = await requireUser(sb);
      const boardParam = url.searchParams.get('board') ?? 'overall';
      const validBoards = ['overall', 'lightning', 'match', 'run', 'crossword', 'snl', 'boss', 'daily', 'pet'];
      const board = validBoards.includes(boardParam) ? boardParam : 'overall';
      const trackParam = url.searchParams.get('track') ?? 'all';
      const track = (TRACKS as readonly string[]).includes(trackParam) ? trackParam : null;
      if (!env.SUPABASE_SECRET_KEY) return json({ board, track: track ?? 'all', entries: [], me: null });
      const { data, error } = await serviceClient(env).rpc('get_leaderboard', {
        p_board: board,
        p_track: track,
        p_user_id: user.id,
        p_limit: 25,
      });
      if (error) throw new HttpError(400, 'Could not load leaderboard.');
      const res = (data ?? {}) as { entries?: unknown[]; me?: unknown };
      return json({ board, track: track ?? 'all', entries: res.entries ?? [], me: res.me ?? null });
    }

    case 'GET /api/testimonials': {
      if (!env.SUPABASE_SECRET_KEY) return json({ items: [] }, 200, 'public, max-age=300');
      const { data } = await serviceClient(env)
        .from('feedback')
        .select('message, rating, display_name, display_role')
        .eq('status', 'approved')
        .eq('allow_testimonial', true)
        .order('created_at', { ascending: false })
        .limit(6);
      const items = (data ?? []).map((f) => ({ quote: f.message, rating: f.rating, name: f.display_name || 'CEEPA reviewee', role: f.display_role || 'CPALE reviewee' }));
      return json({ items }, 200, 'public, max-age=300');
    }

    case 'GET /api/account/export': {
      const user = await requireUser(sb);
      return download(`ceepa-my-data-${today()}.json`, await exportUser(serviceClient(env), user.id));
    }

    case 'POST /api/account/delete': {
      const user = await requireUser(sb);
      const { confirm } = await body<{ confirm: string }>(request);
      if (confirm !== 'DELETE') throw new HttpError(400, 'Type DELETE to confirm.');
      const svc = serviceClient(env);
      await stopAutoRenew(env, svc, user.id);
      const { error } = await svc.auth.admin.deleteUser(user.id);
      if (error) throw new HttpError(400, 'Could not delete the account. Please contact dpo@odysseyph.com.');
      await svc.from('audit_log').insert({ actor_id: null, actor_email: user.email, action: 'account.self_delete', target: user.id });
      await sb.auth.signOut().catch(() => undefined);
      return json({ ok: true });
    }

    default:
      throw new HttpError(404, 'Not found');
  }
}

/** Everything the app needs on load, in one round trip. */
async function me(sb: SupabaseClient): Promise<Response> {
  const { data } = await sb.auth.getUser();
  const user = data.user;
  if (!user) return json({ user: null } satisfies MeResponse);

  const [profileRes, stateRes, annRes, offerRes] = await Promise.all([
    // select('*') keeps working if the admin migration hasn't been run yet (no role/suspended columns).
    sb.from('profiles').select('*').eq('id', user.id).maybeSingle(),
    sb.from('user_state').select('key, data').eq('user_id', user.id),
    sb.from('announcements').select('id, message, link_url, link_label, tone').order('starts_at', { ascending: false }).limit(1).maybeSingle(),
    sb.rpc('live_offer', { p_place: 'app' }),
  ]);
  if (profileRes.error || stateRes.error) throw new Error('Could not load account data');

  const r = profileRes.data;
  if (r?.suspended) {
    await sb.auth.signOut().catch(() => undefined);
    return json({ user: null, suspended: true } satisfies MeResponse);
  }
  await sb.rpc('touch_last_active');

  const meta = user.user_metadata ?? {};
  const name = (r?.first_name || meta.first_name || meta.full_name || meta.name || user.email?.split('@')[0] || '') as string;
  const a = annRes.data;
  return json({
    user: { id: user.id, email: user.email ?? '', name: name.split(' ')[0], role: ((r?.role as Role) ?? 'user'), proUntil: r?.pro_until ?? null },
    profile: r
      ? {
          firstName: r.first_name,
          track: r.track ?? 'cpa',
          status: r.status,
          yearLevel: r.year_level,
          targetExam: r.target_exam,
          focusSubjects: r.focus_subjects ?? [],
          dailyQuestions: r.daily_questions,
        }
      : null,
    state: stateRes.data,
    announcement: a ? { id: a.id, message: a.message, linkUrl: a.link_url, linkLabel: a.link_label, tone: a.tone } : null,
    // People who already have Pro aren't shown offers.
    offer: r?.pro_until && Date.parse(r.pro_until) > Date.now() ? null : ((offerRes.data as Offer | null) ?? null),
  } satisfies MeResponse);
}

// ---------------------------------------------------------------------------
// Admin routes (/api/admin/*). Viewers can read; admins can also change things.
// ---------------------------------------------------------------------------

type Staff = { user: User; role: 'viewer' | 'admin'; svc: SupabaseClient };

async function requireStaff(sb: SupabaseClient, env: Env, need: 'viewer' | 'admin'): Promise<Staff> {
  const user = await requireUser(sb);
  const svc = serviceClient(env);
  const { data } = await svc.from('profiles').select('role, suspended').eq('id', user.id).maybeSingle();
  const role = data?.role;
  if (data?.suspended || (role !== 'admin' && role !== 'viewer')) throw new HttpError(403, 'Admins only.');
  if (need === 'admin' && role !== 'admin') throw new HttpError(403, 'Your role can view but not change this.');
  return { user, role, svc };
}

async function audit(s: Staff, action: string, target: string | null, details: Record<string, unknown> = {}) {
  await s.svc.from('audit_log').insert({ actor_id: s.user.id, actor_email: s.user.email, action, target, details });
}

async function adminRoute(request: Request, url: URL, env: Env, sb: SupabaseClient): Promise<Response> {
  const method = request.method;
  const [section, id, action] = url.pathname.replace(/^\/api\/admin\//, '').split('/'); // e.g. users/<id>/suspend
  const q = url.searchParams;
  const s = await requireStaff(sb, env, method === 'GET' ? 'viewer' : 'admin');

  if (section === 'overview' && method === 'GET') {
    const { data, error } = await s.svc.rpc('admin_overview');
    if (error) throw new Error(error.message);
    return json(data);
  }

  if (section === 'users') {
    if (!id && method === 'GET') {
      const page = Math.max(0, Number(q.get('page') ?? 0) || 0);
      const { data, error } = await s.svc.rpc('admin_list_users', {
        p_search: q.get('q')?.trim() || null,
        p_status: q.get('status') || null,
        p_role: q.get('role') || null,
        p_sort: q.get('sort') || 'joined',
        p_limit: 25,
        p_offset: page * 25,
      });
      if (error) throw new Error(error.message);
      return json(data);
    }
    if (!id || !UUID_RE.test(id)) throw new HttpError(400, 'Invalid user.');

    if (!action && method === 'GET') {
      const { data, error } = await s.svc.rpc('admin_user_detail', { p_id: id });
      if (error) throw new Error(error.message);
      if (!data?.user) throw new HttpError(404, 'User not found.');
      return json(data);
    }
    if (action === 'export' && method === 'GET') {
      if (s.role !== 'admin') throw new HttpError(403, 'Only admins can export personal data.');
      await audit(s, 'user.export', id);
      return download(`ceepa-user-${id}.json`, await exportUser(s.svc, id));
    }
    if (action === 'reset' && method === 'POST') {
      const { data } = await s.svc.auth.admin.getUserById(id);
      const email = data.user?.email;
      if (!email) throw new HttpError(400, 'This user has no email address.');
      await sendAccountEmail(env, url.origin, 'reset', email);
      await audit(s, 'user.password_reset', id, { email });
      return json({ ok: true });
    }
    if (action === 'suspend' && method === 'POST') {
      if (id === s.user.id) throw new HttpError(400, "You can't suspend yourself.");
      const { suspended } = await body<{ suspended: boolean }>(request);
      const { error } = await s.svc.auth.admin.updateUserById(id, { ban_duration: suspended ? '876000h' : 'none' });
      if (error) throw new HttpError(400, error.message);
      await s.svc.from('profiles').update({ suspended: Boolean(suspended) }).eq('id', id);
      await audit(s, suspended ? 'user.suspend' : 'user.unsuspend', id);
      return json({ ok: true });
    }
    if (action === 'role' && method === 'POST') {
      const { role } = await body<{ role: string }>(request);
      if (!['user', 'viewer', 'admin'].includes(role)) throw new HttpError(400, 'Invalid role.');
      if (role !== 'admin') {
        const { count } = await s.svc.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'admin').neq('id', id);
        if (!count) throw new HttpError(400, 'Keep at least one admin.');
      }
      const { error } = await s.svc.from('profiles').update({ role }).eq('id', id);
      if (error) throw new HttpError(400, error.message);
      await audit(s, 'user.role', id, { role });
      return json({ ok: true });
    }
    if (action === 'pro' && method === 'POST') {
      const b = await body<AdminProBody>(request);
      const { data: profile, error: fetchErr } = await s.svc.from('profiles').select('id, pro_until').eq('id', id).maybeSingle();
      if (fetchErr) throw new HttpError(400, fetchErr.message);
      if (!profile) throw new HttpError(404, 'User not found.');
      const note = typeof b.note === 'string' ? b.note.trim().slice(0, 300) || null : null;

      if (b.revoke === true) {
        const { error } = await s.svc.from('profiles').update({ pro_until: null }).eq('id', id);
        if (error) throw new HttpError(400, error.message);
        await audit(s, 'user.pro_revoke', id, {
          previousProUntil: profile.pro_until,
          ...(note ? { note } : {}),
        });
        return json({ ok: true, proUntil: null });
      }

      const days = typeof b.days === 'number' ? b.days : Number(b.days);
      if (!Number.isInteger(days) || days < 1 || days > PRO_MAX_DAYS) {
        throw new HttpError(400, `Enter between 1 and ${PRO_MAX_DAYS} days.`);
      }
      const proUntil = extendProUntil(profile.pro_until, days);
      const { error } = await s.svc.from('profiles').update({ pro_until: proUntil }).eq('id', id);
      if (error) throw new HttpError(400, error.message);
      await audit(s, 'user.pro_grant', id, {
        days,
        proUntil,
        ...(note ? { note } : {}),
      });
      return json({ ok: true, daysGranted: days, proUntil });
    }
    if (!action && method === 'DELETE') {
      if (id === s.user.id) throw new HttpError(400, "You can't delete your own account here.");
      const { data } = await s.svc.auth.admin.getUserById(id);
      await stopAutoRenew(env, s.svc, id);
      const { error } = await s.svc.auth.admin.deleteUser(id);
      if (error) throw new HttpError(400, error.message);
      await audit(s, 'user.delete', id, { email: data.user?.email });
      return json({ ok: true });
    }
  }

  if (section === 'questions' && method === 'GET') {
    const { data, error } = await s.svc.rpc('admin_question_stats');
    if (error) throw new Error(error.message);
    return json(data);
  }

  if (section === 'reports') {
    if (!id && method === 'GET') {
      const status = q.get('status') || 'open';
      const { data, error } = await s.svc
        .from('question_reports')
        .select('id, question_id, reason, note, status, created_at, resolved_at')
        .eq('status', status)
        .order('created_at', { ascending: false })
        .limit(200);
      if (error) throw new Error(error.message);
      return json({ items: data });
    }
    if (id && method === 'POST') {
      const { status } = await body<{ status: string }>(request);
      if (!['open', 'resolved', 'dismissed'].includes(status)) throw new HttpError(400, 'Invalid status.');
      const done = status !== 'open';
      const { error } = await s.svc
        .from('question_reports')
        .update({ status, resolved_at: done ? new Date().toISOString() : null, resolved_by: done ? s.user.id : null })
        .eq('id', Number(id));
      if (error) throw new HttpError(400, error.message);
      await audit(s, 'report.' + status, id);
      return json({ ok: true });
    }
  }

  if (section === 'feedback') {
    if (!id && method === 'GET') {
      const status = q.get('status') || 'new';
      const { data, error } = await s.svc
        .from('feedback')
        .select('id, rating, message, allow_testimonial, display_name, display_role, status, created_at')
        .eq('status', status)
        .order('created_at', { ascending: false })
        .limit(200);
      if (error) throw new Error(error.message);
      return json({ items: data });
    }
    if (id && method === 'POST') {
      const b = await body<{ status: string; displayName?: string; displayRole?: string }>(request);
      if (!['new', 'reviewed', 'approved', 'hidden'].includes(b.status)) throw new HttpError(400, 'Invalid status.');
      const { data: row } = await s.svc.from('feedback').select('allow_testimonial').eq('id', Number(id)).maybeSingle();
      if (b.status === 'approved' && !row?.allow_testimonial) {
        throw new HttpError(400, "This person didn't allow their feedback to be shown publicly.");
      }
      const patch: Record<string, unknown> = { status: b.status };
      if (typeof b.displayName === 'string') patch.display_name = b.displayName.trim().slice(0, 40) || null;
      if (typeof b.displayRole === 'string') patch.display_role = b.displayRole.trim().slice(0, 60) || null;
      const { error } = await s.svc.from('feedback').update(patch).eq('id', Number(id));
      if (error) throw new HttpError(400, error.message);
      await audit(s, 'feedback.' + b.status, id);
      return json({ ok: true });
    }
  }

  if (section === 'announcements') {
    if (!id && method === 'GET') {
      const { data, error } = await s.svc.from('announcements').select('*').order('created_at', { ascending: false }).limit(50);
      if (error) throw new Error(error.message);
      return json({ items: data });
    }
    if (!id && method === 'POST') {
      const a = cleanAnnouncement(await body<Record<string, unknown>>(request));
      const { data, error } = await s.svc.from('announcements').insert({ ...a, created_by: s.user.id }).select('id').single();
      if (error) throw new HttpError(400, error.message);
      await audit(s, 'announcement.create', String(data.id), { message: a.message });
      return json({ ok: true });
    }
    if (id && method === 'PATCH') {
      const b = await body<Record<string, unknown>>(request);
      const patch = 'active' in b && Object.keys(b).length === 1 ? { active: Boolean(b.active) } : cleanAnnouncement(b);
      const { error } = await s.svc.from('announcements').update(patch).eq('id', Number(id));
      if (error) throw new HttpError(400, error.message);
      await audit(s, 'announcement.update', id, patch);
      return json({ ok: true });
    }
    if (id && method === 'DELETE') {
      const { error } = await s.svc.from('announcements').delete().eq('id', Number(id));
      if (error) throw new HttpError(400, error.message);
      await audit(s, 'announcement.delete', id);
      return json({ ok: true });
    }
  }

  if (section === 'push') {
    if (!id && method === 'GET') {
      const { data, error } = await s.svc.rpc('push_audience');
      const info: AdminPushInfo = { configured: !error && Boolean(vapidPublicKey(env.VAPID_JWK)), people: data?.people ?? 0, offers: data?.offers ?? 0 };
      return json(info);
    }
    if (!id && method === 'POST') {
      const b = await body<{ title: string; body: string; url: string }>(request);
      const title = str(b.title, PUSH_TITLE_MAX);
      const text = str(b.body, PUSH_BODY_MAX);
      if (!title || !text) throw new HttpError(400, 'Add a title and a message.');
      if (!isAppPath(b.url)) throw new HttpError(400, 'The page must be in CEEPA and start with /, like /plans.');
      const { data, error } = await s.svc.rpc('queue_offer_push', { p_title: title, p_body: text, p_url: b.url });
      if (error) throw new HttpError(503, 'Notifications are not set up yet.');
      await audit(s, 'push.send', null, { title, body: text, url: b.url, people: data });
      return json({ people: data });
    }
  }

  if (section === 'audit' && method === 'GET') {
    const page = Math.max(0, Number(q.get('page') ?? 0) || 0);
    const { data, error } = await s.svc
      .from('audit_log')
      .select('id, actor_email, action, target, details, created_at')
      .order('created_at', { ascending: false })
      .range(page * 50, page * 50 + 49);
    if (error) throw new Error(error.message);
    return json({ items: data });
  }

  if (section === 'payments') {
    if (!id && method === 'GET') {
      const status = ['pending', 'approved', 'rejected', 'expired', 'refunded'].includes(q.get('status') ?? '') ? q.get('status')! : 'pending';
      let query = s.svc
        .from('payments')
        .select('*, plans(name), payment_methods(label), promo_codes(code)')
        .eq('status', status);
      // ?provider=manual|hitpay narrows the list (pending defaults to manual: those are the ones to review).
      const provider = q.get('provider') ?? (status === 'pending' ? 'manual' : null);
      if (provider === 'manual' || provider === 'hitpay') query = query.eq('provider', provider);
      const { data, error } = await query.order('created_at', { ascending: status === 'pending' }).limit(200);
      if (error) throw new Error(error.message);
      const ids = [...new Set((data ?? []).map((r) => r.user_id as string).filter(Boolean))];
      const { data: profiles } = ids.length
        ? await s.svc.from('profiles').select('id, first_name, pro_until').in('id', ids)
        : { data: [] as { id: string; first_name: string; pro_until: string | null }[] };
      const emails = new Map<string, string | null>();
      await Promise.all(ids.map(async (uid) => emails.set(uid, (await s.svc.auth.admin.getUserById(uid)).data.user?.email ?? null)));
      const byId = new Map((profiles ?? []).map((p) => [p.id, p]));
      const items: AdminPayment[] = (data ?? []).map((r) => ({
        ...toPayment(r),
        userId: r.user_id,
        userEmail: emails.get(r.user_id) ?? null,
        userName: byId.get(r.user_id)?.first_name || null,
        proUntil: byId.get(r.user_id)?.pro_until ?? null,
        studentProof: r.student_proof ?? null,
        feePhp: r.fee_php === null || r.fee_php === undefined ? null : Number(r.fee_php),
        providerPaymentId: r.provider_payment_id ?? null,
      }));
      return json({ items });
    }
    if (id && action === 'refund' && method === 'POST') {
      const b = await body<AdminRefundBody>(request);
      const { data: pay } = await s.svc.from('payments').select('id, status, provider, provider_payment_id, amount_php, refunded_php, user_id').eq('id', Number(id)).maybeSingle();
      if (!pay) throw new HttpError(404, 'Payment not found.');
      if (pay.status !== 'approved') throw new HttpError(400, 'Only approved payments can be refunded.');
      const left = pay.amount_php - (pay.refunded_php ?? 0);
      const amount = b.amountPhp === undefined || b.amountPhp === null ? left : Number(b.amountPhp);
      if (!Number.isInteger(amount) || amount < 1 || amount > left) throw new HttpError(400, `Refund between ₱1 and ₱${left}.`);
      // HitPay payments are refunded through HitPay first; manual ones are sent back by hand, then recorded here.
      if (pay.provider === 'hitpay' && pay.provider_payment_id) {
        try {
          await hitpayRefund(env, pay.provider_payment_id, amount, `ceepa-refund-${pay.id}-${pay.refunded_php ?? 0}-${amount}`);
        } catch (e) {
          throw new HttpError(502, e instanceof HitpayError ? `HitPay refused the refund: ${e.message}` : 'Could not reach HitPay.');
        }
      }
      const { data, error } = await s.svc.rpc('admin_refund_payment', {
        p_id: pay.id,
        p_amount: amount,
        p_revoke: b.revokePro === true,
        p_admin: s.user.id,
        p_note: typeof b.note === 'string' ? b.note.trim().slice(0, 300) || null : null,
      });
      if (error) throw new HttpError(400, error.message);
      await audit(s, 'payment.refund', id, { amount, revokePro: b.revokePro === true, provider: pay.provider });
      if (pay.user_id) {
        await s.svc.rpc('queue_account_push', { p_user: pay.user_id, p_title: 'Refund sent', p_body: `We refunded ₱${amount} to your original payment method.`, p_url: '/plans' });
      }
      return json(data);
    }
    if (id && method === 'POST') {
      const b = await body<{ approve: boolean; note?: string }>(request);
      const { data, error } = await s.svc.rpc('admin_review_payment', {
        p_id: Number(id),
        p_approve: b.approve === true,
        p_admin: s.user.id,
        p_note: typeof b.note === 'string' ? b.note.trim().slice(0, 300) || null : null,
      });
      if (error) throw new HttpError(400, error.code === '23505' ? 'That reference number was already approved on another payment.' : error.message);
      await audit(s, b.approve === true ? 'payment.approve' : 'payment.reject', id, data ?? {});
      const { data: paid } = await s.svc.from('payments').select('user_id').eq('id', Number(id)).maybeSingle();
      if (paid?.user_id) {
        const note = b.approve === true
          ? { p_title: 'Payment approved', p_body: `${data?.daysGranted ?? 'Your'} days of Pro added. Happy reviewing!` }
          : { p_title: 'We couldn’t approve your payment', p_body: 'Tap to see why on the Plans page.' };
        // The review already went through, so a failed notification is only logged.
        const { error: pushError } = await s.svc.rpc('queue_account_push', { p_user: paid.user_id, ...note, p_url: '/plans' });
        if (pushError) console.error('queue_account_push', pushError.message);
      }
      return json(data);
    }
  }

  if (section === 'billing' && !id && method === 'GET') {
    const [plans, methods, settings] = await Promise.all([
      s.svc.from('plans').select('*').order('sort'),
      s.svc.from('payment_methods').select('*').order('sort'),
      loadSettings(s.svc),
    ]);
    if (plans.error) throw new Error(plans.error.message);
    return json({
      plans: (plans.data ?? []).map(toPlan),
      methods: (methods.data ?? []).map(toMethod),
      settings,
      hitpay: { configured: hitpayConfigured(env), webhookSalt: Boolean(env.HITPAY_WEBHOOK_SALT), sandbox: hitpaySandbox(env), webhookUrl: `${url.origin}/api/hitpay/webhook` },
    });
  }

  if (section === 'billing' && id === 'settings' && method === 'PUT') {
    const b = await body<Record<string, unknown>>(request);
    const row: Row = { updated_by: s.user.id };
    if ('paymentMode' in b) {
      if (b.paymentMode !== 'manual' && b.paymentMode !== 'automated') throw new HttpError(400, 'Pick manual or automated.');
      if (b.paymentMode === 'automated' && !hitpayConfigured(env)) throw new HttpError(400, 'Set HITPAY_API_KEY on the Worker before turning on automated payments.');
      row.payment_mode = b.paymentMode;
    }
    if ('autoRenewEnabled' in b) row.auto_renew_enabled = b.autoRenewEnabled === true;
    if ('autoRenewMethods' in b) {
      if (!Array.isArray(b.autoRenewMethods)) throw new HttpError(400, 'Methods must be a list.');
      row.auto_renew_methods = [...new Set(b.autoRenewMethods.filter((m) => (AUTO_RENEW_METHODS as readonly unknown[]).includes(m)))];
    }
    const { error } = await s.svc.from('billing_settings').update(row).eq('id', true);
    if (error) throw new HttpError(400, error.message);
    await audit(s, 'billing.settings', null, row);
    return json(await loadSettings(s.svc));
  }

  if (section === 'revenue' && method === 'GET') {
    const day = /^\d{4}-\d{2}-\d{2}$/;
    const today = new Date(Date.now() + 8 * 3_600_000).toISOString().slice(0, 10); // Manila
    const to = day.test(q.get('to') ?? '') ? q.get('to')! : today;
    const fromDefault = new Date(Date.parse(`${to}T00:00:00Z`) - 29 * 86_400_000).toISOString().slice(0, 10);
    const from = day.test(q.get('from') ?? '') ? q.get('from')! : fromDefault;
    if (from > to) throw new HttpError(400, 'The start date is after the end date.');
    if (Date.parse(to) - Date.parse(from) > 3 * 366 * 86_400_000) throw new HttpError(400, 'Pick at most 3 years.');
    const bucket = ['day', 'week', 'month'].includes(q.get('bucket') ?? '') ? q.get('bucket')! : 'day';
    const toExclusive = new Date(Date.parse(`${to}T00:00:00+08:00`) + 86_400_000).toISOString();
    const { data, error } = await s.svc.rpc('admin_revenue', { p_from: `${from}T00:00:00+08:00`, p_to: toExclusive, p_bucket: bucket });
    if (error) throw new HttpError(503, 'Run the HitPay migration (20261210000000_hitpay.sql) first.');
    return json({ ...(data as object), from, to, bucket });
  }

  if (section === 'subscriptions' && method === 'GET') {
    const status = q.get('status') ?? 'active';
    let query = s.svc.from('subscriptions').select('*, plans(name)').order('created_at', { ascending: false }).limit(200);
    if (status !== 'all') query = query.eq('status', status);
    const { data, error } = await query;
    if (error) throw new HttpError(503, 'Run the HitPay migration (20261210000000_hitpay.sql) first.');
    const ids = [...new Set((data ?? []).map((r) => r.user_id as string).filter(Boolean))];
    const { data: profiles } = ids.length ? await s.svc.from('profiles').select('id, first_name').in('id', ids) : { data: [] as Row[] };
    const names = new Map((profiles ?? []).map((p) => [p.id, p.first_name || null]));
    const items: AdminSubscription[] = (data ?? []).map((r) => ({
      ...toSubscription(r),
      userId: r.user_id ?? null,
      userEmail: r.customer_email ?? null,
      userName: names.get(r.user_id) ?? null,
    }));
    return json({ items });
  }

  if (section === 'plans' && id && method === 'PATCH') {
    const patch = cleanPlanPatch(await body<Record<string, unknown>>(request));
    const { error } = await s.svc.from('plans').update(patch).eq('id', id);
    if (error) throw new HttpError(400, error.message);
    await audit(s, 'plan.update', id, patch);
    return json({ ok: true });
  }

  if (section === 'methods') {
    if (!id && method === 'POST') {
      const row = cleanMethod(await body<Record<string, unknown>>(request), false);
      const { data, error } = await s.svc.from('payment_methods').insert(row).select('id').single();
      if (error) throw new HttpError(400, error.message);
      await audit(s, 'payment_method.create', String(data.id), { label: row.label });
      return json({ ok: true, id: data.id });
    }
    if (id && method === 'PATCH') {
      const row = cleanMethod(await body<Record<string, unknown>>(request), true);
      const { error } = await s.svc.from('payment_methods').update(row).eq('id', Number(id));
      if (error) throw new HttpError(400, error.message);
      await audit(s, 'payment_method.update', id, { ...row, qr_image: row.qr_image === undefined ? undefined : row.qr_image ? '(image)' : null });
      return json({ ok: true });
    }
    if (id && method === 'DELETE') {
      // Keep history readable: methods used by payments are hidden instead of deleted.
      const { count } = await s.svc.from('payments').select('id', { count: 'exact', head: true }).eq('method_id', Number(id));
      const { error } = count
        ? await s.svc.from('payment_methods').update({ active: false }).eq('id', Number(id))
        : await s.svc.from('payment_methods').delete().eq('id', Number(id));
      if (error) throw new HttpError(400, error.message);
      await audit(s, count ? 'payment_method.hide' : 'payment_method.delete', id);
      return json({ ok: true, hidden: Boolean(count) });
    }
  }

  if (section === 'promos') {
    if (!id && method === 'GET') {
      const [codes, used] = await Promise.all([
        s.svc.from('promo_codes').select('*').order('created_at', { ascending: false }).limit(500),
        s.svc.from('payments').select('promo_code_id, status, discount_php').not('promo_code_id', 'is', null).in('status', ['pending', 'approved']),
      ]);
      if (codes.error) throw new Error(codes.error.message);
      const stats = new Map<number, { uses: number; approved: number; given: number }>();
      for (const p of used.data ?? []) {
        const st = stats.get(p.promo_code_id) ?? { uses: 0, approved: 0, given: 0 };
        st.uses += 1;
        if (p.status === 'approved') {
          st.approved += 1;
          st.given += p.discount_php ?? 0;
        }
        stats.set(p.promo_code_id, st);
      }
      const items: PromoCode[] = (codes.data ?? []).map((r) => ({
        id: r.id,
        code: r.code,
        kind: r.kind,
        value: r.value,
        planIds: r.plan_ids,
        maxUses: r.max_uses,
        perUserLimit: r.per_user_limit,
        startsAt: r.starts_at,
        endsAt: r.ends_at,
        active: r.active,
        note: r.note,
        banner: r.banner ?? null,
        bannerText: r.banner_text ?? null,
        createdAt: r.created_at,
        uses: stats.get(r.id)?.uses ?? 0,
        approvedUses: stats.get(r.id)?.approved ?? 0,
        discountGivenPhp: stats.get(r.id)?.given ?? 0,
      }));
      return json({ items });
    }
    if (!id && method === 'POST') {
      const row = cleanPromo(await body<Row>(request), false);
      const { data, error } = await s.svc.from('promo_codes').insert({ ...row, created_by: s.user.id }).select('id').single();
      if (error) throw new HttpError(400, error.code === '23505' ? 'A promo code with that name already exists.' : error.message);
      await audit(s, 'promo.create', String(data.id), row);
      return json({ ok: true, id: data.id });
    }
    if (id && method === 'PATCH') {
      const row = cleanPromo(await body<Row>(request), true);
      const { error } = await s.svc.from('promo_codes').update(row).eq('id', Number(id));
      if (error) throw new HttpError(400, error.message);
      await audit(s, 'promo.update', id, row);
      return json({ ok: true });
    }
    if (id && method === 'DELETE') {
      // Used codes are switched off instead, so payment history keeps showing them.
      const { count } = await s.svc.from('payments').select('id', { count: 'exact', head: true }).eq('promo_code_id', Number(id));
      const { error } = count
        ? await s.svc.from('promo_codes').update({ active: false }).eq('id', Number(id))
        : await s.svc.from('promo_codes').delete().eq('id', Number(id));
      if (error) throw new HttpError(400, error.message);
      await audit(s, count ? 'promo.deactivate' : 'promo.delete', id);
      return json({ ok: true, hidden: Boolean(count) });
    }
  }

  if (section === 'partners') {
    if (!id && method === 'GET') {
      const status = q.get('status');
      let query = s.svc.from('partner_inquiries').select('*').order('created_at', { ascending: false }).limit(200);
      if (status && ['new', 'contacted', 'won', 'lost'].includes(status)) query = query.eq('status', status);
      const { data, error } = await query;
      if (error) throw new Error(error.message);
      const items: PartnerInquiry[] = (data ?? []).map((r) => ({
        id: r.id,
        orgName: r.org_name,
        orgType: r.org_type,
        contactName: r.contact_name,
        contactRole: r.contact_role,
        email: r.email,
        phone: r.phone,
        seats: r.seats,
        message: r.message,
        status: r.status,
        createdAt: r.created_at,
      }));
      return json({ items });
    }
    if (id && method === 'POST') {
      const { status } = await body<{ status: string }>(request);
      if (!['new', 'contacted', 'won', 'lost'].includes(status)) throw new HttpError(400, 'Invalid status.');
      const { error } = await s.svc.from('partner_inquiries').update({ status }).eq('id', Number(id));
      if (error) throw new HttpError(400, error.message);
      await audit(s, 'partner.' + status, id);
      return json({ ok: true });
    }
  }

  throw new HttpError(404, 'Not found');
}

// ---------------------------------------------------------------------------
// Billing helpers (database rows <-> API shapes, input cleaning)
// ---------------------------------------------------------------------------

type Row = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

function toPlan(r: Row): Plan {
  return {
    id: r.id,
    name: r.name,
    kind: r.kind,
    pricePhp: r.price_php,
    comparePhp: r.compare_php,
    durationDays: r.duration_days,
    periodLabel: r.period_label,
    tagline: r.tagline,
    features: r.features ?? [],
    highlight: r.highlight,
    active: r.active,
    sort: r.sort,
    autoRenew: r.auto_renew === true,
  };
}

function toMethod(r: Row): PaymentMethod {
  return {
    id: r.id,
    label: r.label,
    accountName: r.account_name,
    accountNumber: r.account_number,
    instructions: r.instructions,
    qrImage: r.qr_image,
    active: r.active,
    sort: r.sort,
  };
}

function toPayment(r: Row): Payment {
  return {
    id: r.id,
    planId: r.plan_id,
    planName: r.plans?.name ?? r.plan_id,
    methodLabel: r.payment_methods?.label ?? null,
    amountPhp: r.amount_php,
    originalAmountPhp: r.original_amount_php ?? null,
    discountPhp: r.discount_php ?? 0,
    promoCode: r.promo_codes?.code ?? null,
    referenceNo: r.reference_no,
    payerName: r.payer_name,
    note: r.note,
    status: r.status,
    daysGranted: r.days_granted,
    adminNote: r.admin_note,
    createdAt: r.created_at,
    reviewedAt: r.reviewed_at,
    provider: r.provider === 'hitpay' ? 'hitpay' : 'manual',
    paymentType: r.payment_type ?? null,
    checkoutUrl: r.status === 'pending' ? (r.checkout_url ?? null) : null,
    subscriptionId: r.subscription_id ?? null,
    refundedPhp: r.refunded_php ?? 0,
    refundedAt: r.refunded_at ?? null,
    paidAt: r.paid_at ?? null,
  };
}

function cleanStudentProof(v: unknown): string | null {
  if (v === undefined || v === null || v === '') return null;
  if (typeof v !== 'string' || !/^data:image\/(png|jpeg|webp);base64,/.test(v) || v.length > STUDENT_PROOF_MAX_CHARS) {
    throw new HttpError(400, 'Upload your school ID as a PNG, JPG, or WebP image under 500 KB.');
  }
  return v;
}

function toSettings(r: Row | null | undefined): BillingSettings {
  return {
    paymentMode: r?.payment_mode === 'automated' ? 'automated' : 'manual',
    autoRenewEnabled: r?.auto_renew_enabled === true,
    autoRenewMethods: ((r?.auto_renew_methods ?? []) as string[]).filter((m): m is BillingSettings['autoRenewMethods'][number] =>
      (AUTO_RENEW_METHODS as readonly string[]).includes(m),
    ),
    updatedAt: r?.updated_at ?? null,
  };
}

/** Billing settings (manual mode if the migration hasn't run). */
async function loadSettings(client: SupabaseClient): Promise<BillingSettings> {
  const { data } = await client.from('billing_settings').select('*').maybeSingle();
  return toSettings(data);
}

function checkoutInfo(env: Env, s: BillingSettings): CheckoutInfo {
  const online = s.paymentMode === 'automated' && hitpayConfigured(env) && Boolean(env.SUPABASE_SECRET_KEY);
  return { mode: s.paymentMode, online, autoRenew: online && s.autoRenewEnabled };
}

function toSubscription(r: Row): Subscription {
  let next: string | null = null;
  if (r.status === 'active' && r.last_charge_at) {
    const d = new Date(r.last_charge_at);
    d.setMonth(d.getMonth() + 1);
    next = d.toISOString();
  }
  return {
    id: r.id,
    planId: r.plan_id,
    planName: r.plans?.name ?? r.plan_id,
    status: r.status,
    amountPhp: r.amount_php,
    creditDays: r.credit_days,
    chargesCredited: r.charges_credited,
    createdAt: r.created_at,
    activatedAt: r.activated_at,
    lastChargeAt: r.last_charge_at,
    cancelledAt: r.cancelled_at,
    nextChargeAt: next,
    checkoutUrl: r.status === 'pending' ? r.checkout_url : null,
  };
}

/** The live subscription, else the latest one (null before the migration). */
async function latestSubscription(client: SupabaseClient, userId: string): Promise<Subscription | null> {
  const { data, error } = await client.from('subscriptions').select('*, plans(name)').eq('user_id', userId).order('created_at', { ascending: false }).limit(5);
  if (error || !data?.length) return null;
  const live = data.find((r) => ['pending', 'active', 'past_due'].includes(r.status));
  return toSubscription(live ?? data[0]);
}

async function subscriptionState(sb: SupabaseClient, userId: string): Promise<Response> {
  const [subscription, prof] = await Promise.all([latestSubscription(sb, userId), sb.from('profiles').select('pro_until').eq('id', userId).maybeSingle()]);
  return json({ subscription, proUntil: prof.data?.pro_until ?? null });
}

/** Reads a checkout back from HitPay and approves it if paid. Returns the resulting status. */
async function confirmCheckout(env: Env, providerRef: string): Promise<string> {
  const pr = await getPaymentRequest(env, providerRef);
  const paid = paidPayment(pr);
  if (!paid) return pr.status;
  const svc = serviceClient(env);
  const fee = Number(paid.fees);
  const { data, error } = await svc.rpc('confirm_hitpay_payment', {
    p_ref: pr.id,
    p_payment_id: paid.id,
    p_amount: Number(paid.amount ?? pr.amount),
    p_currency: paid.currency ?? pr.currency,
    p_payment_type: paid.payment_type ?? null,
    p_fee: paid.fees !== undefined && paid.fees !== null && Number.isFinite(fee) ? fee : null,
  });
  if (error) throw new Error(error.message);
  const r = data as { status: string; userId?: string; newlyApproved?: boolean; daysGranted?: number };
  if (r.newlyApproved && r.userId) {
    const { error: pushError } = await svc.rpc('queue_account_push', {
      p_user: r.userId,
      p_title: 'Payment received',
      p_body: `${r.daysGranted ?? 'Your'} days of Pro added. Happy reviewing!`,
      p_url: '/plans',
    });
    if (pushError) console.error('queue_account_push', pushError.message);
  }
  return r.status;
}

/** Reads a subscription back from HitPay and credits any new charges. */
async function reconcileSubscription(env: Env, providerRef: string): Promise<void> {
  let rb: { status: string; times_charged?: number | null; amount?: string | number | null; currency?: string | null };
  try {
    rb = await getRecurringBilling(env, providerRef);
  } catch (e) {
    if (e instanceof HitpayError && e.status === 404) rb = { status: 'expired', times_charged: null };
    else throw e;
  }
  const svc = serviceClient(env);
  const amount = Number(rb.amount);
  const { data, error } = await svc.rpc('sync_subscription', {
    p_ref: providerRef,
    p_status: rb.status,
    p_times_charged: Number.isInteger(Number(rb.times_charged)) && rb.times_charged !== null ? Number(rb.times_charged) : null,
    p_amount: Number.isFinite(amount) && amount > 0 ? amount : null,
    p_currency: rb.currency ?? 'PHP',
  });
  if (error) throw new Error(error.message);
  const r = data as { userId?: string; status: string; newCharges?: number };
  if (r.userId && (r.newCharges ?? 0) > 0) {
    await svc.rpc('queue_account_push', { p_user: r.userId, p_title: 'Pro renewed', p_body: 'Your monthly Pro renewed. Keep it up!', p_url: '/plans' });
  }
}

/**
 * POST /api/hitpay/webhook. The body only tells us what changed; every grant re-reads HitPay.
 * Answers 200 for events we can't act on, so HitPay doesn't retry them forever.
 */
async function hitpayWebhook(request: Request, env: Env): Promise<Response> {
  const raw = await request.text();
  if (raw.length > 200_000) return json({ ok: false }, 413);
  if (env.HITPAY_WEBHOOK_SALT && !(await verifySignature(env.HITPAY_WEBHOOK_SALT, raw, request.headers.get('Hitpay-Signature')))) {
    console.error('HitPay webhook: bad signature', request.headers.get('Hitpay-Event-Type'), request.headers.get('Hitpay-Event-Object'));
    return json({ ok: false }, 401);
  }
  if (!hitpayConfigured(env) || !env.SUPABASE_SECRET_KEY) return json({ ok: true });
  const hints = webhookHints(raw, request.headers.get('Content-Type'));
  const object = request.headers.get('Hitpay-Event-Object') ?? '';
  const svc = serviceClient(env);
  const none = Promise.resolve({ data: [] as Row[] });

  // One-time checkouts: by HitPay payment request id or our reference (CEEPA-P<id>).
  const payIds = hints.refs.map((r) => /^CEEPA-P(\d+)$/.exec(r)?.[1]).filter(Boolean).map(Number);
  const [{ data: byRef }, { data: byId }] = await Promise.all([
    hints.ids.length ? svc.from('payments').select('provider_ref').in('provider_ref', hints.ids) : none,
    payIds.length ? svc.from('payments').select('provider_ref').in('id', payIds).eq('provider', 'hitpay') : none,
  ]);
  const checkoutRefs = [...new Set([...(byRef ?? []), ...(byId ?? [])].map((r) => r.provider_ref as string).filter(Boolean))];
  for (const ref of checkoutRefs.slice(0, 3)) await confirmCheckout(env, ref);

  // Subscriptions: by recurring billing id, our reference (CEEPA-S<id>), or (charge events) the customer email.
  if (!checkoutRefs.length || hints.recurring || object.includes('recurring')) {
    const subIds = hints.refs.map((r) => /^CEEPA-S(\d+)/.exec(r)?.[1]).filter(Boolean).map(Number);
    const [{ data: s1 }, { data: s2 }, { data: s3 }] = await Promise.all([
      hints.ids.length ? svc.from('subscriptions').select('provider_ref').in('provider_ref', hints.ids) : none,
      subIds.length ? svc.from('subscriptions').select('provider_ref').in('id', subIds) : none,
      hints.emails.length && hints.recurring
        ? svc.from('subscriptions').select('provider_ref').in('customer_email', hints.emails).in('status', ['pending', 'active', 'past_due'])
        : none,
    ]);
    const subRefs = [...new Set([...(s1 ?? []), ...(s2 ?? []), ...(s3 ?? [])].map((r) => r.provider_ref as string).filter(Boolean))];
    for (const ref of subRefs.slice(0, 3)) await reconcileSubscription(env, ref);
  }
  return json({ ok: true });
}

/** Cancels a person's live auto-renew on HitPay (before their account is deleted). Throws if HitPay can't be reached. */
async function stopAutoRenew(env: Env, svc: SupabaseClient, userId: string) {
  const { data, error } = await svc.from('subscriptions').select('id, provider_ref').eq('user_id', userId).in('status', ['pending', 'active', 'past_due']);
  if (error) return; // the migration hasn't been run
  for (const sub of data ?? []) {
    if (sub.provider_ref && hitpayConfigured(env)) {
      try {
        await cancelRecurringBilling(env, sub.provider_ref);
      } catch (e) {
        if (!(e instanceof HitpayError && e.status === 404)) throw new HttpError(502, 'We couldn’t turn off your auto-renew. Try again in a minute.');
      }
    }
    await svc.from('subscriptions').update({ status: 'cancelled', cancelled_at: new Date().toISOString(), next_check_at: null }).eq('id', sub.id);
  }
}

/** Every minute: expire abandoned checkouts, queue renewal reminders, re-check a few subscriptions. */
async function billingTick(env: Env) {
  if (!env.SUPABASE_SECRET_KEY) return;
  const { data, error } = await serviceClient(env).rpc('billing_tick', { p_limit: hitpayConfigured(env) ? 4 : 0 });
  if (error) return; // the migration hasn't been run
  for (const s of (data ?? []) as { ref: string }[]) {
    await reconcileSubscription(env, s.ref).catch((e) => console.error('reconcile', s.ref, e));
  }
}

/** The user's school email if confirmed in the last year (same rule as submit_payment). */
async function confirmedSchoolEmail(env: Env, userId: string): Promise<string | null> {
  if (!env.SUPABASE_SECRET_KEY) return null;
  const { data } = await serviceClient(env).from('student_verifications').select('school_email, verified_at').eq('user_id', userId).maybeSingle();
  if (!data?.verified_at) return null;
  const expires = new Date(data.verified_at);
  expires.setFullYear(expires.getFullYear() + 1);
  return expires.getTime() > Date.now() ? data.school_email : null;
}

/**
 * Each notification takes about 0.5 ms of CPU to encrypt, and the free plan stops a run at 10 ms
 * (the batch would be lost). On the paid plan this can go up to several hundred.
 */
const PUSH_BATCH = 8;

async function sendDuePushes(env: Env) {
  if (!env.VAPID_JWK || !env.SUPABASE_SECRET_KEY || !vapidPublicKey(env.VAPID_JWK)) return;
  const svc = serviceClient(env);
  const { data, error } = await svc.rpc('push_tick', { p_limit: PUSH_BATCH });
  if (error) return console.error('push_tick', error.message);
  const due = (data ?? []) as (PushTarget & PushPayload & { subscription_id: number; expires_at: string })[];
  if (!due.length) return;

  const sign = await vapidSigner(env.VAPID_JWK, 'https://ceepa.odysseyph.com');
  const gone: number[] = [];
  await Promise.all(
    due.map(async (n) => {
      try {
        const payload: PushPayload = { title: n.title, body: n.body, url: n.url, tag: n.tag };
        const res = await fetch(n.endpoint, {
          method: 'POST',
          redirect: 'manual',
          headers: {
            Authorization: await sign(n.endpoint),
            'Content-Encoding': 'aes128gcm',
            'Content-Type': 'application/octet-stream',
            // How long the push service keeps trying if the phone is off.
            TTL: String(Math.max(60, Math.round((Date.parse(n.expires_at) - Date.now()) / 1000))),
          },
          body: await encryptPush(n, JSON.stringify(payload)),
        });
        // The person removed the app or turned notifications off.
        if (res.status === 404 || res.status === 410) gone.push(n.subscription_id);
        else if (!res.ok) console.error('push failed', res.status, new URL(n.endpoint).hostname, (await res.text()).slice(0, 200));
        await res.body?.cancel().catch(() => undefined);
      } catch (e) {
        console.error('push failed', (e as Error).message);
      }
    }),
  );
  if (gone.length) await svc.from('push_subscriptions').delete().in('id', gone);
}

function cleanEmail(v: unknown): string {
  const email = str(v, 254).toLowerCase();
  if (!EMAIL_RE.test(email)) throw new HttpError(400, 'Enter a valid email address.');
  return email;
}

/**
 * Emails a one-time code and link. Supabase makes the token (and, for sign-up, the account);
 * we send it, so every email has our design. Unknown addresses are skipped silently, and
 * signing up with an address that already has an account sends a login code instead.
 */
async function sendAccountEmail(env: Env, origin: string, kind: 'signup' | 'login' | 'reset', rawEmail: unknown, meta?: Record<string, unknown>) {
  const email = cleanEmail(rawEmail);
  const svc = serviceClient(env);
  const claim = await svc.rpc('claim_email_send', { p_email: email });
  if (claim.error) console.error('claim_email_send failed', claim.error.message); // before its migration is run: send anyway
  else if (!claim.data) throw new HttpError(429, 'We just emailed you. Check your inbox and spam, or try again later.');

  let make = kind === 'signup' ? confirmEmail : kind === 'login' ? loginEmail : resetPasswordEmail;
  let link =
    kind === 'signup'
      ? // Supabase needs a password here. This one is random and never kept, so nobody can use it.
        await svc.auth.admin.generateLink({ type: 'signup', email, password: `${crypto.randomUUID()}Aa1!`, options: { data: meta } })
      : await svc.auth.admin.generateLink({ type: 'recovery', email });
  if (kind === 'signup' && link.error?.code === 'email_exists') {
    make = loginEmail;
    link = await svc.auth.admin.generateLink({ type: 'recovery', email });
  }
  if (link.error) {
    if (link.error.code === 'user_not_found') return;
    if (link.error.code === 'email_address_invalid' || link.error.code === 'validation_failed') throw new HttpError(400, 'Enter a valid email address.');
    throw new Error(`generateLink ${kind}: ${link.error.message}`);
  }
  const { email_otp: code, hashed_token: tokenHash } = link.data.properties!;
  await sendMail(env, email, make({ code, tokenHash }, origin));
}

/** Sends an email (HTML with a plain-text version) through Resend. */
async function sendMail(env: Env, to: string, message: EmailMessage) {
  if (!env.RESEND_API_KEY || !env.MAIL_FROM) throw new HttpError(503, 'Email is not set up yet.');
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.RESEND_API_KEY}` },
    body: JSON.stringify({ from: `CEEPA <${env.MAIL_FROM}>`, to: [to], ...message }),
  });
  if (!res.ok) {
    console.error('Resend send failed', res.status, await res.text());
    throw new HttpError(502, 'We couldn’t send the email. Try again in a minute.');
  }
}

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const optStr = (v: unknown, max: number) => str(v, max) || null;
const optInt = (v: unknown, min: number, max: number) => {
  if (v === null || v === '' || v === undefined) return null;
  const n = Number(v);
  if (!Number.isInteger(n) || n < min || n > max) throw new HttpError(400, `Enter a whole number from ${min} to ${max}.`);
  return n;
};

function cleanInquiry(b: Partial<PartnerInquiryBody>) {
  const orgName = str(b.orgName, 120);
  const contactName = str(b.contactName, 80);
  const email = str(b.email, 200);
  if (orgName.length < 2) throw new HttpError(400, 'Enter your school or organization’s name.');
  if (!(ORG_TYPES as readonly string[]).includes(b.orgType as string)) throw new HttpError(400, 'Pick what kind of organization it is.');
  if (contactName.length < 2) throw new HttpError(400, 'Enter your name.');
  if (!EMAIL_RE.test(email)) throw new HttpError(400, 'Enter a valid email address.');
  return {
    org_name: orgName,
    org_type: b.orgType,
    contact_name: contactName,
    contact_role: optStr(b.contactRole, 80),
    email,
    phone: optStr(b.phone, 40),
    seats: optInt(b.seats, 1, 100000),
    message: optStr(b.message, 1000),
  };
}

function cleanMethod(b: Row, partial: boolean) {
  const row: Row = {};
  const need = (k: string) => !partial || k in b;
  if (need('label')) {
    row.label = str(b.label, 40);
    if (!row.label) throw new HttpError(400, 'Give the method a name, e.g. GCash.');
  }
  if (need('accountName')) {
    row.account_name = str(b.accountName, 80);
    if (!row.account_name) throw new HttpError(400, 'Enter the account name.');
  }
  if (need('accountNumber')) {
    row.account_number = str(b.accountNumber, 60);
    if (!row.account_number) throw new HttpError(400, 'Enter the account number.');
  }
  if (need('instructions')) row.instructions = optStr(b.instructions, 300);
  if (need('qrImage')) {
    const qr = b.qrImage;
    if (qr === null || qr === '' || qr === undefined) row.qr_image = null;
    else if (typeof qr !== 'string' || !/^data:image\/(png|jpeg|webp);base64,/.test(qr) || qr.length > QR_MAX_CHARS) {
      throw new HttpError(400, 'Upload the QR code as a PNG, JPG or WebP image under 500 KB.');
    } else row.qr_image = qr;
  }
  if ('active' in b) row.active = Boolean(b.active);
  if ('sort' in b) row.sort = optInt(b.sort, -1000, 1000) ?? 0;
  return row;
}

function cleanPromo(b: Row, partial: boolean) {
  const row: Row = {};
  const need = (k: string) => !partial || k in b;
  if (!partial) {
    const code = str(b.code, 30).toUpperCase();
    if (!PROMO_CODE_RE.test(code)) throw new HttpError(400, 'Use 3 to 30 letters, numbers or dashes for the code, e.g. LAUNCH50.');
    row.code = code;
  }
  if (need('kind')) {
    if (b.kind !== 'percent' && b.kind !== 'fixed') throw new HttpError(400, 'Pick percentage or fixed amount.');
    row.kind = b.kind;
  }
  if (need('value')) {
    const kind = row.kind ?? b.kind;
    const v = optInt(b.value, 1, kind === 'percent' ? 100 : 1000000);
    if (v === null) throw new HttpError(400, kind === 'percent' ? 'Enter a percentage from 1 to 100.' : 'Enter the pesos off.');
    row.value = v;
  }
  if (need('planIds')) {
    if (b.planIds === null || b.planIds === undefined) row.plan_ids = null;
    else if (!Array.isArray(b.planIds)) throw new HttpError(400, 'Plans must be a list.');
    else {
      const ids = b.planIds.map((x: unknown) => str(x, 40)).filter((x: string) => /^[a-z0-9-]{2,40}$/.test(x));
      row.plan_ids = ids.length ? ids : null;
    }
  }
  if (need('maxUses')) row.max_uses = optInt(b.maxUses, 1, 1000000);
  if (need('perUserLimit')) row.per_user_limit = optInt(b.perUserLimit, 1, 1000) ?? 1;
  const date = (v: unknown) => (typeof v === 'string' && v && !Number.isNaN(Date.parse(v)) ? new Date(v).toISOString() : null);
  if (need('startsAt')) row.starts_at = date(b.startsAt);
  if (need('endsAt')) row.ends_at = date(b.endsAt);
  if (row.starts_at && row.ends_at && row.ends_at <= row.starts_at) throw new HttpError(400, 'The end date must be after the start date.');
  if ('active' in b || !partial) row.active = b.active !== false;
  if (need('note')) row.note = optStr(b.note, 200);
  if ('banner' in b) row.banner = b.banner === 'both' || b.banner === 'landing' || b.banner === 'app' ? b.banner : null;
  if ('bannerText' in b) row.banner_text = optStr(b.bannerText, OFFER_TEXT_MAX);
  return row;
}

function cleanPlanPatch(b: Row) {
  const row: Row = {};
  if ('name' in b) {
    row.name = str(b.name, 40);
    if (!row.name) throw new HttpError(400, 'Give the plan a name.');
  }
  if ('pricePhp' in b) row.price_php = optInt(b.pricePhp, 0, 1000000);
  if ('comparePhp' in b) row.compare_php = optInt(b.comparePhp, 0, 1000000);
  if ('durationDays' in b) row.duration_days = optInt(b.durationDays, 1, 3650);
  if ('periodLabel' in b) row.period_label = optStr(b.periodLabel, 40);
  if ('tagline' in b) row.tagline = optStr(b.tagline, 120);
  if ('features' in b) {
    if (!Array.isArray(b.features)) throw new HttpError(400, 'Features must be a list.');
    row.features = b.features.map((f: unknown) => str(f, 120)).filter(Boolean).slice(0, 12);
  }
  if ('highlight' in b) row.highlight = Boolean(b.highlight);
  if ('active' in b) row.active = Boolean(b.active);
  if ('sort' in b) row.sort = optInt(b.sort, -1000, 1000) ?? 0;
  if ('autoRenew' in b) row.auto_renew = Boolean(b.autoRenew);
  return row;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Everything stored about one user, for "download my data" and admin access requests. */
async function exportUser(svc: SupabaseClient, id: string) {
  const [{ data: auth }, profile, state, feedback, reports, referrals, payments, student, pushPrefs, pushDevices] = await Promise.all([
    svc.auth.admin.getUserById(id),
    svc.from('profiles').select('*').eq('id', id).maybeSingle(),
    svc.from('user_state').select('key, data, updated_at').eq('user_id', id),
    svc.from('feedback').select('rating, message, allow_testimonial, display_name, display_role, status, created_at').eq('user_id', id),
    svc.from('question_reports').select('question_id, reason, note, status, created_at').eq('user_id', id),
    svc.from('referrals').select('status, referrer_days, referee_days, created_at, qualified_at').or(`referrer_id.eq.${id},referee_id.eq.${id}`),
    svc.from('payments').select('plan_id, amount_php, original_amount_php, discount_php, reference_no, payer_name, student_proof, status, days_granted, created_at, reviewed_at').eq('user_id', id),
    svc.from('student_verifications').select('school_email, pending_email, verified_at').eq('user_id', id).maybeSingle(),
    svc.from('push_prefs').select('reminders, account, offers').eq('user_id', id).maybeSingle(),
    svc.from('push_subscriptions').select('endpoint, created_at').eq('user_id', id),
  ]);
  const u = auth.user;
  return {
    exportedAt: new Date().toISOString(),
    service: 'CEEPA by OdysseyPH IT Solutions',
    account: u ? { id: u.id, email: u.email, signInMethod: u.app_metadata?.provider ?? 'email', createdAt: u.created_at, lastSignInAt: u.last_sign_in_at } : null,
    profile: profile.data,
    progress: Object.fromEntries((state.data ?? []).map((r) => [r.key, r.data])),
    feedback: feedback.data ?? [],
    questionReports: reports.data ?? [],
    referrals: referrals.data ?? [],
    payments: payments.data ?? [],
    studentEmail: student.data,
    notifications: { choices: pushPrefs.data, devices: pushDevices.data ?? [] },
  };
}

function cleanAnnouncement(b: Record<string, unknown>) {
  const message = typeof b.message === 'string' ? b.message.trim() : '';
  if (!message || message.length > 280) throw new HttpError(400, 'Write a message (up to 280 characters).');
  const linkUrl = typeof b.linkUrl === 'string' && /^(https:\/\/|\/)/.test(b.linkUrl.trim()) ? b.linkUrl.trim() : null;
  const date = (v: unknown) => (typeof v === 'string' && v && !Number.isNaN(Date.parse(v)) ? new Date(v).toISOString() : null);
  return {
    message,
    link_url: linkUrl,
    link_label: linkUrl && typeof b.linkLabel === 'string' ? b.linkLabel.trim().slice(0, 40) || null : null,
    tone: ['info', 'success', 'warning'].includes(b.tone as string) ? (b.tone as string) : 'info',
    active: b.active !== false,
    starts_at: date(b.startsAt) ?? new Date().toISOString(),
    ends_at: date(b.endsAt),
  };
}

/** Whether Google sign-in is switched on in Supabase (remembered for 5 minutes per Worker instance). */
let providerCache: { google: boolean; at: number } | null = null;
async function googleEnabled(env: Env): Promise<boolean> {
  if (providerCache && Date.now() - providerCache.at < 300_000) return providerCache.google;
  try {
    const res = await fetch(`${env.SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: env.SUPABASE_KEY } });
    const settings = (await res.json()) as { external?: Record<string, boolean> };
    providerCache = { google: Boolean(settings.external?.google), at: Date.now() };
  } catch {
    return false;
  }
  return providerCache.google;
}

// ---------------------------------------------------------------------------
// Live rooms (/api/mp/*). The game itself runs in worker/rooms.ts.
// ---------------------------------------------------------------------------

const ROOM_KINDS: RoomKind[] = ['duel', 'battle', 'snl'];

function newRoomCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(bytes, (b) => ROOM_CODE_ALPHABET[b % ROOM_CODE_ALPHABET.length]).join('');
}

/** The signed-in player's id and first name, as shown to the other players. */
async function mpPlayer(sb: SupabaseClient): Promise<{ id: string; name: string }> {
  const user = await requireUser(sb);
  const { data } = await sb.from('profiles').select('first_name, suspended').eq('id', user.id).maybeSingle();
  if (data?.suspended) throw new HttpError(403, 'This account is suspended.');
  const meta = user.user_metadata ?? {};
  const full = String(data?.first_name || meta.first_name || meta.full_name || meta.name || user.email?.split('@')[0] || 'Player');
  return { id: user.id, name: full.trim().split(/\s+/)[0].slice(0, 20) || 'Player' };
}

/** GET /api/mp/rooms/:code/ws: checks the login, then hands the WebSocket to the room. */
async function roomSocket(request: Request, url: URL, env: Env, code: string, cookies: string[]): Promise<Response> {
  if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') throw new HttpError(426, 'Expected a WebSocket.');
  // Browsers always send Origin on WebSockets; blocks other sites from opening one with our cookies.
  if (request.headers.get('Origin') !== url.origin) throw new HttpError(403, 'Forbidden');
  if (!ROOM_CODE_RE.test(code)) throw new HttpError(404, 'Room not found.');
  const sb = supabaseFor(request, env, url, cookies);
  const player = await mpPlayer(sb);
  const headers = new Headers(request.headers);
  headers.set('X-Mp-User', player.id);
  headers.set('X-Mp-Name', player.name);
  const res = await env.ROOMS.get(env.ROOMS.idFromName(code)).fetch(new Request(request, { headers }));
  if (!cookies.length || !res.webSocket) return res;
  // A refreshed session cookie still has to reach the browser.
  const out = new Headers(res.headers);
  for (const c of cookies) out.append('Set-Cookie', c);
  return new Response(null, { status: res.status, webSocket: res.webSocket, headers: out });
}

async function requireUser(sb: SupabaseClient) {
  const { data } = await sb.auth.getUser();
  if (!data.user) throw new HttpError(401, 'Please log in again.');
  return data.user;
}

/** Keeps only valid profile fields (the database checks them again). */
function cleanProfile(p: Partial<ApiProfile>): ApiProfile {
  const year = Number(p.yearLevel);
  const daily = Number(p.dailyQuestions);
  return {
    firstName: typeof p.firstName === 'string' ? p.firstName.trim().slice(0, 60) : '',
    track: (TRACKS as readonly string[]).includes(p.track as string) ? (p.track as ApiProfile['track']) : 'cpa',
    status: (STATUSES as readonly string[]).includes(p.status as string) ? (p.status as ApiProfile['status']) : null,
    yearLevel: Number.isInteger(year) && year >= 1 && year <= 5 ? year : null,
    targetExam: typeof p.targetExam === 'string' && /^(\d{4}-\d{2}|later|unsure)$/.test(p.targetExam) ? p.targetExam : null,
    focusSubjects: Array.isArray(p.focusSubjects) ? p.focusSubjects.filter((s) => (SUBJECTS as readonly string[]).includes(s)) : [],
    dailyQuestions: Number.isInteger(daily) && daily >= 1 && daily <= 500 ? daily : 30,
  };
}

async function rateLimit(request: Request, env: Env, path: string) {
  if (!env.AUTH_LIMITER) return;
  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  const { success } = await env.AUTH_LIMITER.limit({ key: `${ip}:${path}` });
  if (!success) throw new HttpError(429, 'Too many tries. Wait a minute and try again.');
}

async function body<T>(request: Request): Promise<T> {
  const text = await request.text();
  if (text.length > MAX_BODY) throw new HttpError(413, 'Too large');
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new HttpError(400, 'Invalid request.');
  }
}

const today = () => new Date().toISOString().slice(0, 10);

function json(data: unknown, status = 200, cache = 'no-store'): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': cache },
  });
}

function download(filename: string, data: unknown): Response {
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
  });
}

function redirect(to: string): Response {
  return new Response(null, { status: 302, headers: { Location: to, 'Cache-Control': 'no-store' } });
}
