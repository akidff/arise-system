-- ============================================================================
-- Arise System: Production-Grade Security & Anti-Cheat Hardening SQL
-- Safe & idempotent — run in Supabase -> SQL Editor (preserves all user data).
-- Includes:
--   1. FORCE ROW LEVEL SECURITY + strict owner-only CRUD + REVOKE from anon
--   2. Server-side Anti-Cheat triggers (blocks DevTools XP / duration tampering)
--   3. Hardened privacy-safe get_leaderboard() RPC (SET search_path = public, pg_temp)
--   4. Optional Supabase Storage 'avatars' bucket isolation (images only, <= 1MB)
-- ============================================================================

-- 1. Ensure extended columns exist on public.profiles
alter table public.profiles
  add column if not exists study_group text not null default '' check (char_length(study_group) <= 30),
  add column if not exists target_year text not null default '' check (char_length(target_year) <= 10),
  add column if not exists bio text not null default '' check (char_length(bio) <= 160),
  add column if not exists avatar_url text not null default '' check (char_length(avatar_url) <= 140000);

-- 2. Enable & FORCE Row Level Security on EVERY table in public schema
do $$
declare
  tbl record;
begin
  for tbl in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', tbl.tablename);
    execute format('alter table public.%I force row level security', tbl.tablename);
  end loop;
end $$;

-- 3. Explicitly revoke ALL anonymous & PUBLIC access across public schema tables
revoke all on all tables in schema public from public, anon;
grant select, insert, update, delete on table public.docs to authenticated;
grant select, insert, update, delete on table public.profiles to authenticated;

-- 4. Drop ALL existing policies on docs & profiles (removes any permissive USING(true))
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

-- 5. Strict owner-only RLS policies on public.docs & public.profiles
create policy "docs_select_own" on public.docs for select to authenticated using ((select auth.uid()) = user_id);
create policy "docs_insert_own" on public.docs for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "docs_update_own" on public.docs for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "docs_delete_own" on public.docs for delete to authenticated using ((select auth.uid()) = user_id);

create policy "profiles_select_own" on public.profiles for select to authenticated using ((select auth.uid()) = user_id);
create policy "profiles_insert_own" on public.profiles for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "profiles_update_own" on public.profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "profiles_delete_own" on public.profiles for delete to authenticated using ((select auth.uid()) = user_id);

-- 6. Safe immutable helper functions
create or replace function public.arr(j jsonb) returns jsonb
language sql immutable set search_path = public, pg_temp
as $$ select case when jsonb_typeof(j) = 'array' then j else '[]'::jsonb end $$;

