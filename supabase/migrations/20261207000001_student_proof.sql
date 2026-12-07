-- Allow student plan checkout with either a confirmed school email or an uploaded school ID / enrollment proof.
-- Run after 20261207000000_student_plan.sql.

alter table public.payments add column if not exists student_proof text;

-- Update the default feature bullet if it still has the email-only wording.
update public.plans
set features = array_replace(features, 'Needs a school email (.edu.ph or .edu)', 'Needs a school email or student ID')
where id = 'student';

drop function if exists public.submit_payment(text, bigint, text, text, text, text);

/** Records a payment for review, pricing it on the server. Raises with a user-facing message on bad input. */
create or replace function public.submit_payment(
  p_plan text, p_method bigint, p_reference text, p_payer text,
  p_note text default null, p_code text default null, p_student_proof text default null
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
  proof text := nullif(trim(coalesce(p_student_proof, '')), '');
  new_id bigint;
begin
  if auth.uid() is null then raise exception 'Please log in again.'; end if;
  q := public.quote_plan(p_plan, p_code);
  if not (q ->> 'ok')::boolean then raise exception '%', q ->> 'error'; end if;

  if q ->> 'planId' <> 'student' then
    proof := null;
  elsif proof is not null then
    if proof !~ '^data:image/(png|jpeg|webp);base64,' or char_length(proof) > 700000 then
      raise exception 'Upload your school ID as a PNG, JPG, or WebP image under 500 KB.';
    end if;
  end if;

  -- The student plan needs either a school email confirmed in the last year or an uploaded school ID / enrollment proof.
  if q ->> 'planId' = 'student' and proof is null and not exists (
    select 1 from public.student_verifications where user_id = auth.uid() and verified_at > now() - interval '1 year'
  ) then
    raise exception 'Confirm your school email or upload your school ID first.';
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
    insert into public.payments (user_id, plan_id, method_id, amount_php, original_amount_php, discount_php, promo_code_id, reference_no, payer_name, note, student_proof)
    values (
      auth.uid(), q ->> 'planId', p_method, (q ->> 'finalPhp')::int, (q ->> 'originalPhp')::int, (q ->> 'discountPhp')::int,
      (q ->> 'promoId')::bigint, ref, payer, nullif(left(trim(coalesce(p_note, '')), 300), ''), proof
    )
    returning id into new_id;
  exception when unique_violation then
    raise exception 'You already have a payment waiting for review. We’ll check it soon.';
  end;
  return jsonb_build_object('id', new_id, 'finalPhp', (q ->> 'finalPhp')::int);
end;
$$;

revoke all on function public.submit_payment(text, bigint, text, text, text, text, text) from public, anon;
grant execute on function public.submit_payment(text, bigint, text, text, text, text, text) to authenticated;
