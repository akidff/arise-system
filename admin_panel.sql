-- ============================================================================
-- Arise System: Owner-Only Admin Panel & Fair-Play Moderation SQL
-- Safe & idempotent — run in Supabase -> SQL Editor.
-- Zero normal user can read admin_users or execute get_admin_overview().
-- ============================================================================

-- 1. Separate, completely locked admin_users table (nobody can self-promote!)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  granted_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
alter table public.admin_users force row level security;

-- Revoke ALL direct access from client roles (even authenticated!)
revoke all on table public.admin_users from public, anon, authenticated;

-- Optional: ensure profiles also has no client-writable is_admin column abuse
-- (Using separate admin_users table prevents self-promotion entirely.)

-- 2. Tiny boolean check RPC for showing/hiding the Admin tab in UI
create or replace function public.is_me_admin() returns boolean
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare
  v_uid uuid := (select auth.uid());
begin
  if v_uid is null then
    return false;
  end if;
  return exists (
    select 1 from public.admin_users where user_id = v_uid
  );
end $$;

revoke execute on function public.is_me_admin() from public, anon;
grant execute on function public.is_me_admin() to authenticated;

-- 3. Owner-Only Aggregate Operational Overview RPC (NO emails, notes, goals, or passwords!)
create or replace function public.get_admin_overview() returns jsonb
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare
  v_total_users bigint := 0;
  v_new_today bigint := 0;
  v_new_7d bigint := 0;
  v_active_today bigint := 0;
  v_active_7d bigint := 0;
  v_hours_today numeric := 0;
  v_hours_7d numeric := 0;
  v_hours_all numeric := 0;
  v_tracks jsonb := '{}'::jsonb;
  v_recent jsonb := '[]'::jsonb;
  v_daily jsonb := '[]'::jsonb;
  v_flags jsonb := '[]'::jsonb;
