-- Exam tracks: besides the CPA board exam, users can review for a technician
-- certification (CTT, CTB, CB, CAT). Each certification is one subject code.

alter table public.profiles
  add column if not exists track text not null default 'cpa'
    check (track in ('cpa', 'ctt', 'ctb', 'cb', 'cat'));

alter table public.profiles drop constraint if exists profiles_focus_subjects_check;
alter table public.profiles add constraint profiles_focus_subjects_check
  check (focus_subjects <@ array['FAR','AFAR','AUD','TAX','RFBT','MAS','CTT','CTB','CB','CAT']);

-- Users may set their own track, like the other onboarding answers.
grant insert (track) on table public.profiles to authenticated;
grant update (track) on table public.profiles to authenticated;

-- Sign-up trigger: same as 20261201000000_referrals.sql, plus the track and the new subject codes.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into public.profiles (id, first_name, track, status, year_level, target_exam, focus_subjects, daily_questions, terms_accepted_at)
  values (
    new.id,
    left(coalesce(meta ->> 'first_name', split_part(meta ->> 'full_name', ' ', 1), meta ->> 'name', ''), 60),
    case when meta ->> 'track' in ('cpa', 'ctt', 'ctb', 'cb', 'cat') then meta ->> 'track' else 'cpa' end,
    case when meta ->> 'status' in ('student', 'first-taker', 'retaker', 'working') then meta ->> 'status' end,
    case when (meta ->> 'year_level') ~ '^[1-5]$' then (meta ->> 'year_level')::smallint end,
    case when (meta ->> 'target_exam') ~ '^(\d{4}-\d{2}|later|unsure)$' then meta ->> 'target_exam' end,
    coalesce(
      array(
        select s from jsonb_array_elements_text(coalesce(meta -> 'focus_subjects', '[]'::jsonb)) as s
        where s in ('FAR', 'AFAR', 'AUD', 'TAX', 'RFBT', 'MAS', 'CTT', 'CTB', 'CB', 'CAT')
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
