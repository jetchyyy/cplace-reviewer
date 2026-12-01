-- CEEPA referrals: every user gets a code and link (/r/CODE). A friend who signs up
-- with it and then becomes a real reviewee (email confirmed + 20 questions answered)
-- earns both people free Pro days. Run after 20261130000002_admin.sql.
--
-- Rewards (change the numbers in referral_settings below, not in the functions):
--   friend who joins   +7 days of Pro
--   person who invited +7 days of Pro per friend, plus milestone bonuses
--   at 3 / 5 / 10 qualified friends: +14 / +30 / +90 days (10 = a full review season)
-- Limits: max 10 rewarded referrals per inviter per calendar month, no self-referral,
-- a code can only be claimed within 7 days of creating the account, once.

-- ---------------------------------------------------------------------------
-- Settings (one row) so rewards can be tuned without redeploying functions.
-- ---------------------------------------------------------------------------
create table if not exists public.referral_settings (
  id                 boolean primary key default true check (id),
  referee_days       int not null default 7,
  referrer_days      int not null default 7,
  min_questions      int not null default 20,
  monthly_cap        int not null default 10,
  claim_window_days  int not null default 7,
  milestones         jsonb not null default '[{"at":3,"days":14},{"at":5,"days":30},{"at":10,"days":90}]'
);
insert into public.referral_settings (id) values (true) on conflict (id) do nothing;
alter table public.referral_settings enable row level security;

-- ---------------------------------------------------------------------------
-- Profiles: referral code, who invited them, and the Pro end date.
-- pro_until is the one place that says whether someone has Pro; referral rewards
-- and (later) payments both just move it forward.
-- Users cannot write these columns (the admin migration only grants the onboarding columns).
-- ---------------------------------------------------------------------------
alter table public.profiles
  add column if not exists referral_code text unique check (referral_code ~ '^[A-Z0-9]{4,12}$'),
  add column if not exists referred_by uuid references auth.users (id) on delete set null,
  add column if not exists pro_until timestamptz;

/** A short, readable code: up to 5 letters of the first name + 3 random characters (no 0/O/1/I). */
create or replace function public.new_referral_code(p_name text)
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  base text := left(regexp_replace(upper(coalesce(p_name, '')), '[^A-Z]', '', 'g'), 5);
  alphabet text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  code text;
  i int;
begin
  if char_length(base) < 2 then base := 'CPA'; end if;
  loop
    code := base;
    for i in 1..3 loop
      code := code || substr(alphabet, 1 + floor(random() * char_length(alphabet))::int, 1);
    end loop;
    exit when not exists (select 1 from public.profiles where referral_code = code);
  end loop;
  return code;
end;
$$;

create or replace function public.profiles_set_referral_code()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.referral_code is null then
    new.referral_code := public.new_referral_code(new.first_name);
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_referral_code on public.profiles;
create trigger profiles_referral_code before insert on public.profiles
  for each row execute function public.profiles_set_referral_code();

-- Existing users get a code too.
update public.profiles set referral_code = public.new_referral_code(first_name) where referral_code is null;

-- ---------------------------------------------------------------------------
-- Referrals: one row per invited friend.
-- pending   signed up with the code, not yet a real reviewee
-- qualified confirmed email + answered enough questions; rewards granted
-- capped    qualified, but the inviter hit this month's cap (friend still rewarded)
-- rejected  removed by an admin (fraud)
-- ---------------------------------------------------------------------------
create table if not exists public.referrals (
  id            bigint generated always as identity primary key,
  referrer_id   uuid not null references auth.users (id) on delete cascade,
  referee_id    uuid not null unique references auth.users (id) on delete cascade,
  code          text not null,
  status        text not null default 'pending' check (status in ('pending', 'qualified', 'capped', 'rejected')),
  referrer_days int not null default 0,
  referee_days  int not null default 0,
  created_at    timestamptz not null default now(),
  qualified_at  timestamptz,
  check (referrer_id <> referee_id)
);
create index if not exists referrals_referrer_idx on public.referrals (referrer_id, created_at desc);
alter table public.referrals enable row level security;
-- No policies: users reach referrals only through the functions below.

/** Adds days of Pro, starting from today if Pro had already ended. */
create or replace function public._grant_pro(p_user uuid, p_days int)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.profiles
  set pro_until = greatest(coalesce(pro_until, now()), now()) + make_interval(days => p_days)
  where id = p_user and p_days > 0;
$$;

