-- CEEPA promo codes: percentage or fixed-peso discounts on paid plans.
-- Run after 20261201000001_billing.sql.
--
-- Admins create codes in the dashboard. A user enters one at checkout; the server
-- works out the discounted price (the browser never sends an amount). A code is
-- "used" by a pending or approved payment; a rejected payment frees the use again.
-- Payments now go through submit_payment(), so users can no longer insert payment
-- rows directly.

create table if not exists public.promo_codes (
  id             bigint generated always as identity primary key,
  code           text not null unique check (code ~ '^[A-Z0-9-]{3,30}$'),
  kind           text not null check (kind in ('percent', 'fixed')),
  -- percent: 1-100 (% off). fixed: pesos off.
  value          int not null check (value >= 1),
  -- Paid plans the code works on; null = every paid plan.
  plan_ids       text[],
  -- Total uses across everyone; null = unlimited.
  max_uses       int check (max_uses >= 1),
  per_user_limit int not null default 1 check (per_user_limit >= 1),
  starts_at      timestamptz,
  ends_at        timestamptz,
  active         boolean not null default true,
  note           text check (char_length(note) <= 200),
  created_at     timestamptz not null default now(),
  created_by     uuid references auth.users (id) on delete set null,
  check (kind <> 'percent' or value <= 100),
  check (ends_at is null or starts_at is null or ends_at > starts_at)
);
alter table public.promo_codes enable row level security;
-- No policies: users reach codes only through the functions below.
revoke all on table public.promo_codes from anon, authenticated;
grant all on table public.promo_codes to service_role;

alter table public.payments
  add column if not exists promo_code_id       bigint references public.promo_codes (id) on delete set null,
  add column if not exists original_amount_php int,
  add column if not exists discount_php        int not null default 0;
create index if not exists payments_promo_idx on public.payments (promo_code_id) where promo_code_id is not null;

-- A fully discounted plan costs ₱0: allow it (there is nothing to verify but the code).
alter table public.payments drop constraint if exists payments_amount_php_check;
alter table public.payments add constraint payments_amount_php_check check (amount_php between 0 and 1000000);

/**
 * Prices a plan for the caller with an optional code. Never raises; returns
 * { ok, error?, planId, originalPhp, discountPhp, finalPhp, code?, kind?, value?, promoId? }.
 */
create or replace function public.quote_plan(p_plan text, p_code text default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  pl public.plans;
  pc public.promo_codes;
  v_code text := upper(trim(coalesce(p_code, '')));
  used int;
  mine int;
  discount int;
begin
  select * into pl from public.plans where id = p_plan and active and kind = 'paid';
  if pl.id is null or pl.price_php is null then
    return jsonb_build_object('ok', false, 'error', 'Pick a plan.');
  end if;
  if v_code = '' then
    return jsonb_build_object('ok', true, 'planId', pl.id, 'originalPhp', pl.price_php, 'discountPhp', 0, 'finalPhp', pl.price_php);
  end if;

  select * into pc from public.promo_codes where promo_codes.code = v_code;
  if pc.id is null or not pc.active then
    return jsonb_build_object('ok', false, 'error', 'That promo code isn’t valid.');
  end if;
  if pc.starts_at is not null and now() < pc.starts_at then
    return jsonb_build_object('ok', false, 'error', 'That promo code isn’t active yet.');
  end if;
  if pc.ends_at is not null and now() >= pc.ends_at then
    return jsonb_build_object('ok', false, 'error', 'That promo code has expired.');
  end if;
  if pc.plan_ids is not null and not (pl.id = any (pc.plan_ids)) then
    return jsonb_build_object('ok', false, 'error', 'That promo code doesn’t work on this plan.');
  end if;

  select count(*) into used from public.payments where promo_code_id = pc.id and status in ('pending', 'approved');
  if pc.max_uses is not null and used >= pc.max_uses then
    return jsonb_build_object('ok', false, 'error', 'That promo code has been used up.');
  end if;
  select count(*) into mine from public.payments
    where promo_code_id = pc.id and user_id = auth.uid() and status in ('pending', 'approved');
  if mine >= pc.per_user_limit then
    return jsonb_build_object('ok', false, 'error', 'You’ve already used this promo code.');
  end if;

  discount := case when pc.kind = 'percent' then round(pl.price_php * pc.value / 100.0)::int else pc.value end;
  discount := least(discount, pl.price_php);
  return jsonb_build_object(
    'ok', true, 'planId', pl.id, 'originalPhp', pl.price_php, 'discountPhp', discount,
    'finalPhp', pl.price_php - discount, 'code', pc.code, 'kind', pc.kind, 'value', pc.value, 'promoId', pc.id
  );
end;
$$;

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

-- Payments are created only through submit_payment now.
drop policy if exists "Submit own payments" on public.payments;
revoke insert on table public.payments from authenticated;

revoke all on function public.quote_plan(text, text), public.submit_payment(text, bigint, text, text, text, text) from public, anon;
grant execute on function public.quote_plan(text, text), public.submit_payment(text, bigint, text, text, text, text) to authenticated;
