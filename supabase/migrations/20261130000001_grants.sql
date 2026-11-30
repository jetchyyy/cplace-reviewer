-- Table privileges for signed-in users. Some Supabase projects do not grant
-- these automatically on new tables. Row-level security (in the first migration)
-- still limits every user to their own rows. Logged-out visitors (anon) get nothing.

grant usage on schema public to authenticated;

grant select, insert, update on table public.profiles to authenticated;
grant select, insert, update, delete on table public.user_state to authenticated;

revoke all on table public.profiles from anon;
revoke all on table public.user_state from anon;
