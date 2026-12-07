-- CEEPA student plan: full Pro at a lower price for enrolled students.
-- Run after 20261205000001_leaderboard.sql.
--
-- Checkout asks for the school and student number; an admin checks them with the
-- payment before approving. Price, days and wording can be edited in the admin dashboard.

insert into public.plans (id, name, kind, price_php, compare_php, duration_days, period_label, tagline, features, highlight, sort) values
  ('student', 'Pro Student', 'paid', 99, 199, 30, 'per 30 days', 'Full Pro at half the price while you’re in school.',
   array['Everything in Pro Monthly', 'For currently enrolled students', 'Just your school and student number, no ID upload',
         'Pay once, no auto-renewal'], false, 15)
on conflict (id) do nothing;

alter table public.payments
  add column if not exists school_name text check (char_length(school_name) between 2 and 120),
  add column if not exists student_no  text check (char_length(student_no) between 3 and 30);

-- Deleting an account keeps the payment record (tax), but not the student details.
create or replace function public.clear_student_details()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.school_name := null;
  new.student_no := null;
  return new;
end;
$$;
drop trigger if exists payments_clear_student on public.payments;
create trigger payments_clear_student before update of user_id on public.payments
  for each row when (new.user_id is null) execute function public.clear_student_details();

-- Replaced, not overloaded: two versions would make calls without the new arguments ambiguous.
drop function if exists public.submit_payment(text, bigint, text, text, text, text);

/** Records a payment for review, pricing it on the server. Raises with a user-facing message on bad input. */
create or replace function public.submit_payment(
  p_plan text, p_method bigint, p_reference text, p_payer text, p_note text default null, p_code text default null,
  p_school text default null, p_student_no text default null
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
  school text := trim(coalesce(p_school, ''));
  student text := trim(coalesce(p_student_no, ''));
  new_id bigint;
begin
  if auth.uid() is null then raise exception 'Please log in again.'; end if;
  q := public.quote_plan(p_plan, p_code);
  if not (q ->> 'ok')::boolean then raise exception '%', q ->> 'error'; end if;

  -- The student plan needs proof of enrollment, even when a promo code makes it free.
  if q ->> 'planId' = 'student' then
    if char_length(school) not between 2 and 120 then raise exception 'Enter the name of your school.'; end if;
    if char_length(student) not between 3 and 30 then raise exception 'Enter your student number.'; end if;
  else
    school := '';
    student := '';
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
    insert into public.payments (user_id, plan_id, method_id, amount_php, original_amount_php, discount_php, promo_code_id, reference_no, payer_name, note, school_name, student_no)
    values (
      auth.uid(), q ->> 'planId', p_method, (q ->> 'finalPhp')::int, (q ->> 'originalPhp')::int, (q ->> 'discountPhp')::int,
      (q ->> 'promoId')::bigint, ref, payer, nullif(left(trim(coalesce(p_note, '')), 300), ''),
      nullif(school, ''), nullif(student, '')
    )
    returning id into new_id;
  exception when unique_violation then
    raise exception 'You already have a payment waiting for review. We’ll check it soon.';
  end;
  return jsonb_build_object('id', new_id, 'finalPhp', (q ->> 'finalPhp')::int);
end;
$$;

revoke all on function public.submit_payment(text, bigint, text, text, text, text, text, text) from public, anon;
grant execute on function public.submit_payment(text, bigint, text, text, text, text, text, text) to authenticated;
