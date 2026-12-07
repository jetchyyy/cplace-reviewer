-- CEEPA student plan: full Pro at a lower price for students with a school email.
-- Run after 20261205000001_leaderboard.sql.
--
-- Before paying, a student enters their school email and the 6-digit code we send
-- there. That lasts a year, and one school email works on one account. Price, days
-- and wording can be edited in the admin dashboard.

insert into public.plans (id, name, kind, price_php, compare_php, duration_days, period_label, tagline, features, highlight, sort) values
  ('student', 'Pro Student', 'paid', 99, 199, 30, 'per 30 days', 'Full Pro at half the price while you’re in school.',
   array['Everything in Pro Monthly', 'For currently enrolled students', 'Needs a school email (.edu.ph or .edu)',
         'Pay once, no auto-renewal'], false, 15)
on conflict (id) do nothing;

create table if not exists public.student_verifications (
  user_id       uuid primary key references auth.users (id) on delete cascade,
  -- The confirmed school email (lowercase).
  school_email  text unique,
  verified_at   timestamptz,
  -- The code being confirmed, if any.
  pending_email text,
  code          text,
  expires_at    timestamptz,
  attempts      int not null default 0,
  -- Codes sent in the 24 hours from window_start.
  sends         int not null default 0,
  window_start  timestamptz not null default now(),
  sent_at       timestamptz
);
alter table public.student_verifications enable row level security;
-- No policies: only the Worker (secret key) and the functions here touch this table.
revoke all on table public.student_verifications from anon, authenticated;
grant all on table public.student_verifications to service_role;

/** Saves a new code for the Worker to email. Returns { ok, error? }. Limits: one a minute, five a day. */
create or replace function public.start_student_verification(p_user uuid, p_email text, p_code text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.student_verifications;
begin
  if exists (select 1 from public.student_verifications where school_email = p_email and user_id <> p_user) then
    return jsonb_build_object('ok', false, 'error', 'That school email is already used on another account.');
  end if;
  insert into public.student_verifications (user_id) values (p_user) on conflict do nothing;
  select * into v from public.student_verifications where user_id = p_user for update;
  if v.sent_at > now() - interval '1 minute' then
    return jsonb_build_object('ok', false, 'error', 'We just sent a code. Wait a minute before asking for another.');
  end if;
  if v.window_start <= now() - interval '1 day' then
    v.sends := 0;
    v.window_start := now();
  end if;
  if v.sends >= 5 then
    return jsonb_build_object('ok', false, 'error', 'Too many codes today. Try again tomorrow.');
  end if;
  update public.student_verifications
    set pending_email = p_email, code = p_code, expires_at = now() + interval '15 minutes', attempts = 0,
        sends = v.sends + 1, window_start = v.window_start, sent_at = now()
    where user_id = p_user;
  return jsonb_build_object('ok', true);
end;
$$;

/** Checks a code. Returns { ok, email?, error? } instead of raising, so wrong tries are still counted. */
create or replace function public.confirm_student_verification(p_user uuid, p_code text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.student_verifications;
begin
  select * into v from public.student_verifications where user_id = p_user for update;
  if v.code is null or v.expires_at < now() or v.attempts >= 5 then
    return jsonb_build_object('ok', false, 'error', 'That code has expired. Ask for a new one.');
  end if;
  if v.code <> p_code then
    update public.student_verifications set attempts = attempts + 1 where user_id = p_user;
    return jsonb_build_object('ok', false, 'error', 'That code isn’t right. Check the email and try again.');
  end if;
  update public.student_verifications
    set school_email = pending_email, verified_at = now(), pending_email = null, code = null, expires_at = null
    where user_id = p_user;
  return jsonb_build_object('ok', true, 'email', v.pending_email);
exception when unique_violation then
  return jsonb_build_object('ok', false, 'error', 'That school email is already used on another account.');
end;
$$;

revoke all on function public.start_student_verification(uuid, text, text), public.confirm_student_verification(uuid, text) from public, anon, authenticated;
grant execute on function public.start_student_verification(uuid, text, text), public.confirm_student_verification(uuid, text) to service_role;

-- Left by an earlier draft of this migration, if it was ever run.
drop function if exists public.submit_payment(text, bigint, text, text, text, text, text, text);

/** Records a payment for review, pricing it on the server. Raises with a user-facing message on bad input. */
create or replace function public.submit_payment(
  p_plan text, p_method bigint, p_reference text, p_payer text, p_note text default null, p_code text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  q jsonb;
  ref text := trim(coalesce(p_reference, ''));
  payer text := trim(coalesce(p_payer, ''));
  new_id bigint;
begin
  if auth.uid() is null then raise exception 'Please log in again.'; end if;
  q := public.quote_plan(p_plan, p_code);
  if not (q ->> 'ok')::boolean then raise exception '%', q ->> 'error'; end if;

  -- The student plan needs a school email confirmed in the last year, even when a promo code makes it free.
  if q ->> 'planId' = 'student' and not exists (
    select 1 from public.student_verifications where user_id = auth.uid() and verified_at > now() - interval '1 year'
  ) then
    raise exception 'Confirm your school email first.';
  end if;

  -- A free (100% off) plan needs no payment details.
  if (q ->> 'finalPhp')::int = 0 then
    -- Unique per payment, so approving many free-promo payments never collides on reference number.
    ref := 'PROMO-' || (q ->> 'code') || '-' || left(replace(gen_random_uuid()::text, '-', ''), 8);
    payer := coalesce(nullif(payer, ''), 'Promo code');
    p_method := null;
  else
    if char_length(ref) < 4 or char_length(ref) > 60 then raise exception 'Enter the reference number from your receipt.'; end if;
    if payer = '' or char_length(payer) > 80 then raise exception 'Enter the name on the account you paid from.'; end if;
    if not exists (select 1 from public.payment_methods where id = p_method and active) then raise exception 'Pick how you paid.'; end if;
  end if;

  begin
    insert into public.payments (user_id, plan_id, method_id, amount_php, original_amount_php, discount_php, promo_code_id, reference_no, payer_name, note)
    values (
      auth.uid(), q ->> 'planId', p_method, (q ->> 'finalPhp')::int, (q ->> 'originalPhp')::int, (q ->> 'discountPhp')::int,
      (q ->> 'promoId')::bigint, ref, payer, nullif(left(trim(coalesce(p_note, '')), 300), '')
    )
    returning id into new_id;
  exception when unique_violation then
    raise exception 'You already have a payment waiting for review. We’ll check it soon.';
  end;
  return jsonb_build_object('id', new_id, 'finalPhp', (q ->> 'finalPhp')::int);
end;
$$;