/** Links a new account to an inviter's code. Returns true when it was attached. */
create or replace function public._attach_referral(p_referee uuid, p_code text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  cfg public.referral_settings;
  v_referrer uuid;
  v_created timestamptz;
begin
  select * into cfg from public.referral_settings limit 1;
  select id into v_referrer from public.profiles where referral_code = upper(trim(p_code));
  if v_referrer is null or v_referrer = p_referee then return false; end if;
  select created_at into v_created from auth.users where id = p_referee;
  if v_created is null or v_created < now() - make_interval(days => cfg.claim_window_days) then return false; end if;
  if exists (select 1 from public.referrals where referee_id = p_referee) then return false; end if;
  -- No referral loops (A invites B, B "invites" A).
  if exists (select 1 from public.referrals where referrer_id = p_referee and referee_id = v_referrer) then return false; end if;

  insert into public.referrals (referrer_id, referee_id, code) values (v_referrer, p_referee, upper(trim(p_code)))
  on conflict (referee_id) do nothing;
  update public.profiles set referred_by = v_referrer where id = p_referee and referred_by is null;
  return true;
end;
$$;

-- Profile trigger: also attach the referral code passed at email sign-up.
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

  if (meta ->> 'referral_code') ~ '^[A-Za-z0-9]{4,12}$' then
    perform public._attach_referral(new.id, meta ->> 'referral_code');
  end if;
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Functions the app calls as the signed-in user.
-- ---------------------------------------------------------------------------

/** "Have a code?" after signing up (and the Google sign-up path). */
create or replace function public.claim_referral(p_code text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or coalesce(p_code, '') !~ '^[A-Za-z0-9]{4,12}$' then return false; end if;
  return public._attach_referral(auth.uid(), p_code);
end;
$$;

/**
 * Checks whether the caller's own pending referral now qualifies, and if so pays
 * both sides. Called after each progress sync; returns quickly when there is nothing to do.
 */
create or replace function public.qualify_my_referral()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  cfg public.referral_settings;
  r public.referrals;
  answered numeric;
  confirmed timestamptz;
  this_month int;
  total int;
  bonus int := 0;
  m jsonb;
  give_referrer int;
begin
  select * into r from public.referrals where referee_id = auth.uid() and status = 'pending' for update;
  if r.id is null then return null; end if;

  select * into cfg from public.referral_settings limit 1;
  select email_confirmed_at into confirmed from auth.users where id = auth.uid();
  select public._num(data -> 'totalQuestionsAttempted') into answered
    from public.user_state where user_id = auth.uid() and key = 'cpa-user-stats';
  if confirmed is null or coalesce(answered, 0) < cfg.min_questions then return null; end if;

  select count(*) into this_month from public.referrals
    where referrer_id = r.referrer_id and status = 'qualified' and qualified_at >= date_trunc('month', now());

  if this_month >= cfg.monthly_cap then
    give_referrer := 0;
    update public.referrals set status = 'capped', qualified_at = now(), referee_days = cfg.referee_days where id = r.id;
  else
    select count(*) + 1 into total from public.referrals where referrer_id = r.referrer_id and status = 'qualified';
    for m in select * from jsonb_array_elements(cfg.milestones) loop
      if (m ->> 'at')::int = total then bonus := bonus + (m ->> 'days')::int; end if;
    end loop;
    give_referrer := cfg.referrer_days + bonus;
    update public.referrals
      set status = 'qualified', qualified_at = now(), referrer_days = give_referrer, referee_days = cfg.referee_days
      where id = r.id;
  end if;

  perform public._grant_pro(auth.uid(), cfg.referee_days);
  perform public._grant_pro(r.referrer_id, give_referrer);
  return jsonb_build_object('rewardDays', cfg.referee_days);
end;
$$;

/** Everything the "Refer & earn" page shows. */
create or replace function public.my_referrals()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'code', p.referral_code,
    'proUntil', p.pro_until,
    'invitedBy', (select first_name from public.profiles where id = p.referred_by),
    'canClaim', p.referred_by is null
                and (select created_at from auth.users where id = p.id) >= now() - make_interval(days => cfg.claim_window_days),
    'myReferral', (select jsonb_build_object('status', status, 'days', referee_days) from public.referrals where referee_id = p.id),
    'settings', jsonb_build_object(
      'refereeDays', cfg.referee_days, 'referrerDays', cfg.referrer_days, 'minQuestions', cfg.min_questions,
      'monthlyCap', cfg.monthly_cap, 'milestones', cfg.milestones
    ),
    'qualified', (select count(*) from public.referrals where referrer_id = p.id and status = 'qualified'),
    'daysEarned', (select coalesce(sum(referrer_days), 0) from public.referrals where referrer_id = p.id),
    'friends', coalesce((
      select jsonb_agg(jsonb_build_object(
        'name', coalesce(nullif(f.first_name, ''), 'A friend'),
        'status', x.status,
        'days', x.referrer_days,
        'joinedAt', x.created_at
      ) order by x.created_at desc)
      from (select * from public.referrals where referrer_id = p.id and status <> 'rejected' order by created_at desc limit 50) x
      left join public.profiles f on f.id = x.referee_id
    ), '[]'::jsonb)
  )
  from public.profiles p, public.referral_settings cfg
  where p.id = auth.uid();
$$;

/** For the sign-up page: "Jetch invited you". Only the first name, nothing else. */
create or replace function public.referral_inviter(p_code text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select nullif(first_name, '') from public.profiles
  where coalesce(p_code, '') ~ '^[A-Za-z0-9]{4,12}$' and referral_code = upper(trim(p_code));
$$;

revoke all on function public.new_referral_code(text), public._grant_pro(uuid, int), public._attach_referral(uuid, text)
  from public, anon, authenticated;
revoke all on function public.claim_referral(text), public.qualify_my_referral(), public.my_referrals(), public.referral_inviter(text)
  from public, anon;
grant execute on function public.claim_referral(text), public.qualify_my_referral(), public.my_referrals() to authenticated;
grant execute on function public.referral_inviter(text) to anon, authenticated;

revoke all on table public.referrals, public.referral_settings from anon, authenticated;
grant all on table public.referrals, public.referral_settings to service_role;
