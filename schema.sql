create table if not exists public.docs (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null check (id ~ '^(setup|d\d{4}-\d{2}-\d{2})$'),
  data jsonb not null check (pg_column_size(data) < 100000),
  primary key (user_id, id)
);
alter table public.docs enable row level security;
create policy "own rows" on public.docs for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.docs to authenticated;
create or replace function public.delete_me() returns void language sql security definer set search_path = ''
  as $$ delete from auth.users where id = auth.uid() $$;
revoke execute on function public.delete_me() from public, anon;
grant execute on function public.delete_me() to authenticated;
