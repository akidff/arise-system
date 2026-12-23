-- ============================================================================
-- Arise System: Final End-to-End Security & Anti-Cheat Hardening SQL
-- Safe & idempotent — run in Supabase -> SQL Editor (preserves all user data).
-- Includes:
--   1. FORCE ROW LEVEL SECURITY on EVERY table in public (incl. optional split tables)
--   2. Zero privilege escalation (keeps admin_users completely locked, revokes anon)
--   3. Strict server-side Anti-Cheat triggers (docs, recallXp, syllabus, profiles)
--   4. Hardened SECURITY DEFINER RPCs (SET search_path = public, pg_temp + auth.uid() guard)
--   5. Drops legacy weaker public.leaderboard(date) RPC
--   6. Supabase Storage 'avatars' bucket isolation (images only, <= 1MB)
-- ============================================================================

-- 1. Ensure extended columns & safe CHECK constraints exist on public.profiles
alter table public.profiles
  add column if not exists study_group text not null default '',
  add column if not exists target_year text not null default '',
  add column if not exists bio text not null default '',
  add column if not exists avatar_url text not null default '';

alter table public.profiles drop constraint if exists profiles_username_check;
alter table public.profiles
  add constraint profiles_username_check check (username ~ '^[a-z0-9_]{3,24}$');

alter table public.profiles drop constraint if exists profiles_study_group_check;
alter table public.profiles
  add constraint profiles_study_group_check check (char_length(study_group) <= 30);

alter table public.profiles drop constraint if exists profiles_target_year_check;
alter table public.profiles
  add constraint profiles_target_year_check check (char_length(target_year) <= 10);

alter table public.profiles drop constraint if exists profiles_bio_check;
alter table public.profiles
  add constraint profiles_bio_check check (char_length(bio) <= 160);

alter table public.profiles drop constraint if exists profiles_avatar_url_check;
alter table public.profiles
  add constraint profiles_avatar_url_check check (char_length(avatar_url) <= 140000);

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

-- 3. Explicitly revoke ALL anonymous & PUBLIC access (tables, sequences, functions, defaults)
revoke all on all tables in schema public from public, anon;
revoke all on all sequences in schema public from public, anon;
revoke all on all functions in schema public from public, anon;
alter default privileges in schema public revoke all on tables from public, anon;
alter default privileges in schema public revoke all on sequences from public, anon;
alter default privileges in schema public revoke all on functions from public, anon;

grant select, insert, update, delete on table public.docs to authenticated;
grant select, insert, update, delete on table public.profiles to authenticated;

-- Keep admin_users completely inaccessible to ALL client roles if it already exists
do $$
begin
  if to_regclass('public.admin_users') is not null then
    execute 'revoke all on table public.admin_users from public, anon, authenticated';
  end if;
end $$;

-- 4. Drop ALL existing policies on docs, profiles & any optional split private tables
do $$
declare
  pol record;
  t text;
  private_tables text[] := array[
    'docs', 'profiles', 'recall_notes', 'syllabus_subjects', 'syllabus_chapters',
    'exams', 'study_plans', 'study_logs', 'daily_quests', 'goals', 'targets', 'journal_notes'
  ];
begin
  foreach t in array private_tables loop
    if to_regclass('public.' || t) is not null then
      for pol in
        select policyname from pg_policies where schemaname = 'public' and tablename = t
      loop
        execute format('drop policy if exists %I on public.%I', pol.policyname, t);
      end loop;
    end if;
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

-- Defense-in-depth: if standalone split tables exist in this database, isolate every one of them
do $$
declare
  t text;
  extra_tables text[] := array[
    'recall_notes', 'syllabus_subjects', 'syllabus_chapters',
    'exams', 'study_plans', 'study_logs', 'daily_quests', 'goals', 'targets', 'journal_notes'
  ];
  has_uid boolean;
