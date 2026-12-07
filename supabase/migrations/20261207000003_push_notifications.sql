-- CEEPA push notifications. Run after 20261207000002_email_limits_and_id_photos.sql.
--
-- A device opts in (push_subscriptions) and the person picks what they get (push_prefs).
-- Notifications wait in push_queue. The Worker runs every minute, calls push_tick() and
-- sends what it returns. Only the Worker (secret key) touches these tables.

create table if not exists public.push_prefs (
  user_id   uuid primary key references auth.users (id) on delete cascade,
  reminders boolean not null default true,   -- evening streak reminder
  account   boolean not null default true,   -- payment results
  offers    boolean not null default false   -- news and Pro offers: separate opt-in
);

create table if not exists public.push_subscriptions (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references auth.users (id) on delete cascade,
  endpoint   text not null unique check (char_length(endpoint) <= 1000),
  p256dh     text not null check (char_length(p256dh) <= 120),
  auth       text not null check (char_length(auth) <= 60),
  created_at timestamptz not null default now()
);
create index if not exists push_subscriptions_user_idx on public.push_subscriptions (user_id);

create table if not exists public.push_queue (
  id              bigint generated always as identity primary key,
  subscription_id bigint not null references public.push_subscriptions (id) on delete cascade,
  title           text not null,
  body            text not null,
  url             text not null default '/',
  tag             text not null,
  send_after      timestamptz not null default now(),
  -- Too late to be useful after this, so it is dropped instead of sent.
  expires_at      timestamptz not null
);
create index if not exists push_queue_due_idx on public.push_queue (send_after);
create index if not exists push_queue_subscription_idx on public.push_queue (subscription_id);

/** Days the evening reminder has been queued, so it runs once a day. */
create table if not exists public.push_reminder_days (day date primary key);

alter table public.push_prefs enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.push_queue enable row level security;
alter table public.push_reminder_days enable row level security;
revoke all on table public.push_prefs, public.push_subscriptions, public.push_queue, public.push_reminder_days from anon, authenticated;
grant all on table public.push_prefs, public.push_subscriptions, public.push_queue, public.push_reminder_days to service_role;

