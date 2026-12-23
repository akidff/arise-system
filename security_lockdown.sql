-- ============================================================================
-- Arise System: Strict Security & Privacy Lockdown Migration
-- Safe to run in Supabase -> SQL Editor (idempotent, preserves all user data).
-- Covers: public.docs, public.profiles, strict RLS, owner-only policies,
--         revoked anon/public privileges, and privacy-safe get_leaderboard().
-- ============================================================================

-- 1. Ensure extended public.profiles columns exist (safe if already added)
alter table public.profiles
  add column if not exists study_group text not null default '' check (char_length(study_group) <= 30),
  add column if not exists target_year text not null default '' check (char_length(target_year) <= 10),
  add column if not exists bio text not null default '' check (char_length(bio) <= 160),
  add column if not exists avatar_url text not null default '' check (char_length(avatar_url) <= 140000);

-- 2. Enable & FORCE Row Level Security on every app table
alter table public.docs enable row level security;
alter table public.docs force row level security;

alter table public.profiles enable row level security;
alter table public.profiles force row level security;

-- 3. Drop ALL existing policies on docs & profiles (removes any permissive USING(true))
do $$
declare
  pol record;
begin
  for pol in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public' and tablename in ('docs', 'profiles')
  loop
    execute format('drop policy if exists %I on %I.%I', pol.policyname, pol.schemaname, pol.tablename);
  end loop;
end $$;

-- 4. Lock down table privileges: NO access for PUBLIC or anon
revoke all on table public.docs from public, anon;
revoke all on table public.profiles from public, anon;

grant select, insert, update, delete on table public.docs to authenticated;
grant select, insert, update, delete on table public.profiles to authenticated;

