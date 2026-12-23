create table public.profiles (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  username text unique not null check (username ~ '^[a-z0-9_]{3,20}$'),
  display_name text not null check (char_length(display_name) between 1 and 40),
  track text not null default 'HSC' check (char_length(track) <= 30),
  public boolean not null default true
);
alter table public.profiles enable row level security;
create policy "own profile" on public.profiles for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.profiles to authenticated;

create function public.arr(j jsonb) returns jsonb language sql immutable set search_path = ''
  as $$ select case when jsonb_typeof(j) = 'array' then j else '[]'::jsonb end $$;
create function public.num(j jsonb, d numeric, top numeric) returns numeric language sql immutable set search_path = ''
  as $$ select case when jsonb_typeof(j) = 'number' then least(greatest((j #>> '{}')::numeric, 0), top) else d end $$;
create function public.safe_day(t text) returns date language plpgsql immutable set search_path = ''
  as $$ begin return substr(t, 2)::date; exception when others then return null; end $$;

create function public.leaderboard(since date)
returns table(username text, display_name text, track text, xp bigint, minutes bigint, total_xp bigint, streak bigint, me boolean)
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
), runs as (
  select user_id, count(*) as n from (
    select user_id, day, day - (row_number() over (partition by user_id order by day))::int as g from days where m > 0
  ) x group by user_id, g having max(day) >= current_date - 1
)
select p.username, p.display_name, p.track,
  coalesce(sum(d.xp) filter (where d.day >= since), 0)::bigint,
  coalesce(sum(d.m) filter (where d.day >= since), 0)::bigint,
  coalesce(sum(d.xp), 0)::bigint,
  coalesce((select max(n) from runs r where r.user_id = p.user_id), 0)::bigint,
  p.user_id = auth.uid()
from public.profiles p left join days d on d.user_id = p.user_id
where p.public or p.user_id = auth.uid()
group by p.user_id
order by 4 desc, 6 desc limit 200
$$;
revoke execute on function public.leaderboard(date) from public, anon;
grant execute on function public.leaderboard(date) to authenticated;
