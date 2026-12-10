-- HitPay: automated checkout, opt-in monthly auto-renew, refunds and revenue analytics.
-- Run after 20261209000000_leaderboard_games.sql.
--
-- How it works
--   * An admin picks the payment mode in the dashboard: 'manual' (send money, submit the
--     reference number, an admin approves it) or 'automated' (HitPay checkout, Pro starts
--     as soon as HitPay confirms the payment). Manual payments already waiting stay reviewable.
--   * Automated checkout: start_checkout() records a pending payment, the Worker opens a
--     HitPay payment request for it, and confirm_hitpay_payment() approves it once the Worker
--     has re-read the payment from HitPay's API (a webhook body alone is never trusted).
--   * Auto-renew (opt-in, plans with auto_renew = true): start_subscription() records a pending
--     subscription, the Worker opens a HitPay recurring billing, and sync_subscription() credits
--     every new charge HitPay reports (times_charged), so a repeated webhook never double-credits.
--   * Every credit still lands in profiles.pro_until, like referrals and manual payments.

-- ---------------------------------------------------------------------------
-- Settings (one row).
-- ---------------------------------------------------------------------------
create table if not exists public.billing_settings (
  id                 boolean primary key default true check (id),
  payment_mode       text not null default 'manual' check (payment_mode in ('manual', 'automated')),
  auto_renew_enabled boolean not null default false,
  -- HitPay recurring methods to offer (e.g. gcash, card, shopee_pay); empty = HitPay decides.
  auto_renew_methods text[] not null default '{}',
  updated_at         timestamptz not null default now(),
  updated_by         uuid references auth.users (id) on delete set null
);
insert into public.billing_settings (id) values (true) on conflict (id) do nothing;
alter table public.billing_settings enable row level security;
create policy "Anyone signed in reads billing settings" on public.billing_settings for select to authenticated using (true);
grant select on table public.billing_settings to authenticated;
grant all on table public.billing_settings to service_role;

-- Which plans can renew automatically (monthly only: 28 to 31 days).
alter table public.plans add column if not exists auto_renew boolean not null default false;
update public.plans set auto_renew = true where id = 'monthly' and duration_days between 28 and 31;

-- ---------------------------------------------------------------------------
-- Subscriptions (HitPay recurring billing).
-- ---------------------------------------------------------------------------
create table if not exists public.subscriptions (
  id               bigint generated always as identity primary key,
  user_id          uuid references auth.users (id) on delete set null,
  plan_id          text not null references public.plans (id),
  status           text not null default 'pending' check (status in ('pending', 'active', 'past_due', 'cancelled', 'expired')),
  -- HitPay recurring billing id.
  provider_ref     text unique,
  customer_email   text,
  amount_php       int not null check (amount_php between 1 and 1000000),
  -- Pro days added per charge (31 for a monthly cycle, so Pro never lapses between charges).
  credit_days      int not null check (credit_days between 1 and 3650),
  charges_credited int not null default 0,
  checkout_url     text,
  created_at       timestamptz not null default now(),
  activated_at     timestamptz,
  last_charge_at   timestamptz,
  cancelled_at     timestamptz,
  reminded_at      timestamptz,
  next_check_at    timestamptz,
  updated_at       timestamptz not null default now()
);
create index if not exists subscriptions_user_idx on public.subscriptions (user_id, created_at desc);
create index if not exists subscriptions_check_idx on public.subscriptions (next_check_at) where status in ('pending', 'active', 'past_due');
-- One live subscription per person.
create unique index if not exists subscriptions_one_live on public.subscriptions (user_id) where status in ('pending', 'active', 'past_due');
alter table public.subscriptions enable row level security;
create policy "Read own subscriptions" on public.subscriptions for select to authenticated using ((select auth.uid()) = user_id);
grant select on table public.subscriptions to authenticated;
grant all on table public.subscriptions to service_role;
create trigger subscriptions_touch before update on public.subscriptions for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Payments: provider details, refunds, new statuses.
-- ---------------------------------------------------------------------------
alter table public.payments
  add column if not exists provider            text not null default 'manual' check (provider in ('manual', 'hitpay')),
  -- HitPay payment request id (one-time checkout).
  add column if not exists provider_ref        text,
  -- HitPay payment id (what the refund API takes).
  add column if not exists provider_payment_id text,
  add column if not exists checkout_url        text,
  -- How the buyer paid on HitPay: gcash, card, qrph_netbank, ...
  add column if not exists payment_type        text,
  add column if not exists fee_php             numeric(12, 2),
  add column if not exists paid_at             timestamptz,
  add column if not exists refunded_php        int not null default 0,
  add column if not exists refunded_at         timestamptz,
  add column if not exists subscription_id     bigint references public.subscriptions (id) on delete set null;
