-- CEEPA admin dashboard, question reports, feedback, announcements, audit log.
-- Run after 20261130000000_init.sql and 20261130000001_grants.sql.
--
-- Make yourself the first admin afterwards (replace the email):
--   update public.profiles set role = 'admin'
--   where id = (select id from auth.users where email = 'you@example.com');

-- ---------------------------------------------------------------------------
-- Profiles: role, suspension, activity, terms acceptance
-- ---------------------------------------------------------------------------
alter table public.profiles
  add column if not exists role text not null default 'user' check (role in ('user', 'viewer', 'admin')),
  add column if not exists suspended boolean not null default false,
  add column if not exists last_active_at timestamptz,
  add column if not exists terms_accepted_at timestamptz;

-- Users may change only their own onboarding answers (never role, suspension or activity).
revoke insert, update on table public.profiles from authenticated;
grant insert (id, first_name, status, year_level, target_exam, focus_subjects, daily_questions, terms_accepted_at)
  on table public.profiles to authenticated;
grant update (first_name, status, year_level, target_exam, focus_subjects, daily_questions, terms_accepted_at)
  on table public.profiles to authenticated;

-- Profile trigger: also record when the Terms were accepted at sign-up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into public.profiles (id, first_name, status, year_level, target_exam, focus_subjects, daily_questions, terms_accepted_at)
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
         then (meta ->> 'daily_questions')::smallint else 30 end,
    case when (meta ->> 'terms_accepted') = 'true' then now() end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Last active: set by the app on load and sync (at most every 10 minutes).
create or replace function public.touch_last_active()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.profiles set last_active_at = now()
  where id = auth.uid() and (last_active_at is null or last_active_at < now() - interval '10 minutes');
$$;
revoke all on function public.touch_last_active() from public, anon;
grant execute on function public.touch_last_active() to authenticated;

-- ---------------------------------------------------------------------------
-- Question reports ("Report a problem" under a question)
-- ---------------------------------------------------------------------------
create table if not exists public.question_reports (
  id          bigint generated always as identity primary key,
  user_id     uuid references auth.users (id) on delete set null,
  question_id text not null check (question_id ~ '^[a-z]{2,4}-[0-9a-z-]{1,40}$'),
  reason      text not null check (reason in ('wrong-answer', 'unclear', 'outdated', 'typo', 'other')),
  note        text check (char_length(note) <= 500),
  status      text not null default 'open' check (status in ('open', 'resolved', 'dismissed')),
  created_at  timestamptz not null default now(),
  resolved_at timestamptz,
  resolved_by uuid references auth.users (id) on delete set null
);
create index if not exists question_reports_status_idx on public.question_reports (status, created_at desc);
alter table public.question_reports enable row level security;
create policy "Users file reports as themselves" on public.question_reports
  for insert to authenticated with check ((select auth.uid()) = user_id);
grant insert (user_id, question_id, reason, note) on table public.question_reports to authenticated;

-- ---------------------------------------------------------------------------
-- Feedback and testimonials
-- ---------------------------------------------------------------------------
create table if not exists public.feedback (
  id                bigint generated always as identity primary key,
  user_id           uuid references auth.users (id) on delete cascade,
  rating            smallint check (rating between 1 and 5),
  message           text not null check (char_length(message) between 1 and 1000),
  allow_testimonial boolean not null default false,
  display_name      text check (char_length(display_name) <= 40),
  display_role      text check (char_length(display_role) <= 60),
  status            text not null default 'new' check (status in ('new', 'reviewed', 'approved', 'hidden')),
  created_at        timestamptz not null default now()
);
create index if not exists feedback_status_idx on public.feedback (status, created_at desc);
alter table public.feedback enable row level security;
create policy "Users send feedback as themselves" on public.feedback
  for insert to authenticated with check ((select auth.uid()) = user_id);
grant insert (user_id, rating, message, allow_testimonial, display_name, display_role) on table public.feedback to authenticated;

-- ---------------------------------------------------------------------------
-- Announcements (banner inside the app)
-- ---------------------------------------------------------------------------
create table if not exists public.announcements (
  id         bigint generated always as identity primary key,
  message    text not null check (char_length(message) between 1 and 280),
  link_url   text check (link_url ~ '^(https://|/)'),
  link_label text check (char_length(link_label) <= 40),
  tone       text not null default 'info' check (tone in ('info', 'success', 'warning')),
  active     boolean not null default true,
  starts_at  timestamptz not null default now(),
  ends_at    timestamptz,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null
);
alter table public.announcements enable row level security;
create policy "Signed-in users see live announcements" on public.announcements
  for select to authenticated
  using (active and starts_at <= now() and (ends_at is null or ends_at > now()));