begin
  foreach t in array extra_tables loop
    if to_regclass('public.' || t) is not null then
      execute format('alter table public.%I enable row level security', t);
      execute format('alter table public.%I force row level security', t);
      execute format('revoke all on table public.%I from public, anon', t);
      select exists (
        select 1 from information_schema.columns
        where table_schema = 'public' and table_name = t and column_name = 'user_id'
      ) into has_uid;
      if has_uid then
        execute format('grant select, insert, update, delete on table public.%I to authenticated', t);
        execute format('create policy %I on public.%I for select to authenticated using ((select auth.uid()) = user_id)', t || '_sel_own', t);
        execute format('create policy %I on public.%I for insert to authenticated with check ((select auth.uid()) = user_id)', t || '_ins_own', t);
        execute format('create policy %I on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t || '_upd_own', t);
        execute format('create policy %I on public.%I for delete to authenticated using ((select auth.uid()) = user_id)', t || '_del_own', t);
      end if;
    end if;
  end loop;
end $$;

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

-- 7. Hardened delete_me() RPC (explicit auth.uid() guard + search_path)
create or replace function public.delete_me() returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_uid uuid := (select auth.uid());
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;
  delete from auth.users where id = v_uid;
end $$;

-- 8. Server-Side Anti-Cheat Trigger on public.docs
--    Blocks DevTools duration inflation, negative/huge XP, recallXp spam, future-day stuffing & payload floods
create or replace function public.validate_doc() returns trigger
language plpgsql set search_path = public, pg_temp
as $$
declare
  sess jsonb;
  task jsonb;
  rc_entry record;
  total_min numeric := 0;
  m numeric;
  txp numeric;
  rxp numeric;
  doc_date date;
  ch_count integer := 0;
  rc_count integer := 0;
  rxp_count integer := 0;
  bad_recall_days integer := 0;
  mood_val text;
  g2_val numeric;
begin
  if new.id <> 'setup' then
    doc_date := public.safe_day(new.id);
    if doc_date is null or doc_date > current_date + 1 then
      raise exception 'Invalid or future document date.';
    end if;

    -- Mood whitelist
    mood_val := coalesce(new.data->>'mood', '');
    if mood_val not in ('', 'energized', 'focused', 'okay', 'tired', 'low') then
      raise exception 'Invalid mood tag.';
    end if;

    -- Note length cap
    if char_length(coalesce(new.data->>'note', '')) > 10000 then
      raise exception 'Note exceeds maximum length.';
    end if;

    -- Study logs validation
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
      if char_length(coalesce(sess->>'sub', '')) > 120 then
        raise exception 'Subject name exceeds maximum length.';
      end if;
      total_min := total_min + m;
    end loop;
    if total_min > 960 then
      raise exception 'Daily study total cannot exceed 960 minutes (16h).';
    end if;

    -- Goals validation
    if jsonb_array_length(public.arr(new.data->'k')) > 60 then
      raise exception 'Too many goals in one day.';
    end if;
    for task in select * from jsonb_array_elements(public.arr(new.data->'k')) loop
      if char_length(coalesce(task->>'text', '')) > 240 then
        raise exception 'Goal text exceeds maximum length.';
      end if;
      if task ? 'xp' and jsonb_typeof(task->'xp') = 'number' then
        txp := (task->>'xp')::numeric;
        if txp < 0 or txp > 35 then
          raise exception 'Task XP must be between 0 and 35.';
        end if;
      end if;
    end loop;

    -- Completed habits validation
    if jsonb_array_length(public.arr(new.data->'h')) > 40 then
      raise exception 'Too many completed habits in one day.';
    end if;
  else
    -- Setup doc validation
    if new.data ? 'g2' and jsonb_typeof(new.data->'g2') = 'number' then
      g2_val := (new.data->>'g2')::numeric;
      if g2_val < 30 or g2_val > 960 then
        raise exception 'Daily goal must be between 30 and 960 minutes.';
      end if;
    end if;

    if jsonb_array_length(public.arr(new.data->'targets')) > 20 then
      raise exception 'Too many personal targets.';
    end if;

    if jsonb_typeof(new.data->'syllabus'->'awardedCh') = 'object' then
      select count(*) into ch_count from jsonb_object_keys(new.data->'syllabus'->'awardedCh');
      if ch_count > 250 then
        raise exception 'Too many awarded syllabus chapters.';
      end if;
    end if;

    if jsonb_typeof(new.data->'recall') = 'object' then
      select count(*) into rc_count from jsonb_object_keys(new.data->'recall');
      if rc_count > 300 then
        raise exception 'Too many recall records.';
      end if;
    end if;

    -- Recall Bonus XP anti-spam (max 15 XP each, max 10 awards per day, max 300 total)
    if jsonb_typeof(new.data->'recallXp') = 'object' then
      select count(*) into rxp_count from jsonb_object_keys(new.data->'recallXp');
      if rxp_count > 300 then
        raise exception 'Too many recall XP entries.';
      end if;
      for rc_entry in select value from jsonb_each(new.data->'recallXp') loop
        if jsonb_typeof(rc_entry.value) <> 'object' or jsonb_typeof(rc_entry.value->'xp') <> 'number' then
          raise exception 'Invalid recall XP entry.';
        end if;
        rxp := (rc_entry.value->>'xp')::numeric;
        if rxp < 0 or rxp > 15 then
          raise exception 'Recall XP must be between 0 and 15.';
        end if;
      end loop;
      select count(*) into bad_recall_days from (
        select value->>'date' as rday
        from jsonb_each(new.data->'recallXp')
        where coalesce(value->>'date', '') ~ '^\d{4}-\d{2}-\d{2}$'
        group by value->>'date'
        having count(*) > 10
      ) x;
      if bad_recall_days > 0 then
        raise exception 'Daily recall XP cap exceeded.';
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

-- 9. Server-Side Validation & Zero-Privilege-Escalation Trigger on public.profiles
create or replace function public.validate_profile() returns trigger
language plpgsql set search_path = public, pg_temp
as $$
declare
  reserved_names constant text[] := array[
    'admin', 'system', 'arise', 'arise_system',
    'support', 'moderator', 'official', 'root', 'null', 'undefined'
  ];
begin
  -- Accept ^[a-zA-Z0-9_]{3,24}$ and normalize strictly lowercase to block case-spoofing
  new.username := trim(coalesce(new.username, ''));
  if new.username !~ '^[a-zA-Z0-9_]{3,24}$' then
    raise exception 'Username must be 3-24 characters (letters, numbers, underscore).';
  end if;
  new.username := lower(new.username);

  if new.username = any(reserved_names) then
    raise exception 'That username is reserved. Please choose another one.';
  end if;

  new.display_name := trim(coalesce(new.display_name, ''));
  if char_length(new.display_name) < 1 or char_length(new.display_name) > 40 then
    raise exception 'Display name must be 1-40 characters.';
  end if;

  if new.track not in ('SSC', 'HSC', 'Admission', 'University', 'Job Prep', 'Self-Study', 'Coding', 'Exam Prep') then
    raise exception 'Invalid study track.';
  end if;

  if coalesce(new.study_group, '') not in ('', 'Science', 'Business Studies', 'Humanities') then
    raise exception 'Invalid study group.';
  end if;

  if coalesce(new.target_year, '') <> '' and new.target_year !~ '^\d{4}$' then
    raise exception 'Invalid target year.';
  end if;

  if char_length(coalesce(new.bio, '')) > 160 then
    raise exception 'Bio must be at most 160 characters.';
  end if;

  if coalesce(new.avatar_url, '') <> '' then
    if new.avatar_url !~ '^(https://[^\s"''<>]+|data:image/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+)$' then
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

-- 10. Drop legacy weaker leaderboard(date) RPC (exposed bio & lacked auth.uid() guard)
drop function if exists public.leaderboard(date);

-- 11. Hardened Privacy-Safe Read-Only Leaderboard RPC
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
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare
  v_uid uuid := (select auth.uid());
  v_since date;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  v_since := case
    when lower(coalesce(timeframe, 'week')) in ('all_time', 'all time', 'all') then date '2000-01-01'
    when lower(coalesce(timeframe, 'week')) = 'today' then current_date
    else date_trunc('week', current_date)::date
  end;

  return query
  with days as (
    select
      d.user_id,
      public.safe_day(d.id) as day,
      least(s.m, 960) as m,
      least(s.m, 420)
      + coalesce((select sum(public.num(t->'xp', 15, 35)) from jsonb_array_elements(public.arr(d.data->'k')) with ordinality a(t, n) where t->>'done' = 'true' and n <= 20), 0)
      + least(jsonb_array_length(public.arr(d.data->'h')), 20) * 20
      + case when coalesce(d.data->>'note', '') <> '' then 20 else 0 end as xp
    from public.docs d
    join public.profiles p on p.user_id = d.user_id and (p.public = true or p.user_id = v_uid)
    cross join lateral (select coalesce(sum(public.num(x->'min', 0, 240)), 0) as m from jsonb_array_elements(public.arr(d.data->'s')) x) s
    where d.id <> 'setup' and public.safe_day(d.id) <= current_date + 1
  ), ch_xp as (
    select
      d.user_id,
      least(count(*) filter (where e.value ~ '^\d{4}-\d{2}-\d{2}$' and e.value::date >= v_since), 200) * 25 as p_xp,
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
      (coalesce(sum(d.xp) filter (where d.day >= v_since), 0) + coalesce(max(cx.p_xp), 0))::bigint as p_xp,
      coalesce(sum(d.m) filter (where d.day >= v_since), 0)::bigint as p_min,
      (coalesce(sum(d.xp), 0) + coalesce(max(cx.a_xp), 0))::bigint as a_xp,
      coalesce((select max(n) from runs r where r.user_id = p.user_id), 0)::bigint as cur_streak,
      (p.user_id = v_uid) as is_me
    from public.profiles p
    left join days d on d.user_id = p.user_id
    left join ch_xp cx on cx.user_id = p.user_id
    where (p.public = true or p.user_id = v_uid)
      and (lower(coalesce(track_filter, 'all')) = 'all' or lower(p.track) = lower(track_filter))
    group by p.user_id
  )
  select
    row_number() over (order by s.p_xp desc, s.a_xp desc, s.cur_streak desc)::bigint as rank_position,
    s.username,
    s.display_name,
    s.track,
    s.study_group,
    s.target_year,
    s.avatar_url,
    s.p_xp as period_xp,
    round((s.p_min / 60.0)::numeric, 2) as period_hours,
    s.p_xp as xp,
    s.p_min as minutes,
    s.a_xp as total_xp,
    s.cur_streak as streak,
    public.xp_level(s.a_xp) as level,
    public.rank_tier(public.xp_level(s.a_xp)) as rank_tier,
    s.is_me as is_current_user
  from scored s
  order by s.p_xp desc, s.a_xp desc, s.cur_streak desc
  limit 200;
end $$;

-- 12. Lock down function execution strictly to authenticated users
revoke execute on function public.get_leaderboard(text, text) from public, anon;
grant execute on function public.get_leaderboard(text, text) to authenticated;
revoke execute on function public.delete_me() from public, anon;
grant execute on function public.delete_me() to authenticated;
revoke execute on function public.xp_level(bigint) from public, anon;
grant execute on function public.xp_level(bigint) to authenticated;
revoke execute on function public.rank_tier(integer) from public, anon;
grant execute on function public.rank_tier(integer) to authenticated;

-- 13. Storage Bucket Security for Profile Photos ('avatars' bucket, <= 1MB, images only)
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