create unique index if not exists payments_provider_ref on public.payments (provider_ref) where provider_ref is not null;
create index if not exists payments_paid_idx on public.payments (paid_at) where status in ('approved', 'refunded');

alter table public.payments drop constraint if exists payments_status_check;
alter table public.payments add constraint payments_status_check check (status in ('pending', 'approved', 'rejected', 'expired', 'refunded'));

-- Only manual submissions block each other; an abandoned HitPay checkout must not.
drop index if exists public.payments_one_pending;
create unique index if not exists payments_one_pending on public.payments (user_id) where status = 'pending' and provider = 'manual';

-- Old approvals: their revenue date is when they were approved.
update public.payments set paid_at = coalesce(reviewed_at, created_at) where status = 'approved' and paid_at is null;

-- Manual approvals also record when the money counted.
create or replace function public.payments_set_paid_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'approved' and old.status is distinct from 'approved' and new.paid_at is null then
    new.paid_at := now();
  end if;
  return new;
end;
$$;
drop trigger if exists payments_paid_at on public.payments;
create trigger payments_paid_at before update on public.payments for each row execute function public.payments_set_paid_at();

-- ---------------------------------------------------------------------------
-- Checkout (signed-in user). Prices on the server, like submit_payment.
-- Returns { id, amountPhp, planName, purpose, email, free, proUntil? }.
-- ---------------------------------------------------------------------------
create or replace function public.start_checkout(p_plan text, p_code text default null, p_student_proof text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  q jsonb;
  proof text := nullif(trim(coalesce(p_student_proof, '')), '');
  pl public.plans;
  new_id bigint;
  who_email text;
  who_name text;
  new_until timestamptz;
  final int;
begin
  if auth.uid() is null then raise exception 'Please log in again.'; end if;
  if (select payment_mode from public.billing_settings) <> 'automated' then
    raise exception 'Online checkout is turned off right now. Pay by transfer instead.';
  end if;

  -- An earlier checkout this person left open is replaced by this one.
  update public.payments set status = 'expired'
    where user_id = auth.uid() and provider = 'hitpay' and status = 'pending';

  q := public.quote_plan(p_plan, p_code);
  if not (q ->> 'ok')::boolean then raise exception '%', q ->> 'error'; end if;
  select * into pl from public.plans where id = q ->> 'planId';

  if pl.id <> 'student' then
    proof := null;
  elsif proof is not null and (proof !~ '^data:image/(png|jpeg|webp);base64,' or char_length(proof) > 700000) then
    raise exception 'Upload your school ID as a PNG, JPG, or WebP image under 500 KB.';
  end if;
  if pl.id = 'student' and proof is null and not exists (
    select 1 from public.student_verifications where user_id = auth.uid() and verified_at > now() - interval '1 year'
  ) then
    raise exception 'Confirm your school email or upload your school ID first.';
  end if;

  select u.email, coalesce(nullif(p.first_name, ''), split_part(u.email, '@', 1))
    into who_email, who_name
    from auth.users u left join public.profiles p on p.id = u.id where u.id = auth.uid();

  final := (q ->> 'finalPhp')::int;
  insert into public.payments (
    user_id, plan_id, method_id, amount_php, original_amount_php, discount_php, promo_code_id,
    reference_no, payer_name, student_proof, provider
  ) values (
    auth.uid(), pl.id, null, final, (q ->> 'originalPhp')::int, (q ->> 'discountPhp')::int, (q ->> 'promoId')::bigint,
    'CEEPA-' || left(replace(gen_random_uuid()::text, '-', ''), 12), left(coalesce(who_name, 'CEEPA user'), 80), proof,
    case when final = 0 then 'manual' else 'hitpay' end
  )
  returning id into new_id;

  -- A fully discounted plan needs no checkout: Pro starts now.
  if final = 0 then
    update public.payments
      set status = 'approved', days_granted = pl.duration_days, reviewed_at = now(), paid_at = now(),
          reference_no = 'PROMO-' || (q ->> 'code') || '-' || new_id, admin_note = 'Free with promo code'
      where id = new_id;
    update public.profiles
      set pro_until = greatest(coalesce(pro_until, now()), now()) + make_interval(days => pl.duration_days)
      where id = auth.uid()
      returning pro_until into new_until;
    return jsonb_build_object('id', new_id, 'free', true, 'amountPhp', 0, 'planName', pl.name, 'proUntil', new_until);
  end if;

  update public.payments set reference_no = 'CEEPA-P' || new_id where id = new_id;
  return jsonb_build_object(
    'id', new_id, 'free', false, 'amountPhp', final, 'planName', pl.name,
    'reference', 'CEEPA-P' || new_id, 'email', who_email, 'name', who_name
  );
end;
$$;
revoke all on function public.start_checkout(text, text, text) from public, anon;
grant execute on function public.start_checkout(text, text, text) to authenticated;

/** Saves the HitPay payment request on a checkout (Worker, secret key). */
create or replace function public.attach_checkout(p_id bigint, p_ref text, p_url text)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.payments set provider_ref = p_ref, checkout_url = left(p_url, 1000)
  where id = p_id and provider = 'hitpay' and status = 'pending';
$$;

/**
 * Approves a HitPay checkout after the Worker re-read it from HitPay. Safe to call twice.
 * A late payment on an expired checkout is still honored (the money arrived).
 * Returns { status, userId, newlyApproved, daysGranted?, proUntil? }.
 */
create or replace function public.confirm_hitpay_payment(
  p_ref text, p_payment_id text, p_amount numeric, p_currency text, p_payment_type text default null, p_fee numeric default null
)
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
  select * into pay from public.payments where provider_ref = p_ref and provider = 'hitpay' for update;
  if pay.id is null then return jsonb_build_object('status', 'unknown'); end if;
  if pay.status in ('approved', 'refunded') then
    return jsonb_build_object('status', pay.status, 'userId', pay.user_id, 'newlyApproved', false);
  end if;
  if upper(coalesce(p_currency, '')) <> 'PHP' or p_amount is null or p_amount < pay.amount_php then
    update public.payments set admin_note = left(format('HitPay paid %s %s, expected PHP %s. Check by hand.', p_currency, p_amount, pay.amount_php), 300)
      where id = pay.id;
    return jsonb_build_object('status', 'mismatch', 'userId', pay.user_id, 'newlyApproved', false);
  end if;

  select duration_days into days from public.plans where id = pay.plan_id;
  update public.payments
    set status = 'approved', days_granted = days, reviewed_at = now(), paid_at = now(),
        provider_payment_id = nullif(p_payment_id, ''), payment_type = nullif(left(p_payment_type, 40), ''), fee_php = p_fee,
        reference_no = coalesce(nullif(left(p_payment_id, 60), ''), pay.reference_no)
    where id = pay.id;
  update public.profiles
    set pro_until = greatest(coalesce(pro_until, now()), now()) + make_interval(days => days)
    where id = pay.user_id
    returning pro_until into new_until;
  return jsonb_build_object('status', 'approved', 'userId', pay.user_id, 'newlyApproved', true, 'daysGranted', days, 'proUntil', new_until);
end;
$$;

-- ---------------------------------------------------------------------------
-- Auto-renew.
-- ---------------------------------------------------------------------------

/** Starts an auto-renewing plan for the caller. Returns { id, amountPhp, planName, reference, email, name, creditDays }. */
create or replace function public.start_subscription(p_plan text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  st public.billing_settings;
  pl public.plans;
  who_email text;
  who_name text;
  new_id bigint;
  credit int;
begin
  if auth.uid() is null then raise exception 'Please log in again.'; end if;
  select * into st from public.billing_settings;
  if st.payment_mode <> 'automated' or not st.auto_renew_enabled then raise exception 'Auto-renew isn’t available right now.'; end if;

  select * into pl from public.plans where id = p_plan and active and kind = 'paid' and auto_renew;
  if pl.id is null or pl.price_php is null or pl.price_php < 1 then raise exception 'This plan can’t renew automatically.'; end if;
  if pl.id = 'student' and not exists (
    select 1 from public.student_verifications where user_id = auth.uid() and verified_at > now() - interval '1 year'
  ) then
    raise exception 'Confirm your school email first.';
  end if;

  -- A sign-up left unfinished is replaced; a live one is not.
  update public.subscriptions set status = 'expired', next_check_at = null
    where user_id = auth.uid() and status = 'pending';
  if exists (select 1 from public.subscriptions where user_id = auth.uid() and status in ('active', 'past_due')) then
    raise exception 'You already have auto-renew on. Manage it on the Plans page.';
  end if;

  select u.email, coalesce(nullif(p.first_name, ''), split_part(u.email, '@', 1))
    into who_email, who_name
    from auth.users u left join public.profiles p on p.id = u.id where u.id = auth.uid();
  if who_email is null then raise exception 'Add an email address to your account first.'; end if;

  credit := greatest(pl.duration_days, 31);
  insert into public.subscriptions (user_id, plan_id, amount_php, credit_days, customer_email, next_check_at)
    values (auth.uid(), pl.id, pl.price_php, credit, who_email, now() + interval '15 minutes')
    returning id into new_id;
  return jsonb_build_object(
    'id', new_id, 'amountPhp', pl.price_php, 'planName', pl.name, 'reference', 'CEEPA-S' || new_id,
    'email', who_email, 'name', who_name, 'creditDays', credit
  );
end;
$$;
revoke all on function public.start_subscription(text) from public, anon;
grant execute on function public.start_subscription(text) to authenticated;

/** Saves the HitPay recurring billing on a subscription (Worker, secret key). */
create or replace function public.attach_subscription(p_id bigint, p_ref text, p_url text)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.subscriptions set provider_ref = p_ref, checkout_url = left(p_url, 1000)
  where id = p_id and status = 'pending';
$$;

/**
 * Brings a subscription in line with what HitPay reports (Worker, secret key, after reading
 * GET /v1/recurring-billing/{id}). Credits each charge not yet credited, once.
 * p_status is HitPay's status (scheduled, active, canceled, inactive, paused, expired, ...).
 * Returns { id, userId, status, newCharges, proUntil? }.
 */
create or replace function public.sync_subscription(
  p_ref text, p_status text, p_times_charged int, p_amount numeric default null, p_currency text default 'PHP'
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  sub public.subscriptions;
  fresh int;
  i int;
  hp text := lower(coalesce(p_status, ''));
  next_status text;
  new_until timestamptz;
begin
  select * into sub from public.subscriptions where provider_ref = p_ref for update;
  if sub.id is null then return jsonb_build_object('status', 'unknown'); end if;

  fresh := greatest(coalesce(p_times_charged, 0) - sub.charges_credited, 0);
  if fresh > 0 and (upper(coalesce(p_currency, 'PHP')) <> 'PHP' or (p_amount is not null and p_amount < sub.amount_php)) then
    fresh := 0; -- not what we priced: leave it for a person to check
  end if;

  if fresh > 0 then
    for i in 1 .. fresh loop
      insert into public.payments (
        user_id, plan_id, amount_php, original_amount_php, discount_php, reference_no, payer_name,
        provider, status, days_granted, reviewed_at, paid_at, subscription_id, note
      ) values (
        sub.user_id, sub.plan_id, sub.amount_php, sub.amount_php, 0,
        'CEEPA-S' || sub.id || '-' || (sub.charges_credited + i), left(coalesce(sub.customer_email, 'Auto-renew'), 80),
        'hitpay', 'approved', sub.credit_days, now(), now(), sub.id, 'Auto-renew charge'
      );
    end loop;
    update public.profiles
      set pro_until = greatest(coalesce(pro_until, now()), now()) + make_interval(days => sub.credit_days * fresh)
      where id = sub.user_id
      returning pro_until into new_until;
  end if;

  next_status := case
    when hp in ('canceled', 'cancelled') then 'cancelled'
    when hp in ('expired', 'completed') then 'expired'
    -- Before the first charge, "inactive" just means not authorized yet.
    when hp in ('inactive', 'paused', 'failed') and sub.charges_credited + fresh > 0 then 'past_due'
    when sub.charges_credited + fresh > 0 then 'active'
    else sub.status
  end;
  -- A user who cancelled stays cancelled even if HitPay still says active for a moment.
  if sub.status = 'cancelled' then next_status := 'cancelled'; end if;

  update public.subscriptions set
    status = next_status,
    charges_credited = sub.charges_credited + fresh,
    activated_at = coalesce(activated_at, case when fresh > 0 then now() end),
    last_charge_at = case when fresh > 0 then now() else last_charge_at end,
    cancelled_at = case when next_status = 'cancelled' then coalesce(cancelled_at, now()) else cancelled_at end,
    next_check_at = case
      when next_status in ('cancelled', 'expired') then null
      when next_status = 'pending' then now() + interval '30 minutes'
      when next_status = 'past_due' then now() + interval '12 hours'
      -- Next look: a little after the next charge should have happened.
      when fresh > 0 then now() + make_interval(days => sub.credit_days - 1)
      else now() + interval '6 hours'
    end
  where id = sub.id;

  return jsonb_build_object('id', sub.id, 'userId', sub.user_id, 'status', next_status, 'newCharges', fresh, 'proUntil', new_until);
end;
$$;

/**
 * Every minute (Worker cron): expires abandoned checkouts and sign-ups, queues renewal
 * reminders, and returns up to p_limit subscriptions to re-check with HitPay.
 */
create or replace function public.billing_tick(p_limit int default 4)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  due jsonb;
  r record;
begin
  update public.payments set status = 'expired'
    where provider = 'hitpay' and status = 'pending' and created_at < now() - interval '3 hours';
  update public.subscriptions set status = 'expired', next_check_at = null
    where status = 'pending' and created_at < now() - interval '1 day';

  -- Reminder 3 days before each renewal.
  for r in
    select s.id, s.user_id, s.amount_php from public.subscriptions s
    where s.status = 'active' and s.last_charge_at is not null
      and s.last_charge_at + make_interval(days => s.credit_days - 4) <= now()
      and (s.reminded_at is null or s.reminded_at < s.last_charge_at)
    limit 20
  loop
    perform public.queue_account_push(r.user_id, 'Pro renews in a few days',
      format('Your auto-renew charges ₱%s soon. Turn it off on the Plans page any time.', r.amount_php), '/plans');
    update public.subscriptions set reminded_at = now() where id = r.id;
  end loop;

  with picked as (
    select id from public.subscriptions
    where status in ('pending', 'active', 'past_due') and provider_ref is not null and next_check_at <= now()
    order by next_check_at
    limit greatest(p_limit, 0)
    for update skip locked
  ), bumped as (
    update public.subscriptions s set next_check_at = now() + interval '1 hour'
    from picked where s.id = picked.id
    returning s.id, s.provider_ref
  )
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'ref', provider_ref)), '[]'::jsonb) into due from bumped;
  return due;
