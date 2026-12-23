-- ============================================================================
-- Arise System: Strictly Unique, Case-Insensitive @username Migration
-- File: supabase/migrations/unique_usernames.sql
-- Safe & idempotent — preserves akid_owner and all existing user accounts.
-- ============================================================================

-- 1. Safely resolve any existing case-insensitive duplicate usernames
--    (keeps the oldest account intact, ALWAYS protects 'akid_owner', only suffixes newer duplicates)
do $$
declare
  dup record;
  candidate text;
  suffix text;
  tries integer;
begin
  -- First normalize existing handles to lowercase/trimmed only when safe
  for dup in
    with ranked as (
      select
        user_id,
        username,
        lower(trim(username)) as norm,
        row_number() over (
          partition by lower(trim(username))
          order by
            case when lower(trim(username)) = 'akid_owner' and username = 'akid_owner' then 0 else 1 end,
            user_id asc
        ) as rn
      from public.profiles
    )
    select user_id, username, norm, rn
    from ranked
    where rn > 1 or username <> norm
    order by rn asc
  loop
    if dup.rn = 1 and lower(trim(dup.username)) <> 'akid_owner' then
      update public.profiles
      set username = dup.norm
      where user_id = dup.user_id;
    elsif dup.rn > 1 and dup.username <> 'akid_owner' then
      tries := 0;
      loop
        tries := tries + 1;
        suffix := '_' || substr(md5(dup.user_id::text || tries::text), 1, 4);
        candidate := substr(regexp_replace(dup.norm, '[^a-z0-9_]', '', 'g'), 1, 24 - length(suffix)) || suffix;
        if not exists (
          select 1 from public.profiles where lower(username) = candidate
        ) then
          update public.profiles set username = candidate where user_id = dup.user_id;
          exit;
        end if;
        exit when tries >= 20;
      end loop;
    end if;
  end loop;
end $$;

-- 2. Enforce strict lowercase username format CHECK constraint (^[a-z0-9_]{3,24}$)
alter table public.profiles drop constraint if exists profiles_username_check;
alter table public.profiles
  add constraint profiles_username_check check (username ~ '^[a-z0-9_]{3,24}$');

-- 3. Case-insensitive UNIQUE index (blocks Akid_Owner / AKID_OWNER / akid_owner collisions!)
create unique index if not exists profiles_username_lower_unique
  on public.profiles (lower(username));

-- 4. BEFORE INSERT OR UPDATE trigger: normalize username, enforce format, block reserved names
--    (keeps all existing security_lockdown.sql profile validations intact; akid_owner is allowed)
create or replace function public.validate_profile() returns trigger
language plpgsql set search_path = public, pg_temp
as $$
declare
  reserved_names constant text[] := array[
    'admin', 'system', 'arise', 'arise_system',
    'support', 'moderator', 'official', 'root', 'null', 'undefined'
  ];
begin
  -- Accept letters/numbers/underscore (3-24) and ALWAYS normalize strictly lowercase
  new.username := trim(coalesce(new.username, ''));
  if new.username !~ '^[a-zA-Z0-9_]{3,24}$' then
    raise exception 'Username must be 3-24 characters (letters, numbers, underscore).';
  end if;
  new.username := lower(new.username);

  -- Block reserved impersonation handles (akid_owner is NOT in this list)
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

-- 5. Minimal, privacy-safe availability check RPC (returns ONLY boolean — zero emails/names/IDs!)
create or replace function public.is_username_available(candidate text)
returns boolean
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare
  v_clean text := lower(trim(coalesce(candidate, '')));
  v_uid uuid := (select auth.uid());
  reserved_names constant text[] := array[
    'admin', 'system', 'arise', 'arise_system',
    'support', 'moderator', 'official', 'root', 'null', 'undefined'
  ];
begin
  if v_clean !~ '^[a-z0-9_]{3,24}$' then
    return false;
  end if;

  if v_clean = any(reserved_names) then
    return false;
  end if;

  return not exists (
    select 1
    from public.profiles p
    where lower(p.username) = v_clean
      and (v_uid is null or p.user_id <> v_uid)
  );
end $$;

revoke execute on function public.is_username_available(text) from public;
grant execute on function public.is_username_available(text) to anon, authenticated;
