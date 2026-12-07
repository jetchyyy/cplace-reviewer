# Supabase setup

## 1. Create the tables
Supabase dashboard → **SQL Editor** → paste and run each file in `migrations/`
in order (or `supabase db push` with the CLI):
1. `20261130000000_init.sql`: tables, row-level security, profile trigger
2. `20261130000001_grants.sql`: table permissions for signed-in users
3. `20261130000002_admin.sql`: admin roles, suspension, question reports,
   feedback, announcements, audit log and the admin reporting functions
4. `20261201000000_referrals.sql`: referral codes, the `referrals` table, Pro end
   date (`profiles.pro_until`) and the reward rules. Tune rewards any time with
   `update public.referral_settings set referee_days = 7, referrer_days = 7, ...;`
   To void a fraudulent referral: `update public.referrals set status = 'rejected' where id = ...;`
   (this stops it counting toward milestones; take back Pro days by editing `pro_until`).
5. `20261201000001_billing.sql`: plans, payment methods, manual payments and
   school/council partnership inquiries. Afterwards, in the admin dashboard:
   **Plans & payments setup** → add at least one payment method (GCash, Maya or
   bank: account name and number; the QR code is optional). Approve payments under
   **Payments** after checking each reference number in your GCash/Maya/bank app.
6. `20261202000000_promo_codes.sql`: promo codes (percentage or fixed peso
   discounts). Payments now go through the `submit_payment` function.
7. `20261202000001_keep_payment_records.sql`: payment records stay (unlinked)
   when an account is deleted, for tax and accounting records.
8. `20261204000000_admin_list_users_pro.sql`, `20261205000000_tracks.sql`,
   `20261205000001_leaderboard.sql`: Pro status in the admin user list, exam
   tracks and the leaderboard.
9. `20261207000000_student_plan.sql`: the student plan. Students confirm a school
   email (.edu.ph or .edu) with a code before paying. Set the two mail secrets
   below first, or nobody can get a code.
10. `20261207000001_student_proof.sql`: a school ID photo works instead of a school email.
11. `20261207000002_email_limits_and_id_photos.sql`: deletes ID photos once a payment
   is reviewed, and limits how many emails one address can get.
12. `20261207000003_push_notifications.sql`: push notifications. Also run `npm run push:keys`
   once; it saves the `VAPID_JWK` secret on the Worker.
13. `20261207000004_offer_banner.sql`: promo code offer banner on the landing page and in the app.

Then make yourself the first admin (use your CEEPA account's email):

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'you@example.com');
```

After that, add other staff from the dashboard: `/admin` → Team & audit log.

It creates `profiles` and `user_state`, turns on row-level security (each user can
only read and write their own rows), and a trigger that creates the profile from
the sign-up answers.

## 2. Worker secrets
The browser never talks to Supabase: the Cloudflare Worker (`worker/index.ts`)
holds the key and keeps the login session in HttpOnly cookies.

- **Local:** copy `.dev.vars.example` to `.dev.vars` and fill in both values.
- **Production:** `npx wrangler secret put SUPABASE_URL`,
  `npx wrangler secret put SUPABASE_KEY` and
  `npx wrangler secret put SUPABASE_SECRET_KEY`, or Workers → ceepa-app →
  Settings → Variables and Secrets (type: Secret).

| Secret | Value | Used for |
|---|---|---|
| `SUPABASE_URL` | `https://<project-ref>.supabase.co` | everything |
| `SUPABASE_KEY` | publishable key (`sb_publishable_…`) or legacy anon key | sign-in and user data (row-level security applies) |
| `SUPABASE_SECRET_KEY` | secret key (`sb_secret_…`) or legacy service_role key | admin dashboard, "Delete my account", "Download my data", testimonials |
| `RESEND_API_KEY` | Resend → API Keys ("Sending access" is enough) | every email the app sends |
| `MAIL_FROM` | plain address on a domain verified in Resend, e.g. `noreply@odysseyph.com` | every email the app sends |

The secret key bypasses row-level security. It stays on the Worker, is only used
after the Worker checks the caller is an admin (or acting on their own account),
and must never be put in the app or committed.

## 3. Authentication → URL Configuration
- **Site URL:** `https://ceepa.odysseyph.com`
- **Redirect URLs:** add
  - `https://ceepa.odysseyph.com/**`
  - `http://localhost:5173/**` (local development)

  These cover the Google sign-in return address, `/api/auth/callback`.

## 4. Emails
The Worker sends every email through Resend (sign-up confirmation, login codes,
password resets, student codes). The designs are in `src/shared/emails.ts`, so
Supabase's own email templates and SMTP settings are not used. Set
`RESEND_API_KEY` and `MAIL_FROM` first: without them nobody can sign up by email.

Keep Authentication → Providers → Email → **Email OTP expiration** at 3600 seconds;
the emails say 1 hour.

## 5. Authentication → Providers / Sign In
- **Email:** on. Minimum password length **8** (matches the app).
  New accounts have no password: people confirm their email, then log in with
  an emailed code or Google. Older accounts can still use their password.
- **Google (optional):** create an OAuth client in Google Cloud Console
  (authorized redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`),
  then paste its client ID and secret here.
