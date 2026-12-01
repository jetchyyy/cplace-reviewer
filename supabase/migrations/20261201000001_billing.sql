-- CEEPA plans and manual payments (until PayMongo is connected).
-- Run after 20261201000000_referrals.sql.
--
-- How it works: admins set the plans and where to send money (GCash/Maya/bank, with
-- an optional QR image). A user picks a plan, pays outside the app, and submits the
-- reference number. An admin checks it against the account and approves it, which
-- adds the plan's days to profiles.pro_until (the same field referral rewards use).
-- Schools and councils send a partnership inquiry instead.

-- ---------------------------------------------------------------------------
-- Plans (shown on /plans). kind: free | paid | custom (contact us).
-- ---------------------------------------------------------------------------
create table if not exists public.plans (
  id            text primary key check (id ~ '^[a-z0-9-]{2,40}$'),
  name          text not null check (char_length(name) between 1 and 40),
  kind          text not null check (kind in ('free', 'paid', 'custom')),
  price_php     int check (price_php between 0 and 1000000),
  -- What the price normally is, shown struck through (launch/founding discounts).
  compare_php   int check (compare_php between 0 and 1000000),
  duration_days int check (duration_days between 1 and 3650),
  period_label  text check (char_length(period_label) <= 40),
  tagline       text check (char_length(tagline) <= 120),
  features      text[] not null default '{}',
  highlight     boolean not null default false,
  active        boolean not null default true,
  sort          int not null default 0,
  updated_at    timestamptz not null default now(),
  check (kind <> 'paid' or (price_php is not null and duration_days is not null))
);
alter table public.plans enable row level security;
create policy "Anyone signed in sees active plans" on public.plans for select to authenticated using (active);
grant select on table public.plans to authenticated;
create trigger plans_touch before update on public.plans for each row execute function public.touch_updated_at();

insert into public.plans (id, name, kind, price_php, compare_php, duration_days, period_label, tagline, features, highlight, sort) values
  ('free', 'Free', 'free', 0, null, null, 'forever', 'Everything you need to review every day.',
   array['All 6 subjects and every game mode', '30 questions a day', 'Flashcards, streaks and daily tips',
         'Last 20 mistakes to re-drill', '1 full sample mock board exam', 'Earn free Pro by inviting friends'], false, 10),
  ('monthly', 'Pro Monthly', 'paid', 199, null, 30, 'per 30 days', 'Try Pro for a month.',
   array['Unlimited questions every day', 'All timed mock board exams', 'Your full mistakes pool',
         'Full analytics: weak topics by subject'], false, 20),
  ('season', 'Pro Season Pass', 'paid', 699, 999, 180, 'one payment, 6 months', 'Best value: covers a full review season.',
   array['Everything in Pro Monthly', 'Covers one whole CPALE review season', 'Less than ₱4 a day',
         'Pay once, no auto-renewal'], true, 30),
  ('schools', 'Schools & Councils', 'custom', null, null, null, 'custom pricing', 'For BSA schools, review centers, JPIA and student councils.',
   array['Pro seats for every student', 'Class and section progress dashboard', 'Bulk pricing per seat',
         'Onboarding and support for your org'], false, 40)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Where to send payments (set in the admin dashboard). qr_image is an optional
