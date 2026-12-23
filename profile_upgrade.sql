-- Arise System: Profile Designer, Avatar, Track/Group & Syllabus Chapter XP upgrade
-- Safe to run on top of schema.sql + leaderboard.sql (idempotent).

alter table public.profiles
  add column if not exists study_group text not null default '' check (char_length(study_group) <= 30),
  add column if not exists target_year text not null default '' check (char_length(target_year) <= 10),
  add column if not exists bio text not null default '' check (char_length(bio) <= 160),
  add column if not exists avatar_url text not null default '' check (char_length(avatar_url) <= 140000);

drop function if exists public.leaderboard(date);

create function public.leaderboard(since date)
returns table(
  username text,
  display_name text,
  track text,
  study_group text,
  target_year text,
  bio text,
  avatar_url text,
  xp bigint,
  minutes bigint,
  total_xp bigint,
  streak bigint,
  me boolean
)
language sql stable security definer set search_path = '' as $$
with days as (
  select d.user_id, public.safe_day(d.id) as day, least(s.m, 960) as m,
    least(s.m, 420)
    + coalesce((select sum(public.num(t->'xp', 15, 35)) from jsonb_array_elements(public.arr(d.data->'k')) with ordinality a(t, n) where t->>'done' = 'true' and n <= 20), 0)
    + least(jsonb_array_length(public.arr(d.data->'h')), 20) * 20
    + case when coalesce(d.data->>'note', '') <> '' then 20 else 0 end as xp
  from public.docs d
  join public.profiles p on p.user_id = d.user_id and (p.public or p.user_id = auth.uid())
  cross join lateral (select coalesce(sum(public.num(x->'min', 0, 240)), 0) as m from jsonb_array_elements(public.arr(d.data->'s')) x) s
  where d.id <> 'setup' and public.safe_day(d.id) <= current_date + 1
), ch_xp as (
  select d.user_id,
    least(count(*) filter (where e.value ~ '^\d{4}-\d{2}-\d{2}$' and e.value::date >= since), 200) * 25 as period_xp,
    least(count(*), 200) * 25 as all_xp
  from public.docs d
  cross join lateral jsonb_each_text(
    case when jsonb_typeof(d.data->'syllabus'->'awardedCh') = 'object'
         then d.data->'syllabus'->'awardedCh'
         else '{}'::jsonb end
  ) e
  where d.id = 'setup'
  group by d.user_id
), runs as (
  select user_id, count(*) as n from (
    select user_id, day, day - (row_number() over (partition by user_id order by day))::int as g from days where m > 0
  ) x group by user_id, g having max(day) >= current_date - 1
)
select p.username, p.display_name, p.track, p.study_group, p.target_year, p.bio, p.avatar_url,
  (coalesce(sum(d.xp) filter (where d.day >= since), 0) + coalesce(max(cx.period_xp), 0))::bigint,
  coalesce(sum(d.m) filter (where d.day >= since), 0)::bigint,
  (coalesce(sum(d.xp), 0) + coalesce(max(cx.all_xp), 0))::bigint,
  coalesce((select max(n) from runs r where r.user_id = p.user_id), 0)::bigint,
  p.user_id = auth.uid()
from public.profiles p
left join days d on d.user_id = p.user_id
left join ch_xp cx on cx.user_id = p.user_id
where p.public or p.user_id = auth.uid()
group by p.user_id
order by 8 desc, 10 desc limit 200
$$;

revoke execute on function public.leaderboard(date) from public, anon;
grant execute on function public.leaderboard(date) to authenticated;
