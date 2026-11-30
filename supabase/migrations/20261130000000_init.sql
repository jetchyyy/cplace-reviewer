-- CEEPA initial schema.
-- Run once in the Supabase dashboard (SQL Editor) or with `supabase db push`.

-- ---------------------------------------------------------------------------
-- Profiles: one row per user, filled from the sign-up onboarding answers.
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id              uuid primary key references auth.users (id) on delete cascade,
  first_name      text not null default '' check (char_length(first_name) <= 60),
  status          text check (status in ('student', 'first-taker', 'retaker', 'working')),
  year_level      smallint check (year_level between 1 and 5),
  target_exam     text check (target_exam ~ '^(\d{4}-\d{2}|later|unsure)$'),
  focus_subjects  text[] not null default '{}'
                  check (focus_subjects <@ array['FAR','AFAR','AUD','TAX','RFBT','MAS']),
  daily_questions smallint not null default 30 check (daily_questions between 1 and 500),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Read own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "Insert own profile" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);
create policy "Update own profile" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- ---------------------------------------------------------------------------
-- User state: the app's saved progress, one JSON document per key
-- (stats, mistakes, quiz history, flashcard schedule, game progress, settings).
-- The app keeps a copy on the device and syncs it here.
-- ---------------------------------------------------------------------------
create table if not exists public.user_state (
  user_id    uuid not null references auth.users (id) on delete cascade,
  key        text not null check (key ~ '^cpa-[a-z0-9-]{1,60}$'),
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, key),
  -- Guard against runaway documents (about 1 MB each).
  constraint user_state_size check (pg_column_size(data) < 1048576)
);

alter table public.user_state enable row level security;

create policy "Read own state" on public.user_state
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Insert own state" on public.user_state
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Update own state" on public.user_state
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Delete own state" on public.user_state
  for delete to authenticated using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- Keep updated_at current.
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();
create trigger user_state_touch before update on public.user_state
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Create the profile when an account is created. Email sign-up passes the
-- onboarding answers as user metadata; Google sign-in passes the name only
-- (the app then saves the answers itself).
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into public.profiles (id, first_name, status, year_level, target_exam, focus_subjects, daily_questions)
  values (
    new.id,
    left(coalesce(meta ->> 'first_name', split_part(meta ->> 'full_name', ' ', 1), meta ->> 'name', ''), 60),
    case when meta ->> 'status' in ('student', 'first-taker', 'retaker', 'working') then meta ->> 'status' end,
    case when (meta ->> 'year_level') ~ '^[1-5]$' then (meta ->> 'year_level')::smallint end,
    case when (meta ->> 'target_exam') ~ '^(\d{4}-\d{2}|later|unsure)$' then meta ->> 'target_exam' end,
    coalesce(
      array(
        select s from jsonb_array_elements_text(coalesce(meta -> 'focus_subjects', '[]'::jsonb)) as s
        where s in ('FAR', 'AFAR', 'AUD', 'TAX', 'RFBT', 'MAS')
      ),
      '{}'
    ),
    case when (meta ->> 'daily_questions') ~ '^\d{1,3}$' and (meta ->> 'daily_questions')::int between 1 and 500
         then (meta ->> 'daily_questions')::smallint else 30 end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
