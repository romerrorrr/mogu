-- Private scheduled base menu; the client refines this using live feedback and explicit selections.
-- Run scripts/weekly-foods.mjs output first to refresh the generic catalog.
create or replace function mogu_private.generate_week(m date) returns void language sql set search_path='' as $$
with prefs as (
 select user_id,coalesce(data->>'city','Hangzhou') city,
 regexp_split_to_array(lower(data->>'likes'),'[,;\n]') likes,
 regexp_split_to_array(lower(concat_ws(',',data->>'avoid',data->>'caution')),'[,;\n]') avoid,
 coalesce((data->>'heart')='true',lower(data->>'goals') ~ 'cholesterol|colesterol|ldl',false) heart,
 coalesce(data->'favoriteIds','[]'::jsonb) favorites
 from public.meal_profiles
), recent as (
 select user_id,data->>'dishId' dish,data,
 row_number() over(partition by user_id,data->>'dishId' order by data->>'date' desc,id) n
 from public.meal_entries where data->>'dishId' is not null and data->>'date'<to_char(m,'YYYY-MM-DD') and coalesce(data->>'journalOnly','false')<>'true'
), feedback as (
 select user_id,dish,sum(case data->>'rating' when 'Loved' then 2 when 'Liked' then 1 when 'Not for me' then -5 else 0 end)+sum(case data->>'feedback' when 'Too rich' then -0.5 when 'Hard to find' then -0.7 when 'Would order again' then 0.35 else 0 end) score
 from recent where n<=4 group by user_id,dish
), ranked as (
 select p.user_id,p.city,f.id,f.slot,row_number() over(partition by p.user_id,f.slot order by
 (least(2,(select count(*) from unnest(p.likes) t where (length(trim(t))>1 or trim(t) ~ '[一-鿿]') and strpos(f.words,trim(t))>0))
 + case when p.heart then f.priority*0.7 else 0 end
 + case when p.favorites ? f.id then 0.8 else 0 end
 + greatest(-6,least(2,coalesce(b.score,0))) + random()*2) desc,f.id) as n
 from prefs p join mogu_private.foods f on p.city=any(f.cities)
 left join feedback b on b.user_id=p.user_id and b.dish=f.id
 where not exists(select from unnest(p.avoid) t where (length(trim(t))>1 or trim(t) ~ '[一-鿿]') and strpos(f.words,trim(t))>0)
), chosen as (
 select *,row_number() over(partition by user_id,slot order by random())::int-1 as day from ranked where n<=7
)
insert into public.meal_weeks(user_id,monday,city,plan)
 select user_id,m,city,jsonb_object_agg(to_char(m+day,'YYYY-MM-DD')||slot,id)
 from chosen group by user_id,city on conflict do nothing;
$$;
revoke all on function mogu_private.generate_week(date) from public,anon,authenticated;

