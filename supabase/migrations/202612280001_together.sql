-- Each participant explicitly accepts sharing dish scores, not profile or journal rows.
create schema if not exists mogu_together_private;
revoke all on schema mogu_together_private from public, anon, authenticated;
grant usage on schema mogu_together_private to authenticated;
create table if not exists mogu_together_private.pairs (
 code uuid primary key default gen_random_uuid(),
 creator uuid not null references auth.users(id) on delete cascade,
 partner uuid references auth.users(id) on delete cascade,
 creator_scores jsonb not null default '{}'::jsonb,
 partner_scores jsonb not null default '{}'::jsonb,
 expires_at timestamptz not null default (now()+interval '24 hours'),
 check (creator is distinct from partner)
);
alter table mogu_together_private.pairs enable row level security;
revoke all on mogu_together_private.pairs from public, anon, authenticated;
create or replace function mogu_together_private.action(op text, invite text, scores jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid := auth.uid();
 p mogu_together_private.pairs%rowtype;
begin
 if u is null then raise exception 'Sign in required' using errcode='42501'; end if;
 if op not in ('status','create','join','sync','leave') or op is null then raise exception 'Invalid action'; end if;
 if op in ('create','join','sync') then
  if scores is null or jsonb_typeof(scores) <> 'object' or octet_length(scores::text)>50000 then raise exception 'Invalid scores'; end if;
  if exists(select 1 from jsonb_each(scores) e where e.key !~ '^[A-Za-z0-9_-]{1,80}$' or jsonb_typeof(e.value)<>'number') then raise exception 'Invalid scores'; end if;
  if exists(select 1 from jsonb_each_text(scores) e where e.value::numeric <> -100 and (e.value::numeric < -10 or e.value::numeric > 10)) then raise exception 'Invalid scores'; end if;
 end if;
 -- Serialize mutations so a user cannot be in two pairs at once.
 perform pg_advisory_xact_lock(649320815);
 delete from mogu_together_private.pairs where (creator=u or partner=u) and partner is null and expires_at<=now();
 select * into p from mogu_together_private.pairs where creator=u or partner=u;
 if op='leave' then
  delete from mogu_together_private.pairs where creator=u or partner=u;
  return jsonb_build_object('state','unlinked');
 elsif op='create' then
  if p.code is not null then raise exception 'Leave your existing connection first'; end if;
  insert into mogu_together_private.pairs(creator,creator_scores) values(u,scores) returning * into p;
 elsif op='join' then
  if p.code is not null then raise exception 'Leave your existing connection first'; end if;
  if invite is null or invite !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then raise exception 'Invalid or expired invite'; end if;
  update mogu_together_private.pairs set partner=u, partner_scores=scores where code=invite::uuid and partner is null and creator<>u and expires_at>now() returning * into p;
  if p.code is null then raise exception 'Invalid or expired invite'; end if;
 elsif op='sync' and p.code is not null then
  update mogu_together_private.pairs set creator_scores=case when creator=u then scores else creator_scores end,partner_scores=case when partner=u then scores else partner_scores end where code=p.code returning * into p;
 end if;
 if p.code is null then return jsonb_build_object('state','unlinked'); end if;
 if p.partner is null then return jsonb_build_object('state','pending','invite',p.code,'expires',p.expires_at); end if;
 return jsonb_build_object('state','linked','scores',case when p.creator=u then p.partner_scores else p.creator_scores end);
end
$$;
revoke all on function mogu_together_private.action(text,text,jsonb) from public,anon,authenticated;
grant execute on function mogu_together_private.action(text,text,jsonb) to authenticated;
create or replace function public.mogu_together_action(op text, invite text default null, scores jsonb default null)
returns jsonb language sql security invoker set search_path='' as $$
 select mogu_together_private.action(op,invite,scores)
$$;
revoke all on function public.mogu_together_action(text,text,jsonb) from public,anon,authenticated;
grant execute on function public.mogu_together_action(text,text,jsonb) to authenticated;