create or replace function public.num(j jsonb, d numeric, top numeric) returns numeric
language sql immutable set search_path = public, pg_temp
as $$ select case when jsonb_typeof(j) = 'number' then least(greatest((j #>> '{}')::numeric, 0), top) else d end $$;

create or replace function public.safe_day(t text) returns date
language plpgsql immutable set search_path = public, pg_temp
as $$ begin return substr(t, 2)::date; exception when others then return null; end $$;

create or replace function public.xp_level(total bigint) returns integer
language plpgsql immutable set search_path = public, pg_temp
as $$
declare
  rem bigint := greatest(coalesce(total, 0), 0);
  lv integer := 1;
  need integer := 100;
begin
  while rem >= need and lv < 999 loop
    rem := rem - need; lv := lv + 1; need := need + 50;
  end loop;
  return lv;
end $$;

create or replace function public.rank_tier(lv integer) returns text
language sql immutable set search_path = public, pg_temp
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

-- 7. Server-Side Anti-Cheat Trigger on public.docs
--    Blocks DevTools duration inflation, negative/huge XP, future-day stuffing & payload floods
create or replace function public.validate_doc() returns trigger
language plpgsql set search_path = public, pg_temp
as $$
declare
  sess jsonb;
  task jsonb;
  total_min numeric := 0;
  m numeric;
  txp numeric;
  doc_date date;
  ch_count integer := 0;
begin
  if new.id <> 'setup' then
    doc_date := public.safe_day(new.id);
    if doc_date is null or doc_date > current_date + 1 then
      raise exception 'Invalid or future document date: %', new.id;
    end if;

    if jsonb_array_length(public.arr(new.data->'s')) > 40 then
      raise exception 'Too many study log entries in one day.';
    end if;
    for sess in select * from jsonb_array_elements(public.arr(new.data->'s')) loop
      if jsonb_typeof(sess->'min') <> 'number' then
        raise exception 'Study duration must be numeric.';
      end if;
      m := (sess->>'min')::numeric;
      if m <= 0 or m > 240 then
        raise exception 'Single study entry must be between 1 and 240 minutes.';
      end if;
      total_min := total_min + m;
    end loop;
    if total_min > 960 then
      raise exception 'Daily study total cannot exceed 960 minutes (16h).';
    end if;

    if jsonb_array_length(public.arr(new.data->'k')) > 60 then
      raise exception 'Too many goals in one day.';
    end if;
    for task in select * from jsonb_array_elements(public.arr(new.data->'k')) loop
      if task ? 'xp' and jsonb_typeof(task->'xp') = 'number' then
        txp := (task->>'xp')::numeric;
        if txp < 0 or txp > 35 then
          raise exception 'Task XP must be between 0 and 35.';
        end if;
      end if;
    end loop;

    if jsonb_array_length(public.arr(new.data->'h')) > 40 then
      raise exception 'Too many completed habits in one day.';
    end if;
  else
    if jsonb_typeof(new.data->'syllabus'->'awardedCh') = 'object' then
      select count(*) into ch_count from jsonb_object_keys(new.data->'syllabus'->'awardedCh');
      if ch_count > 250 then
        raise exception 'Too many awarded syllabus chapters.';
      end if;
    end if;
  end if;

  if tg_op = 'UPDATE' then
    new.user_id := old.user_id;
  end if;
  return new;
end $$;

drop trigger if exists trg_validate_doc on public.docs;
create trigger trg_validate_doc
  before insert or update on public.docs
  for each row execute function public.validate_doc();

-- 8. Server-Side Validation Trigger on public.profiles
--    Blocks invalid usernames, oversized strings, javascript: avatar URLs, & user_id swap
create or replace function public.validate_profile() returns trigger
language plpgsql set search_path = public, pg_temp
as $$
begin
  new.username := lower(trim(coalesce(new.username, '')));
  if new.username !~ '^[a-z0-9_]{3,24}$' then
    raise exception 'Username must be 3-24 characters (a-z, 0-9, _).';
  end if;
  new.display_name := trim(coalesce(new.display_name, ''));
  if char_length(new.display_name) < 1 or char_length(new.display_name) > 40 then
    raise exception 'Display name must be 1-40 characters.';
  end if;
  if char_length(coalesce(new.bio, '')) > 160 then
    raise exception 'Bio must be at most 160 characters.';
  end if;
  if coalesce(new.avatar_url, '') <> '' then
    if new.avatar_url !~ '^(https://|data:image/(webp|jpeg|png);base64,)' then
      raise exception 'Avatar URL must be https:// or a safe base64 image.';
    end if;
    if char_length(new.avatar_url) > 140000 then
      raise exception 'Avatar image exceeds size limit.';
    end if;
  end if;
  if tg_op = 'UPDATE' then
    new.user_id := old.user_id;
  end if;
  return new;
end $$;

drop trigger if exists trg_validate_profile on public.profiles;
create trigger trg_validate_profile
  before insert or update on public.profiles
  for each row execute function public.validate_profile();

-- 9. Hardened Privacy-Safe Read-Only Leaderboard RPC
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
  period_xp bigint,
  period_hours numeric,
  xp bigint,
  minutes bigint,
  total_xp bigint,
  streak bigint,
  level integer,
  rank_tier text,
  is_current_user boolean
)
language sql stable security definer set search_path = public, pg_temp as $$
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
    least(count(*) filter (where e.value ~ '^\d{4}-\d{2}-\d{2}$' and e.value::date >= (select since_date from bounds)), 200) * 25 as p_xp,
    least(count(*), 200) * 25 as a_xp
  from public.docs d
  cross join lateral jsonb_each_text(
    case when jsonb_typeof(d.data->'syllabus'->'awardedCh') = 'object'
         then d.data->'syllabus'->'awardedCh' else '{}'::jsonb end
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
    (coalesce(sum(d.xp) filter (where d.day >= (select since_date from bounds)), 0) + coalesce(max(cx.p_xp), 0))::bigint as p_xp,
    coalesce(sum(d.m) filter (where d.day >= (select since_date from bounds)), 0)::bigint as p_min,
    (coalesce(sum(d.xp), 0) + coalesce(max(cx.a_xp), 0))::bigint as a_xp,
    coalesce((select max(n) from runs r where r.user_id = p.user_id), 0)::bigint as cur_streak,
    (p.user_id = (select auth.uid())) as is_me
  from public.profiles p
  left join days d on d.user_id = p.user_id
  left join ch_xp cx on cx.user_id = p.user_id
  where (p.public = true or p.user_id = (select auth.uid()))
    and (lower(coalesce(track_filter, 'all')) = 'all' or lower(p.track) = lower(track_filter))
  group by p.user_id
)
select
  row_number() over (order by p_xp desc, a_xp desc, cur_streak desc)::bigint as rank_position,
  username,
  display_name,
  track,
  study_group,
  target_year,
  avatar_url,
  p_xp as period_xp,
  round((p_min / 60.0)::numeric, 2) as period_hours,
  p_xp as xp,
  p_min as minutes,
  a_xp as total_xp,
  cur_streak as streak,
  public.xp_level(a_xp) as level,
  public.rank_tier(public.xp_level(a_xp)) as rank_tier,
  is_me as is_current_user
from scored
order by p_xp desc, a_xp desc, cur_streak desc
limit 200
$$;

-- 10. Lock down function execution strictly to authenticated users
revoke execute on function public.get_leaderboard(text, text) from public, anon;
grant execute on function public.get_leaderboard(text, text) to authenticated;
revoke execute on function public.delete_me() from public, anon;
grant execute on function public.delete_me() to authenticated;
revoke execute on function public.xp_level(bigint) from public, anon;
grant execute on function public.xp_level(bigint) to authenticated;
revoke execute on function public.rank_tier(integer) from public, anon;
grant execute on function public.rank_tier(integer) to authenticated;

-- 11. Storage Bucket Security for Profile Photos ('avatars' bucket, <= 1MB, images only)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 1048576, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  file_size_limit = 1048576,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "avatars_insert_own" on storage.objects;
drop policy if exists "avatars_update_own" on storage.objects;
drop policy if exists "avatars_delete_own" on storage.objects;

create policy "avatars_insert_own" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "avatars_update_own" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "avatars_delete_own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
