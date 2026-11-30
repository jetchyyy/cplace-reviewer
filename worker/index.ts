/**
 * CEEPA Worker: serves the app's static files and a small /api in front of Supabase.
 *
 * The browser never talks to Supabase. The Supabase key lives here as a secret,
 * and the login session lives in HttpOnly cookies that page scripts cannot read.
 * Row-level security in Postgres still applies: every query runs as the signed-in user.
 */
import { createServerClient, parseCookieHeader, serializeCookieHeader } from '@supabase/ssr';
import type { EmailOtpType, SupabaseClient } from '@supabase/supabase-js';
import { isSyncedKey, STATUSES, SUBJECTS, type ApiProfile, type MeResponse } from '../src/shared/sync-keys';

interface Env {
  ASSETS: Fetcher;
  SUPABASE_URL: string;
  SUPABASE_KEY: string;
  /** Cloudflare rate limiting binding for the auth endpoints (see wrangler.jsonc). */
  AUTH_LIMITER?: RateLimit;
}

const MAX_BODY = 2_000_000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP_TYPES: EmailOtpType[] = ['signup', 'email', 'recovery', 'invite', 'magiclink', 'email_change'];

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
      guard(request, url);
      const supabase = supabaseFor(request, env, url, cookies);
      const res = await route(request, url, env, supabase);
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

async function route(request: Request, url: URL, env: Env, sb: SupabaseClient): Promise<Response> {
  const path = url.pathname;
  const method = request.method;

  if (path.startsWith('/api/auth/') && method === 'POST') await rateLimit(request, env, path);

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
      const b = await body<{ email: string; password: string; profile: Partial<ApiProfile> }>(request);
      if (!EMAIL_RE.test(b.email ?? '')) throw new HttpError(400, 'Enter a valid email address.');
      if (typeof b.password !== 'string' || b.password.length < 8) throw new HttpError(400, 'Use at least 8 characters for your password.');
      const p = cleanProfile(b.profile ?? {});
      // The database trigger turns this metadata into the profile row.
      const { data, error } = await sb.auth.signUp({
        email: b.email,
        password: b.password,
        options: {
          emailRedirectTo: `${url.origin}/`,
          data: {
            first_name: p.firstName,
            status: p.status,
            year_level: p.yearLevel,
            target_exam: p.targetExam,
            focus_subjects: p.focusSubjects,
            daily_questions: p.dailyQuestions,
          },
        },
      });
      if (error) throw new HttpError(400, error.message);
      // With email confirmation on, Supabase hides existing accounts by returning a user with no identities.
      if (data.user && data.user.identities?.length === 0) throw new HttpError(400, 'User already registered');
      return json({ session: Boolean(data.session) });
    }

    case 'POST /api/auth/logout':
      await sb.auth.signOut();
      return json({ ok: true });

    case 'POST /api/auth/forgot': {
      const { email } = await body<{ email: string }>(request);
      if (!EMAIL_RE.test(email ?? '')) throw new HttpError(400, 'Enter a valid email address.');
      await sb.auth.resetPasswordForEmail(email, { redirectTo: `${url.origin}/reset-password` });
      return json({ ok: true }); // same answer either way, so accounts can't be probed
    }

    case 'POST /api/auth/verify': {
      const { tokenHash, type } = await body<{ tokenHash: string; type: EmailOtpType }>(request);
      if (!tokenHash || !OTP_TYPES.includes(type)) throw new HttpError(400, 'Invalid link.');
      const { error } = await sb.auth.verifyOtp({ token_hash: tokenHash, type });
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
      const p = cleanProfile(await body<Partial<ApiProfile>>(request));
      const row: Record<string, unknown> = {
        id: user.id,
        status: p.status,
        year_level: p.yearLevel,
        target_exam: p.targetExam,
        focus_subjects: p.focusSubjects,
        daily_questions: p.dailyQuestions,
      };
      if (p.firstName) row.first_name = p.firstName;
      const { error } = await sb.from('profiles').upsert(row);
      if (error) throw new HttpError(400, 'Could not save your profile.');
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
      return json({ ok: true });
    }

    default:
      throw new HttpError(404, 'Not found');
  }
}

/** Everything the app needs on load, in one round trip: who is signed in, their profile and saved progress. */
async function me(sb: SupabaseClient): Promise<Response> {
  const { data } = await sb.auth.getUser();
  const user = data.user;
  if (!user) return json({ user: null } satisfies MeResponse);

  const [profileRes, stateRes] = await Promise.all([
    sb.from('profiles').select('first_name, status, year_level, target_exam, focus_subjects, daily_questions').eq('id', user.id).maybeSingle(),
    sb.from('user_state').select('key, data').eq('user_id', user.id),
  ]);
  if (profileRes.error || stateRes.error) throw new Error('Could not load account data');

  const r = profileRes.data;
  const meta = user.user_metadata ?? {};
  const name = (r?.first_name || meta.first_name || meta.full_name || meta.name || user.email?.split('@')[0] || '') as string;
  return json({
    user: { id: user.id, email: user.email ?? '', name: name.split(' ')[0] },
    profile: r
      ? {
          firstName: r.first_name,
          status: r.status,
          yearLevel: r.year_level,
          targetExam: r.target_exam,
          focusSubjects: r.focus_subjects ?? [],
          dailyQuestions: r.daily_questions,
        }
      : null,
    state: stateRes.data,
  } satisfies MeResponse);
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

function json(data: unknown, status = 200, cache = 'no-store'): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': cache },
  });
}

function redirect(to: string): Response {
  return new Response(null, { status: 302, headers: { Location: to, 'Cache-Control': 'no-store' } });
}
