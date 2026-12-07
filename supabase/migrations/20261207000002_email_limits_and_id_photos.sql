-- Run after 20261207000001_student_proof.sql.

-- ---------------------------------------------------------------------------
-- 1. School ID photos: kept only while the payment waits for review. Deleted as
--    soon as it is approved or rejected, or the account is deleted.
-- ---------------------------------------------------------------------------
create or replace function public.drop_student_proof()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.student_proof := null;
  return new;
end;
$$;
drop trigger if exists payments_drop_student_proof on public.payments;
create trigger payments_drop_student_proof before insert or update on public.payments
  for each row when (new.student_proof is not null and (new.status <> 'pending' or new.user_id is null))
  execute function public.drop_student_proof();

-- Photos already kept past that point.
update public.payments set student_proof = null
where student_proof is not null and (status <> 'pending' or user_id is null);

-- ---------------------------------------------------------------------------
-- 2. Limits on account emails (confirm, login code, password reset), so nobody can
--    flood an inbox or use up the sending quota: one per 30 seconds and 10 a day
--    per address. Rows are deleted after a day.
-- ---------------------------------------------------------------------------
create table if not exists public.email_sends (
  email        text primary key,
  sends        int not null default 1,
  window_start timestamptz not null default now(),
  sent_at      timestamptz not null default now()
);
alter table public.email_sends enable row level security;
revoke all on table public.email_sends from anon, authenticated;
grant all on table public.email_sends to service_role;

/** Counts one email to this address. False when it has had too many. */
create or replace function public.claim_email_send(p_email text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.email_sends where window_start < now() - interval '1 day';
  insert into public.email_sends as s (email) values (lower(p_email))
  on conflict (email) do update set sends = s.sends + 1, sent_at = now()
    where s.sends < 10 and s.sent_at < now() - interval '30 seconds';
  return found;
end;
$$;
revoke all on function public.claim_email_send(text) from public, anon, authenticated;
grant execute on function public.claim_email_send(text) to service_role;
