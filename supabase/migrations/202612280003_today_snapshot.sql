-- A single authenticated read for Today. No cached or shared account data.
create function public.mogu_today_snapshot()
returns jsonb
language sql stable security invoker set search_path = ''
as $$
with viewer as (
 select auth.uid() as uid
), settings as (
 select coalesce((select p.data from public.meal_profiles p where p.user_id=v.uid),'{}'::jsonb) as profile, v.uid
 from viewer v
)
select pg_catalog.jsonb_build_object(
 'profile', s.profile,
 'entries', coalesce((
   select pg_catalog.jsonb_agg(e.data order by e.data->>'date',e.data->>'loggedAt' nulls first,e.id)
   from (select m.id,m.data from public.meal_entries m where m.user_id=s.uid order by m.data->>'date' desc,m.data->>'loggedAt' desc nulls last,m.id desc limit 1000) e
 ), '[]'::jsonb),
 'choices', coalesce((
   select pg_catalog.jsonb_object_agg(c.meal_date::text||c.slot,c.dish_id)
   from public.meal_choices c where c.user_id=s.uid
 ), '{}'::jsonb),
 'weeks', coalesce((
   select pg_catalog.jsonb_object_agg(w.monday::text,w.plan)
   from (select m.monday,m.plan from public.meal_weeks m
         where m.user_id=s.uid and m.city=coalesce(s.profile->>'city','Hangzhou')
         order by m.monday desc limit 8) w
 ), '{}'::jsonb)
) from settings s where s.uid is not null;
$$;
revoke all on function public.mogu_today_snapshot() from public, anon, authenticated;
grant execute on function public.mogu_today_snapshot() to authenticated;