-- 5. Strict owner-only RLS policies on public.docs
--    (study logs, daily quests, goals, targets, journal notes, moods, syllabus, exams, plans)
create policy "docs_select_own" on public.docs
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "docs_insert_own" on public.docs
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "docs_update_own" on public.docs
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "docs_delete_own" on public.docs
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- 6. Strict owner-only RLS policies on public.profiles
--    (nobody can scrape or list another user's profile or bio)
create policy "profiles_select_own" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "profiles_insert_own" on public.profiles
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "profiles_delete_own" on public.profiles
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- 7. Defense-in-depth: ensure any extra tables in public schema also have RLS enabled
do $$
declare
  tbl record;
begin
  for tbl in
    select tablename
    from pg_tables
    where schemaname = 'public'
      and tablename not in ('docs', 'profiles')
  loop
    execute format('alter table public.%I enable row level security', tbl.tablename);
    execute format('revoke all on table public.%I from public, anon', tbl.tablename);
  end loop;
end $$;

-- 8. Helper functions (locked search_path, immutable)
create or replace function public.arr(j jsonb) returns jsonb
language sql immutable set search_path = ''
as $$ select case when jsonb_typeof(j) = 'array' then j else '[]'::jsonb end $$;

create or replace function public.num(j jsonb, d numeric, top numeric) returns numeric
language sql immutable set search_path = ''
as $$ select case when jsonb_typeof(j) = 'number' then least(greatest((j #>> '{}')::numeric, 0), top) else d end $$;

create or replace function public.safe_day(t text) returns date
language plpgsql immutable set search_path = ''
as $$ begin return substr(t, 2)::date; exception when others then return null; end $$;

create or replace function public.xp_level(total bigint) returns integer
language plpgsql immutable set search_path = ''
as $$
declare
  rem bigint := greatest(coalesce(total, 0), 0);
  lv integer := 1;
  need integer := 100;
begin
  while rem >= need and lv < 999 loop
    rem := rem - need;
    lv := lv + 1;
    need := need + 50;
  end loop;
  return lv;
end $$;

create or replace function public.rank_tier(lv integer) returns text
language sql immutable set search_path = ''
as $$
  select case
    when lv >= 50 then 'Immortal'
    when lv >= 40 then 'Grandmaster'
    when lv >= 30 then 'Master'
    when lv >= 20 then 'Diamond'
    when lv >= 15 then 'Platinum'
    when lv >= 10 then 'Gold'
    when lv >= 5  then 'Silver'
    else 'Bronze'
  end
$$;

-- 9. Privacy-safe read-only Leaderboard RPC: ONLY minimal public columns!
--    NEVER returns: email, user_id, password, bio, notes, journal, targets, goals,
--    syllabus, exams, study plans, or raw log entries.
drop function if exists public.get_leaderboard(text, text);

create function public.get_leaderboard(
  timeframe text default 'week',
  track_filter text default 'all'
)
returns table(
  rank_position bigint,
  username text,
  display_name text,
  track text,
  study_group text,
  target_year text,
  avatar_url text,
  xp bigint,
  study_hours numeric,
  minutes bigint,
  total_xp bigint,
  streak bigint,
  level integer,
  rank_tier text,
  is_current_user boolean
)
language sql stable security definer set search_path = '' as $$
with bounds as (
  select case
    when lower(coalesce(timeframe, 'week')) in ('all_time', 'all time', 'all') then date '2000-01-01'
    when lower(coalesce(timeframe, 'week')) = 'today' then current_date
    else date_trunc('week', current_date)::date
  end as since_date
), days as (
  select
    d.user_id,
    public.safe_day(d.id) as day,
    least(s.m, 960) as m,
    least(s.m, 420)
    + coalesce((select sum(public.num(t->'xp', 15, 35)) from jsonb_array_elements(public.arr(d.data->'k')) with ordinality a(t, n) where t->>'done' = 'true' and n <= 20), 0)
    + least(jsonb_array_length(public.arr(d.data->'h')), 20) * 20
    + case when coalesce(d.data->>'note', '') <> '' then 20 else 0 end as xp
  from public.docs d
  join public.profiles p on p.user_id = d.user_id and (p.public = true or p.user_id = (select auth.uid()))
  cross join lateral (select coalesce(sum(public.num(x->'min', 0, 240)), 0) as m from jsonb_array_elements(public.arr(d.data->'s')) x) s
  where d.id <> 'setup' and public.safe_day(d.id) <= current_date + 1
), ch_xp as (
  select
    d.user_id,
    least(count(*) filter (where e.value ~ '^\d{4}-\d{2}-\d{2}$' and e.value::date >= (select since_date from bounds)), 200) * 25 as period_xp,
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
    select user_id, day, day - (row_number() over (partition by user_id order by day))::int as g
    from days where m > 0
  ) x group by user_id, g having max(day) >= current_date - 1
), scored as (
  select
    p.username,
    p.display_name,
    p.track,
    p.study_group,
    p.target_year,
    p.avatar_url,
    (coalesce(sum(d.xp) filter (where d.day >= (select since_date from bounds)), 0) + coalesce(max(cx.period_xp), 0))::bigint as period_xp,
    coalesce(sum(d.m) filter (where d.day >= (select since_date from bounds)), 0)::bigint as period_min,
    (coalesce(sum(d.xp), 0) + coalesce(max(cx.all_xp), 0))::bigint as all_xp,
    coalesce((select max(n) from runs r where r.user_id = p.user_id), 0)::bigint as cur_streak,
    (p.user_id = (select auth.uid())) as is_me
  from public.profiles p
  left join days d on d.user_id = p.user_id
  left join ch_xp cx on cx.user_id = p.user_id
  where (p.public = true or p.user_id = (select auth.uid()))
    and (
      lower(coalesce(track_filter, 'all')) = 'all'
      or lower(p.track) = lower(track_filter)
    )
  group by p.user_id
)
select
  row_number() over (order by period_xp desc, all_xp desc, cur_streak desc)::bigint as rank_position,
  username,
  display_name,
  track,
  study_group,
  target_year,
  avatar_url,
  period_xp as xp,
  round((period_min / 60.0)::numeric, 2) as study_hours,
  period_min as minutes,
  all_xp as total_xp,
  cur_streak as streak,
  public.xp_level(all_xp) as level,
  public.rank_tier(public.xp_level(all_xp)) as rank_tier,
  is_me as is_current_user
from scored
order by period_xp desc, all_xp desc, cur_streak desc
limit 200
$$;

-- 10. Lock down function execution permissions strictly to authenticated users
revoke execute on function public.get_leaderboard(text, text) from public, anon;
grant execute on function public.get_leaderboard(text, text) to authenticated;

revoke execute on function public.delete_me() from public, anon;
grant execute on function public.delete_me() to authenticated;

revoke execute on function public.xp_level(bigint) from public, anon;
grant execute on function public.xp_level(bigint) to authenticated;

revoke execute on function public.rank_tier(integer) from public, anon;
grant execute on function public.rank_tier(integer) to authenticated;
