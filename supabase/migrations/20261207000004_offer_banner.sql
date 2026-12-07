-- CEEPA offer banner: show a promo code in a bar on the landing page and in the app.
-- Run after 20261207000003_push_notifications.sql.

alter table public.promo_codes
  -- Where the banner shows; null = no banner.
  add column if not exists banner      text check (banner in ('both', 'landing', 'app')),
  -- Short headline; null = written from the plan and price.
  add column if not exists banner_text text check (char_length(banner_text) <= 60);

/**
 * The offer to show right now in 'landing' or 'app', or null. Uses the same rules as
 * quote_plan(), so it never shows a code that has ended, run out, or that the caller
 * already used. If several are live, the newest code wins.
 */
create or replace function public.live_offer(p_place text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id', pc.id, 'code', pc.code, 'text', pc.banner_text, 'kind', pc.kind, 'value', pc.value, 'endsAt', pc.ends_at,
    -- Set only when the code works on exactly one plan, so the banner can name its price.
    'plan', case when pl.n = 1 then jsonb_build_object(
      'id', pl.id, 'name', pl.name, 'originalPhp', pl.price,
      'finalPhp', pl.price - least(pl.price, case when pc.kind = 'percent' then round(pl.price * pc.value / 100.0)::int else pc.value end)
    ) end
  )
  from public.promo_codes pc
  cross join lateral (
    select count(*) as n, min(p.id) as id, min(p.name) as name, min(p.price_php) as price
    from public.plans p
    where p.active and p.kind = 'paid' and p.price_php is not null and (pc.plan_ids is null or p.id = any (pc.plan_ids))
  ) pl
  where pc.banner in ('both', p_place)
    and pc.active
    and (pc.starts_at is null or pc.starts_at <= now())
    and (pc.ends_at is null or pc.ends_at > now())
    and pl.n > 0
    and (pc.max_uses is null or pc.max_uses > (
      select count(*) from public.payments u where u.promo_code_id = pc.id and u.status in ('pending', 'approved')))
    and pc.per_user_limit > (
      select count(*) from public.payments u where u.promo_code_id = pc.id and u.user_id = auth.uid() and u.status in ('pending', 'approved'))
  order by pc.created_at desc, pc.id desc
  limit 1;
$$;

revoke all on function public.live_offer(text) from public, anon;
grant execute on function public.live_offer(text) to authenticated, service_role;
