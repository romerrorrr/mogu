-- Authenticated users may access only their own rows.
create table public.meal_entries (
 user_id uuid not null references auth.users(id) on delete cascade,
 id text not null check (char_length(id) between 1 and 128),
 data jsonb not null check (jsonb_typeof(data) = 'object'),
 primary key(user_id,id)
);
create table public.meal_profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object')
);
alter table public.meal_entries enable row level security;
alter table public.meal_profiles enable row level security;
revoke all on table public.meal_entries, public.meal_profiles from public, anon, authenticated;
grant select, insert, update, delete on table public.meal_entries, public.meal_profiles to authenticated;
create policy "Own entries only" on public.meal_entries for all to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
create policy "Own profile only" on public.meal_profiles for all to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