end;
$$;

-- ---------------------------------------------------------------------------
-- Refunds (admin, through the Worker). The Worker calls HitPay first for HitPay payments.
-- ---------------------------------------------------------------------------
create or replace function public.admin_refund_payment(p_id bigint, p_amount int, p_revoke boolean, p_admin uuid, p_note text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  pay public.payments;
  total int;
  new_until timestamptz;
begin
  select * into pay from public.payments where id = p_id for update;
  if pay.id is null then raise exception 'Payment not found'; end if;
  if pay.status <> 'approved' then raise exception 'Only approved payments can be refunded.'; end if;
  if p_amount is null or p_amount < 1 or pay.refunded_php + p_amount > pay.amount_php then
    raise exception 'Refund between ₱1 and ₱%.', pay.amount_php - pay.refunded_php;
  end if;
  total := pay.refunded_php + p_amount;

  update public.payments set
    refunded_php = total,
    refunded_at = now(),
    status = case when total >= amount_php then 'refunded' else 'approved' end,
    admin_note = coalesce(left(p_note, 300), admin_note),
    reviewed_by = p_admin
  where id = p_id;

  if p_revoke and pay.days_granted is not null and pay.user_id is not null then
    update public.profiles
      set pro_until = case when pro_until is null then null
                           else greatest(now(), pro_until - make_interval(days => pay.days_granted)) end
      where id = pay.user_id
      returning pro_until into new_until;
  end if;
  return jsonb_build_object('status', case when total >= pay.amount_php then 'refunded' else 'approved' end,
                            'refundedPhp', total, 'proUntil', new_until);
end;
$$;

-- ---------------------------------------------------------------------------
-- Revenue analytics (admin, through the Worker).
-- Money counts on paid_at; refunds count on refunded_at. p_bucket: 'day' | 'week' | 'month'.
-- ---------------------------------------------------------------------------
create or replace function public.admin_revenue(p_from timestamptz, p_to timestamptz, p_bucket text default 'day')
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  b text := case when p_bucket in ('day', 'week', 'month') then p_bucket else 'day' end;
  result jsonb;
begin
  with paid as (
    select p.*, pl.name as plan_name, pm.label as method_label, pc.code as promo
    from public.payments p
    left join public.plans pl on pl.id = p.plan_id
    left join public.payment_methods pm on pm.id = p.method_id
    left join public.promo_codes pc on pc.id = p.promo_code_id
    where p.status in ('approved', 'refunded') and p.paid_at >= p_from and p.paid_at < p_to
  ),
  refunds as (
    select * from public.payments where refunded_php > 0 and refunded_at >= p_from and refunded_at < p_to
  ),
  checkouts as (
    select * from public.payments where provider = 'hitpay' and subscription_id is null and created_at >= p_from and created_at < p_to
  ),
  series as (
    select gs as bucket
    from generate_series(
      date_trunc(b, p_from at time zone 'Asia/Manila'),
      date_trunc(b, (p_to - interval '1 second') at time zone 'Asia/Manila'),
      ('1 ' || b)::interval
    ) gs
  )
  select jsonb_build_object(
    'from', p_from, 'to', p_to, 'bucket', b,
    'totals', jsonb_build_object(
      'grossPhp', coalesce((select sum(amount_php) from paid), 0),
      'refundsPhp', coalesce((select sum(refunded_php) from refunds), 0),
      'feesPhp', coalesce((select sum(fee_php) from paid), 0),
      'discountsPhp', coalesce((select sum(discount_php) from paid), 0),
      'paidCount', (select count(*) from paid where amount_php > 0),
      'freePromoCount', (select count(*) from paid where amount_php = 0),
      'payingUsers', (select count(distinct user_id) from paid where amount_php > 0),
      'newPayingUsers', (
        select count(distinct p.user_id) from paid p
        where p.amount_php > 0 and not exists (
          select 1 from public.payments o
          where o.user_id = p.user_id and o.status in ('approved', 'refunded') and o.amount_php > 0 and o.paid_at < p_from
        )
      ),
      'renewalsCount', (select count(*) from paid where subscription_id is not null),
      'pendingCount', (select count(*) from public.payments where status = 'pending' and provider = 'manual'),
      'pendingPhp', coalesce((select sum(amount_php) from public.payments where status = 'pending' and provider = 'manual'), 0),
      'checkoutsStarted', (select count(*) from checkouts),
      'checkoutsPaid', (select count(*) from checkouts where status in ('approved', 'refunded')),
      'activeSubscriptions', (select count(*) from public.subscriptions where status = 'active'),
      'pastDueSubscriptions', (select count(*) from public.subscriptions where status = 'past_due'),
      'mrrPhp', coalesce((select sum(amount_php) from public.subscriptions where status = 'active'), 0),
      'cancelledSubscriptions', (select count(*) from public.subscriptions where cancelled_at >= p_from and cancelled_at < p_to),
      'activePro', (select count(*) from public.profiles where pro_until > now())
    ),
    'lifetime', jsonb_build_object(
      'grossPhp', coalesce((select sum(amount_php) from public.payments where status in ('approved', 'refunded')), 0),
      'refundsPhp', coalesce((select sum(refunded_php) from public.payments), 0),
      'feesPhp', coalesce((select sum(fee_php) from public.payments where status in ('approved', 'refunded')), 0),
      'paidCount', (select count(*) from public.payments where status in ('approved', 'refunded') and amount_php > 0)
    ),
    'series', coalesce((
      select jsonb_agg(jsonb_build_object(
        'bucket', to_char(s.bucket, 'YYYY-MM-DD'),
        'grossPhp', coalesce((select sum(amount_php) from paid where date_trunc(b, paid_at at time zone 'Asia/Manila') = s.bucket), 0),
        'refundsPhp', coalesce((select sum(refunded_php) from refunds where date_trunc(b, refunded_at at time zone 'Asia/Manila') = s.bucket), 0),
        'feesPhp', coalesce((select sum(fee_php) from paid where date_trunc(b, paid_at at time zone 'Asia/Manila') = s.bucket), 0),
        'count', (select count(*) from paid where amount_php > 0 and date_trunc(b, paid_at at time zone 'Asia/Manila') = s.bucket)
      ) order by s.bucket)
      from series s
    ), '[]'::jsonb),
    'byPlan', coalesce((
      select jsonb_agg(x order by (x ->> 'grossPhp')::int desc) from (
        select jsonb_build_object('planId', plan_id, 'planName', max(plan_name), 'count', count(*), 'grossPhp', sum(amount_php)) x
        from paid where amount_php > 0 group by plan_id
      ) t
    ), '[]'::jsonb),
    'byProvider', coalesce((
      select jsonb_agg(x) from (
        select jsonb_build_object('provider', provider, 'count', count(*), 'grossPhp', sum(amount_php), 'feesPhp', coalesce(sum(fee_php), 0)) x
        from paid where amount_php > 0 group by provider
      ) t
    ), '[]'::jsonb),
    'byMethod', coalesce((
      select jsonb_agg(x order by (x ->> 'grossPhp')::int desc) from (
        select jsonb_build_object('method', m, 'count', count(*), 'grossPhp', sum(amount_php)) x
        from (select coalesce(payment_type, method_label, case when subscription_id is not null then 'auto-renew' else provider end) m, amount_php from paid where amount_php > 0) q
        group by m
      ) t
    ), '[]'::jsonb),
    'byPromo', coalesce((
      select jsonb_agg(x order by (x ->> 'uses')::int desc) from (
        select jsonb_build_object('code', promo, 'uses', count(*), 'grossPhp', sum(amount_php), 'discountPhp', sum(discount_php)) x
        from paid where promo is not null group by promo
      ) t
    ), '[]'::jsonb)
  ) into result;
  return result;
end;
$$;

revoke all on function
  public.attach_checkout(bigint, text, text),
  public.confirm_hitpay_payment(text, text, numeric, text, text, numeric),
  public.attach_subscription(bigint, text, text),
  public.sync_subscription(text, text, int, numeric, text),
  public.billing_tick(int),
  public.admin_refund_payment(bigint, int, boolean, uuid, text),
  public.admin_revenue(timestamptz, timestamptz, text)
from public, anon, authenticated;
grant execute on function
  public.attach_checkout(bigint, text, text),
  public.confirm_hitpay_payment(text, text, numeric, text, text, numeric),
  public.attach_subscription(bigint, text, text),
  public.sync_subscription(text, text, int, numeric, text),
  public.billing_tick(int),
  public.admin_refund_payment(bigint, int, boolean, uuid, text),
  public.admin_revenue(timestamptz, timestamptz, text)
to service_role;