-- small data:image URL (the admin page shrinks it before saving).
-- ---------------------------------------------------------------------------
create table if not exists public.payment_methods (
  id             bigint generated always as identity primary key,
  label          text not null check (char_length(label) between 1 and 40),
  account_name   text not null check (char_length(account_name) between 1 and 80),
  account_number text not null check (char_length(account_number) between 1 and 60),
  instructions   text check (char_length(instructions) <= 300),
  qr_image       text check (qr_image is null or (qr_image ~ '^data:image/(png|jpeg|webp);base64,' and char_length(qr_image) <= 700000)),
  active         boolean not null default true,
  sort           int not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
alter table public.payment_methods enable row level security;
create policy "Anyone signed in sees active payment methods" on public.payment_methods for select to authenticated using (active);
grant select on table public.payment_methods to authenticated;
create trigger payment_methods_touch before update on public.payment_methods for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Payment submissions, verified by hand.
-- ---------------------------------------------------------------------------
create table if not exists public.payments (
  id            bigint generated always as identity primary key,
  user_id       uuid not null references auth.users (id) on delete cascade,
  plan_id       text not null references public.plans (id),
  method_id     bigint references public.payment_methods (id) on delete set null,
  amount_php    int not null check (amount_php between 1 and 1000000),
  reference_no  text not null check (char_length(reference_no) between 4 and 60),
  payer_name    text not null check (char_length(payer_name) between 1 and 80),
  note          text check (char_length(note) <= 300),
  status        text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  -- Snapshot of what was granted on approval.
  days_granted  int,
  admin_note    text check (char_length(admin_note) <= 300),
  created_at    timestamptz not null default now(),
  reviewed_at   timestamptz,
  reviewed_by   uuid references auth.users (id) on delete set null
);
create index if not exists payments_status_idx on public.payments (status, created_at desc);
create index if not exists payments_user_idx on public.payments (user_id, created_at desc);
-- The same reference number can't be approved twice.
create unique index if not exists payments_reference_approved on public.payments (lower(reference_no)) where status = 'approved';
-- One pending submission per user at a time.
create unique index if not exists payments_one_pending on public.payments (user_id) where status = 'pending';
alter table public.payments enable row level security;
create policy "Read own payments" on public.payments for select to authenticated using ((select auth.uid()) = user_id);
create policy "Submit own payments" on public.payments for insert to authenticated
  with check ((select auth.uid()) = user_id and status = 'pending');
grant select on table public.payments to authenticated;
grant insert (user_id, plan_id, method_id, amount_php, reference_no, payer_name, note) on table public.payments to authenticated;

-- ---------------------------------------------------------------------------
-- School / council partnership inquiries.
-- ---------------------------------------------------------------------------
create table if not exists public.partner_inquiries (
  id            bigint generated always as identity primary key,
  user_id       uuid references auth.users (id) on delete set null,
  org_name      text not null check (char_length(org_name) between 2 and 120),
  org_type      text not null check (org_type in ('school', 'council', 'review-center', 'jpia', 'other')),
  contact_name  text not null check (char_length(contact_name) between 2 and 80),
  contact_role  text check (char_length(contact_role) <= 80),
  email         text not null check (email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$' and char_length(email) <= 200),
  phone         text check (char_length(phone) <= 40),
  seats         int check (seats between 1 and 100000),
  message       text check (char_length(message) <= 1000),
  status        text not null default 'new' check (status in ('new', 'contacted', 'won', 'lost')),
  created_at    timestamptz not null default now()
);
create index if not exists partner_inquiries_status_idx on public.partner_inquiries (status, created_at desc);
alter table public.partner_inquiries enable row level security;
create policy "Users send inquiries as themselves" on public.partner_inquiries for insert to authenticated
  with check ((select auth.uid()) = user_id);
grant insert (user_id, org_name, org_type, contact_name, contact_role, email, phone, seats, message)
  on table public.partner_inquiries to authenticated;

-- ---------------------------------------------------------------------------
-- Approving a payment: mark it and add the plan's days, in one transaction.
-- Secret key only (the Worker checks the caller is an admin first).
-- ---------------------------------------------------------------------------
create or replace function public.admin_review_payment(p_id bigint, p_approve boolean, p_admin uuid, p_note text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  pay public.payments;
  days int;
  new_until timestamptz;
begin
  select * into pay from public.payments where id = p_id for update;
  if pay.id is null then raise exception 'Payment not found'; end if;
  if pay.status <> 'pending' then raise exception 'This payment was already %', pay.status; end if;

  if not p_approve then
    update public.payments set status = 'rejected', reviewed_at = now(), reviewed_by = p_admin, admin_note = left(p_note, 300) where id = p_id;
    return jsonb_build_object('status', 'rejected');
  end if;

  select duration_days into days from public.plans where id = pay.plan_id;
  if days is null then raise exception 'That plan has no duration'; end if;

  update public.payments
    set status = 'approved', days_granted = days, reviewed_at = now(), reviewed_by = p_admin, admin_note = left(p_note, 300)
    where id = p_id;
  update public.profiles
    set pro_until = greatest(coalesce(pro_until, now()), now()) + make_interval(days => days)
    where id = pay.user_id
    returning pro_until into new_until;
  return jsonb_build_object('status', 'approved', 'daysGranted', days, 'proUntil', new_until);
end;
$$;
revoke all on function public.admin_review_payment(bigint, boolean, uuid, text) from public, anon, authenticated;
grant execute on function public.admin_review_payment(bigint, boolean, uuid, text) to service_role;

revoke all on table public.plans, public.payment_methods, public.payments, public.partner_inquiries from anon;
grant all on table public.plans, public.payment_methods, public.payments, public.partner_inquiries to service_role;