/** Saves this device for the user. A device belongs to whoever opted in on it last; 10 devices each. */
create or replace function public.save_push_subscription(p_user uuid, p_endpoint text, p_p256dh text, p_auth text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.push_prefs (user_id) values (p_user) on conflict do nothing;
  -- A different owner: drop the old row, and anything queued for them with it.
  delete from public.push_subscriptions where endpoint = p_endpoint and user_id <> p_user;
  insert into public.push_subscriptions (user_id, endpoint, p256dh, auth) values (p_user, p_endpoint, p_p256dh, p_auth)
  on conflict (endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth;
  delete from public.push_subscriptions where user_id = p_user and id not in (
    select id from public.push_subscriptions where user_id = p_user order by id desc limit 10
  );
end;
$$;

/** Queues a payment result for one person's devices, if they want account updates. */
create or replace function public.queue_account_push(p_user uuid, p_title text, p_body text, p_url text)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.push_queue (subscription_id, title, body, url, tag, expires_at)
  select s.id, p_title, p_body, p_url, 'account', now() + interval '1 day'
  from public.push_subscriptions s
  join public.push_prefs f on f.user_id = s.user_id and f.account
  where s.user_id = p_user;
$$;

/** Queues a message to everyone who opted in to news and offers. Between 9 PM and 8 AM it waits until 8 AM. Returns people reached. */
create or replace function public.queue_offer_push(p_title text, p_body text, p_url text, p_now timestamptz default now())
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  local_now timestamp := p_now at time zone 'Asia/Manila';
  send_at timestamptz := p_now;
  people int;
begin
  if local_now::time < '08:00' then
    send_at := (local_now::date + time '08:00') at time zone 'Asia/Manila';
  elsif local_now::time >= '21:00' then
    send_at := (local_now::date + 1 + time '08:00') at time zone 'Asia/Manila';
  end if;
  with queued as (
    insert into public.push_queue (subscription_id, title, body, url, tag, send_after, expires_at)
    select s.id, p_title, p_body, p_url, 'news', send_at, send_at + interval '12 hours'
    from public.push_subscriptions s
    join public.push_prefs f on f.user_id = s.user_id and f.offers
    join public.profiles p on p.id = s.user_id and not coalesce(p.suspended, false)
    returning subscription_id
  )
  select count(distinct s.user_id) into people from queued q join public.push_subscriptions s on s.id = q.subscription_id;
  return people;
end;
$$;

/** How many people have notifications on, and how many of them want news and offers. */
create or replace function public.push_audience()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('people', count(distinct s.user_id), 'offers', count(distinct s.user_id) filter (where f.offers))
  from public.push_subscriptions s
  join public.push_prefs f on f.user_id = s.user_id
  join public.profiles p on p.id = s.user_id and not coalesce(p.suspended, false);
$$;

/**
 * Runs every minute. From 7 PM Philippine time it queues that evening's reminders (once a
 * day, dropped at 9 PM), then hands back up to p_limit notifications to send. Rows are
 * removed as they are handed out, so a crash can lose one but never send it twice.
 *
 * Reminders go to people who haven't studied today and last studied yesterday (their
 * streak ends tonight), 3 days ago or 7 days ago. After that they stop.
 */
create or replace function public.push_tick(p_limit int, p_now timestamptz default now())
returns table (subscription_id bigint, endpoint text, p256dh text, auth text, title text, body text, url text, tag text, expires_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  local_now timestamp := p_now at time zone 'Asia/Manila';
  today date := local_now::date;
begin
  delete from public.push_queue where expires_at <= p_now;

  if local_now::time >= '19:00' and local_now::time < '21:00' then
    insert into public.push_reminder_days (day) values (today) on conflict do nothing;
    if found then
      delete from public.push_reminder_days where day < today - 7;
      insert into public.push_queue (subscription_id, title, body, url, tag, send_after, expires_at)
      select s.id,
        case when a.last_day = to_char(today - 1, 'YYYY-MM-DD') then
               case when a.streak >= 2 then 'Keep your ' || a.streak || '-day streak' else 'Make it 2 days in a row' end
             when a.last_day = to_char(today - 3, 'YYYY-MM-DD') then 'Ready for a quick review?'
             else 'Your review is waiting' end,
        case when a.last_day = to_char(today - 1, 'YYYY-MM-DD') then 'Answer a few questions before midnight.'
             else 'A few questions tonight will get you going again.' end,
        '/play', 'reminder', p_now, (today + time '21:00') at time zone 'Asia/Manila'
      from public.push_subscriptions s
      join public.push_prefs f on f.user_id = s.user_id and f.reminders
      join public.profiles p on p.id = s.user_id and not coalesce(p.suspended, false)
      -- This JSON comes from people's devices, so nothing in it is trusted to be a real date or number.
      cross join lateral (
        select u.data ->> 'lastActiveDate' as last_day,
               case when (u.data ->> 'streak') ~ '^\d{1,4}$' then (u.data ->> 'streak')::int else 0 end as streak
        from public.user_state u where u.user_id = s.user_id and u.key = 'cpa-user-stats'
      ) a
      where a.last_day in (to_char(today - 1, 'YYYY-MM-DD'), to_char(today - 3, 'YYYY-MM-DD'), to_char(today - 7, 'YYYY-MM-DD'));
    end if;
  end if;

  return query
  with due as (
    delete from public.push_queue q where q.id in (
      select id from public.push_queue where send_after <= p_now order by send_after, id limit p_limit for update skip locked
    )
    returning q.*
  )
  select s.id, s.endpoint, s.p256dh, s.auth, d.title, d.body, d.url, d.tag, d.expires_at
  from due d join public.push_subscriptions s on s.id = d.subscription_id;
end;
$$;

revoke all on function public.save_push_subscription(uuid, text, text, text), public.queue_account_push(uuid, text, text, text),
  public.queue_offer_push(text, text, text, timestamptz), public.push_tick(int, timestamptz), public.push_audience() from public, anon, authenticated;
grant execute on function public.save_push_subscription(uuid, text, text, text), public.queue_account_push(uuid, text, text, text),
  public.queue_offer_push(text, text, text, timestamptz), public.push_tick(int, timestamptz), public.push_audience() to service_role;
