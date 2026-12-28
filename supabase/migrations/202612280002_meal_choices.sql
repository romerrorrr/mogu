-- Store deliberate choices separately from preference snapshots and weekly suggestions.
-- Old selections in meal_profiles.data.choice remain readable as a client fallback.
create table public.meal_choices (
  user_id uuid not null references auth.users(id) on delete cascade,
  meal_date date not null,
  slot text not null check (slot in ('Breakfast','Lunch','Dinner','Snack','Drink','Treat')),
  dish_id text not null check (dish_id ~ '^[a-zA-Z0-9-]{1,100}$'),
  primary key (user_id, meal_date, slot)
);
alter table public.meal_choices enable row level security;
revoke all on public.meal_choices from public, anon, authenticated;
grant select, insert, update on public.meal_choices to authenticated;
create policy read_own_meal_choices on public.meal_choices
 for select to authenticated using ((select auth.uid()) = user_id);
create policy insert_own_meal_choices on public.meal_choices
 for insert to authenticated with check ((select auth.uid()) = user_id);
create policy update_own_meal_choices on public.meal_choices
 for update to authenticated using ((select auth.uid()) = user_id)
 with check ((select auth.uid()) = user_id);
