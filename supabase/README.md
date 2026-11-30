# Supabase setup

## 1. Create the tables
Supabase dashboard → **SQL Editor** → paste and run each file in `migrations/`
in order (or `supabase db push` with the CLI):
1. `20261130000000_init.sql`: tables, row-level security, profile trigger
2. `20261130000001_grants.sql`: table permissions for signed-in users

It creates `profiles` and `user_state`, turns on row-level security (each user can
only read and write their own rows), and a trigger that creates the profile from
the sign-up answers.

## 2. Worker secrets
The browser never talks to Supabase: the Cloudflare Worker (`worker/index.ts`)
holds the key and keeps the login session in HttpOnly cookies.

- **Local:** copy `.dev.vars.example` to `.dev.vars` and fill in both values.
- **Production:** `npx wrangler secret put SUPABASE_URL` and
  `npx wrangler secret put SUPABASE_KEY`, or Workers → ceepa-app → Settings →
  Variables and Secrets (type: Secret).

Use the publishable key (`sb_publishable_…`) or legacy anon key. Never the
`service_role` / secret key.

## 3. Authentication → URL Configuration
- **Site URL:** `https://ceepa.odysseyph.com`
- **Redirect URLs:** add
  - `https://ceepa.odysseyph.com/**`
  - `http://localhost:5173/**` (local development)

  These cover the Google sign-in return address, `/api/auth/callback`.

## 4. Authentication → Emails → Templates
Phones often open email links in Gmail's own browser, where the default links fail.
Point the links at the app's `/auth/confirm` page instead:

**Confirm signup**
```html
<h2>Confirm your CEEPA account</h2>
<p><a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email">Confirm my email</a></p>
```

**Reset password**
```html
<h2>Reset your CEEPA password</h2>
<p><a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery">Set a new password</a></p>
```

## 5. Authentication → Providers / Sign In
- **Email:** on. Minimum password length **8** (matches the app).
  "Confirm email" on is recommended; the app handles both.
- **Google (optional):** create an OAuth client in Google Cloud Console
  (authorized redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`),
  then paste its client ID and secret here.

## 6. Email sending
Supabase's built-in email is rate-limited and meant for testing. Before launch,
set up custom SMTP (Authentication → Emails → SMTP), e.g. Resend or Brevo.