begin
  -- STRICT FIRST-LINE AUTH + ADMIN CHECK
  if (select auth.uid()) is null or not exists (
    select 1 from public.admin_users where user_id = (select auth.uid())
  ) then
    raise exception 'Unauthorized';
  end if;

  select count(*) into v_total_users from auth.users;
  select count(*) into v_new_today from auth.users where created_at::date = current_date;
  select count(*) into v_new_7d from auth.users where created_at::date >= current_date - 6;

  -- Aggregate study minutes & active users safely without reading private notes/goals
  with day_stats as (
    select
      d.user_id,
      public.safe_day(d.id) as day,
      coalesce((select sum(public.num(x->'min', 0, 240)) from jsonb_array_elements(public.arr(d.data->'s')) x), 0) as total_m,
      coalesce((select sum(public.num(x->'min', 0, 240)) from jsonb_array_elements(public.arr(d.data->'s')) x where coalesce(x->>'t', '') <> '1'), 0) as manual_m,
      coalesce((select count(*) from jsonb_array_elements(public.arr(d.data->'s')) x where coalesce(x->>'t', '') <> '1'), 0) as manual_cnt,
      jsonb_array_length(public.arr(d.data->'k')) + jsonb_array_length(public.arr(d.data->'h')) as quest_cnt
    from public.docs d
    where d.id <> 'setup' and public.safe_day(d.id) is not null
  )
  select
    count(distinct user_id) filter (where day = current_date and (total_m > 0 or quest_cnt > 0)),
    count(distinct user_id) filter (where day >= current_date - 6 and (total_m > 0 or quest_cnt > 0)),
    round((coalesce(sum(total_m) filter (where day = current_date), 0) / 60.0)::numeric, 1),
    round((coalesce(sum(total_m) filter (where day >= current_date - 6), 0) / 60.0)::numeric, 1),
    round((coalesce(sum(total_m), 0) / 60.0)::numeric, 1)
  into v_active_today, v_active_7d, v_hours_today, v_hours_7d, v_hours_all
  from day_stats;

  -- Academic track breakdown
  select jsonb_build_object(
    'hsc_science', count(*) filter (where lower(track) = 'hsc' and lower(coalesce(study_group, '')) in ('science', '')),
    'hsc_commerce', count(*) filter (where lower(track) = 'hsc' and lower(coalesce(study_group, '')) = 'business studies'),
    'ssc', count(*) filter (where lower(track) = 'ssc'),
    'other', count(*) filter (where lower(track) not in ('hsc', 'ssc') or (lower(track) = 'hsc' and lower(coalesce(study_group, '')) not in ('science', 'business studies', '')))
  )
  into v_tracks
  from public.profiles;

  -- Last 10 signups (minimal non-sensitive fields only — NO email!)
  select coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb)
  into v_recent
  from (
    select
      coalesce(p.display_name, 'New Hunter') as display_name,
      coalesce(p.username, 'pending') as username,
      coalesce(p.track, 'HSC') as track,
      coalesce(p.study_group, '') as study_group,
      coalesce(p.public, true) as is_public,
      u.created_at::date as joined_date
    from auth.users u
    left join public.profiles p on p.user_id = u.id
    order by u.created_at desc
    limit 10
  ) t;

  -- 14-day daily activity series
  select coalesce(jsonb_agg(row_to_json(t) order by t.date), '[]'::jsonb)
  into v_daily
  from (
    with series as (
      select generate_series(current_date - 13, current_date, interval '1 day')::date as d
    ), agg as (
      select
        public.safe_day(d.id) as day,
        d.user_id,
        coalesce((select sum(public.num(x->'min', 0, 240)) from jsonb_array_elements(public.arr(d.data->'s')) x), 0) as m
      from public.docs d
      where d.id <> 'setup' and public.safe_day(d.id) >= current_date - 13
    )
    select
      s.d as date,
      count(distinct a.user_id) filter (where a.m > 0) as active_users,
      round((coalesce(sum(a.m), 0) / 60.0)::numeric, 1) as total_hours
    from series s
    left join agg a on a.day = s.d
    group by s.d
  ) t;

  -- Suspicious / Fair-Play flags (last 14d: >= 12h manual log or >= 6 manual entries in one day)
  select coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb)
  into v_flags
  from (
    select
      coalesce(p.display_name, 'Hunter') as display_name,
      coalesce(p.username, 'unknown') as username,
      coalesce(p.public, true) as is_public,
      public.safe_day(d.id) as flag_date,
      round((coalesce((select sum(public.num(x->'min', 0, 240)) from jsonb_array_elements(public.arr(d.data->'s')) x where coalesce(x->>'t', '') <> '1'), 0) / 60.0)::numeric, 1) as manual_hours,
      coalesce((select count(*) from jsonb_array_elements(public.arr(d.data->'s')) x where coalesce(x->>'t', '') <> '1'), 0) as manual_entries
    from public.docs d
    left join public.profiles p on p.user_id = d.user_id
    where d.id <> 'setup'
      and public.safe_day(d.id) >= current_date - 13
      and (
        coalesce((select sum(public.num(x->'min', 0, 240)) from jsonb_array_elements(public.arr(d.data->'s')) x where coalesce(x->>'t', '') <> '1'), 0) >= 720
        or coalesce((select count(*) from jsonb_array_elements(public.arr(d.data->'s')) x where coalesce(x->>'t', '') <> '1'), 0) >= 6
      )
    order by flag_date desc
    limit 25
  ) t;

  return jsonb_build_object(
    'total_users', v_total_users,
    'new_users_today', v_new_today,
    'new_users_7d', v_new_7d,
    'active_users_today', v_active_today,
    'active_users_7d', v_active_7d,
    'total_study_hours_today', v_hours_today,
    'total_study_hours_7d', v_hours_7d,
    'total_study_hours_all_time', v_hours_all,
    'track_breakdown', v_tracks,
    'recent_signups', v_recent,
    'daily_activity_14d', v_daily,
    'suspicious_flags', v_flags,
    'generated_at', now()
  );
end $$;

revoke execute on function public.get_admin_overview() from public, anon;
grant execute on function public.get_admin_overview() to authenticated;

-- 4. Owner-Only Moderation RPC (hide/restore flagged account on Leaderboard)
create or replace function public.admin_set_leaderboard_visibility(
  target_username text,
  is_visible boolean
) returns boolean
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if (select auth.uid()) is null or not exists (
    select 1 from public.admin_users where user_id = (select auth.uid())
  ) then
    raise exception 'Unauthorized';
  end if;

  if trim(coalesce(target_username, '')) !~ '^[a-zA-Z0-9_]{3,24}$' then
    raise exception 'Invalid username';
  end if;

  update public.profiles
  set public = is_visible
  where lower(username) = lower(trim(target_username));

  return found;
end $$;

revoke execute on function public.admin_set_leaderboard_visibility(text, boolean) from public, anon;
grant execute on function public.admin_set_leaderboard_visibility(text, boolean) to authenticated;

-- ============================================================================
-- 5. PROMOTE ONLY YOUR OWN ACCOUNT TO ADMIN (run manually once, replacing email):
--
--   insert into public.admin_users (user_id)
--   select id from auth.users where email = 'YOUR_ADMIN_EMAIL@example.com'
--   on conflict (user_id) do nothing;
--
-- ============================================================================
