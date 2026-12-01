-- Keep payment records when an account is deleted (tax and accounting records),
-- unlinked from the deleted account instead of deleted with it.
-- Partner inquiries can also come from visitors without an account (landing page).
-- Run after 20261202000000_promo_codes.sql.

alter table public.payments alter column user_id drop not null;
alter table public.payments drop constraint if exists payments_user_id_fkey;
alter table public.payments
  add constraint payments_user_id_fkey foreign key (user_id) references auth.users (id) on delete set null;