grant select on table public.announcements to authenticated;

-- ---------------------------------------------------------------------------
-- Audit log (admin actions). Only the Worker's secret key can read or write it.
-- ---------------------------------------------------------------------------
create table if not exists public.audit_log (
  id          bigint generated always as identity primary key,
  actor_id    uuid references auth.users (id) on delete set null,
  actor_email text,
  action      text not null,
  target      text,
  details     jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index if not exists audit_log_created_idx on public.audit_log (created_at desc);
alter table public.audit_log enable row level security;

revoke all on table public.question_reports, public.feedback, public.announcements, public.audit_log from anon;

-- ---------------------------------------------------------------------------
-- Admin reporting functions. Callable only with the secret (service_role) key,
-- which lives on the Worker; the Worker checks the caller is an admin first.
-- ---------------------------------------------------------------------------
create or replace function public._num(j jsonb)
returns numeric
language sql
immutable
set search_path = ''
as $$ select case when jsonb_typeof(j) = 'number' then (j #>> '{}')::numeric else 0 end $$;

create or replace function public.admin_overview()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with u as (
    select au.id, au.created_at, coalesce(au.raw_app_meta_data ->> 'provider', 'email') as provider,
           p.status, p.target_exam, p.focus_subjects, p.last_active_at
    from auth.users au left join public.profiles p on p.id = au.id
  ),
  stats as (
    select public._num(data -> 'totalQuestionsAttempted') as answered, public._num(data -> 'totalCorrectQuestions') as correct
    from public.user_state where key = 'cpa-user-stats'
  ),
  days as (select generate_series(current_date - 29, current_date, interval '1 day')::date as d),
  activity as (
    select (e ->> 'date')::date as d, sum(public._num(e -> 'questionsSolved')) as q, count(distinct s.user_id) as people
    from public.user_state s, jsonb_array_elements(case when jsonb_typeof(s.data) = 'array' then s.data else '[]'::jsonb end) e
    where s.key = 'cpa-daily-activity' and (e ->> 'date') ~ '^\d{4}-\d{2}-\d{2}$' and (e ->> 'date')::date >= current_date - 29
    group by 1
  )
  select jsonb_build_object(
    'users', (select count(*) from u),
    'newToday', (select count(*) from u where created_at >= current_date),
    'new7', (select count(*) from u where created_at >= now() - interval '7 days'),
    'new30', (select count(*) from u where created_at >= now() - interval '30 days'),
    'active1', (select count(*) from u where last_active_at >= now() - interval '1 day'),
    'active7', (select count(*) from u where last_active_at >= now() - interval '7 days'),
    'active30', (select count(*) from u where last_active_at >= now() - interval '30 days'),
    'answered', (select coalesce(sum(answered), 0) from stats),
    'correct', (select coalesce(sum(correct), 0) from stats),
    'byProvider', (select coalesce(jsonb_object_agg(provider, n), '{}') from (select provider, count(*) n from u group by 1) x),
    'byStatus', (select coalesce(jsonb_object_agg(coalesce(status, 'unanswered'), n), '{}') from (select status, count(*) n from u group by 1) x),
    'byExam', (select coalesce(jsonb_object_agg(target_exam, n), '{}') from (select target_exam, count(*) n from u where target_exam is not null group by 1) x),
    'focus', (select coalesce(jsonb_object_agg(s, n), '{}') from (select s, count(*) n from u, unnest(focus_subjects) s group by 1) x),
    'openReports', (select count(*) from public.question_reports where status = 'open'),
    'newFeedback', (select count(*) from public.feedback where status = 'new'),
    'daily', (
      select jsonb_agg(jsonb_build_object(
        'date', days.d,
        'signups', (select count(*) from u where u.created_at::date = days.d),
        'questions', coalesce(a.q, 0),
        'activeUsers', coalesce(a.people, 0)
      ) order by days.d)
      from days left join activity a on a.d = days.d
    )
  );
$$;

create or replace function public.admin_list_users(
  p_search text default null,
  p_status text default null,
  p_role text default null,
  p_sort text default 'joined',
  p_limit int default 25,
  p_offset int default 0
)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with rows as (
    select au.id, au.email, coalesce(au.raw_app_meta_data ->> 'provider', 'email') as provider,
           au.created_at, au.last_sign_in_at,
           p.first_name, p.status, p.year_level, p.target_exam, p.daily_questions, p.focus_subjects,
           coalesce(p.role, 'user') as role, coalesce(p.suspended, false) as suspended, p.last_active_at,
           public._num(st.data -> 'streak') as streak,
           public._num(st.data -> 'totalQuestionsAttempted') as answered,
           public._num(st.data -> 'totalCorrectQuestions') as correct,
           public._num(gp.data -> 'xp') as xp
    from auth.users au
    left join public.profiles p on p.id = au.id
    left join public.user_state st on st.user_id = au.id and st.key = 'cpa-user-stats'
    left join public.user_state gp on gp.user_id = au.id and gp.key = 'cpa-game-progress'
    where (p_search is null or au.email ilike '%' || p_search || '%' or p.first_name ilike '%' || p_search || '%')
      and (p_status is null or p.status = p_status or (p_status = 'unanswered' and p.status is null))
      and (p_role is null or coalesce(p.role, 'user') = p_role or (p_role = 'staff' and p.role in ('viewer', 'admin')))
  )
  select jsonb_build_object(
    'total', (select count(*) from rows),
    'rows', coalesce((
      select jsonb_agg(to_jsonb(r)) from (
        select * from rows
        order by
          case when p_sort = 'active' then last_active_at end desc nulls last,
          case when p_sort = 'answered' then answered end desc nulls last,
          case when p_sort = 'xp' then xp end desc nulls last,
          case when p_sort = 'name' then lower(coalesce(first_name, email)) end asc,
          created_at desc
        limit least(greatest(p_limit, 1), 100) offset greatest(p_offset, 0)
      ) r
    ), '[]'::jsonb)
  );
$$;

create or replace function public.admin_user_detail(p_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'user', (
      select jsonb_build_object(
        'id', au.id, 'email', au.email, 'provider', coalesce(au.raw_app_meta_data ->> 'provider', 'email'),
        'createdAt', au.created_at, 'lastSignInAt', au.last_sign_in_at, 'emailConfirmedAt', au.email_confirmed_at
      ) from auth.users au where au.id = p_id
    ),
    'profile', (select to_jsonb(p) from public.profiles p where p.id = p_id),
    'stats', (select data from public.user_state where user_id = p_id and key = 'cpa-user-stats'),
    'game', (select data - 'missions' from public.user_state where user_id = p_id and key = 'cpa-game-progress'),
    'mistakes', (select case when jsonb_typeof(data) = 'array' then jsonb_array_length(data) else 0 end
                 from public.user_state where user_id = p_id and key = 'cpa-mistakes'),
    'activity', (select data from public.user_state where user_id = p_id and key = 'cpa-daily-activity'),
    'reports', (select count(*) from public.question_reports where user_id = p_id),
    'feedback', (select count(*) from public.feedback where user_id = p_id)
  );
$$;

create or replace function public.admin_question_stats()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'mostMissed', coalesce((
      select jsonb_agg(jsonb_build_object('questionId', qid, 'users', n) order by n desc) from (
        select e ->> 'questionId' as qid, count(distinct s.user_id) as n
        from public.user_state s, jsonb_array_elements(case when jsonb_typeof(s.data) = 'array' then s.data else '[]'::jsonb end) e
        where s.key = 'cpa-mistakes' and e ? 'questionId'
        group by 1 order by 2 desc limit 50
      ) x
    ), '[]'::jsonb),
    'subjects', coalesce((
      select jsonb_object_agg(code, jsonb_build_object('answered', answered, 'correct', correct)) from (
        select kv.key as code, sum(public._num(kv.value -> 'answered')) as answered, sum(public._num(kv.value -> 'correct')) as correct
        from public.user_state s, jsonb_each(case when jsonb_typeof(s.data -> 'subjectStats') = 'object' then s.data -> 'subjectStats' else '{}'::jsonb end) kv
        where s.key = 'cpa-game-progress'
        group by 1
      ) x
    ), '{}'::jsonb)
  );
$$;

-- Admin-only: the secret key (service_role) may call these; nobody else.
revoke all on function public.admin_overview() from public, anon, authenticated;
revoke all on function public.admin_list_users(text, text, text, text, int, int) from public, anon, authenticated;
revoke all on function public.admin_user_detail(uuid) from public, anon, authenticated;
revoke all on function public.admin_question_stats() from public, anon, authenticated;
grant execute on function public.admin_overview() to service_role;
grant execute on function public.admin_list_users(text, text, text, text, int, int) to service_role;
grant execute on function public.admin_user_detail(uuid) to service_role;
grant execute on function public.admin_question_stats() to service_role;

-- The secret key also needs the tables (some projects don't grant them by default).
grant all on table public.profiles, public.user_state, public.question_reports, public.feedback,
  public.announcements, public.audit_log to service_role;
