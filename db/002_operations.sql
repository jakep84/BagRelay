-- Apply after bootstrap.sql, only to a dedicated BagRelay project.
begin;
alter table public.quotes add column if not exists tracking_token_hash text unique check (tracking_token_hash is null or tracking_token_hash ~ '^[0-9a-f]{64}$');
alter table public.quotes add column if not exists tracking_expires_at timestamptz;
alter table public.quotes add column if not exists fulfillment_status text not null default 'awaiting_payment' check (fulfillment_status in ('awaiting_payment','picked_up','in_transit','delivered'));
alter table public.quotes add column if not exists release_verified_at timestamptz;
alter table public.quotes add column if not exists updated_at timestamptz not null default now();
create table if not exists public.quote_events (
  id bigint generated always as identity primary key,
  quote_id uuid not null references public.quotes(id) on delete cascade,
  event_type text not null check (event_type in ('requested','approved','cancelled','tracking_reissued','picked_up','in_transit','delivered')),
  actor uuid,
  created_at timestamptz not null default now()
);
create index if not exists quote_events_quote_idx on public.quote_events(quote_id, id);
alter table public.quote_events enable row level security;
revoke all on public.quote_events from public, anon, authenticated, service_role;
grant select, insert on public.quote_events to service_role;
-- One transaction: create a quote and record its initial event. Only hashes are stored.
create or replace function public.submit_quote_v2(payload jsonb) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare result uuid; normalized_email text := lower(trim(payload->>'email'));
begin
  if coalesce(payload->>'tracking_token_hash','') !~ '^[0-9a-f]{64}$' then raise exception 'Invalid tracking hash'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(normalized_email));
  if (select count(*) from public.quotes q where q.email=normalized_email and q.created_at > now()-interval '15 minutes') >= 3 then return null; end if;
  insert into public.quotes(airport,name,email,item,destination,type,bags,priority,release_confirmed,tracking_token_hash,tracking_expires_at)
  values(payload->>'airport',payload->>'name',normalized_email,payload->>'item',payload->>'destination',payload->>'type',(payload->>'bags')::int,(payload->>'priority')::boolean,(payload->>'release_confirmed')::boolean,payload->>'tracking_token_hash',now()+interval '90 days') returning id into result;
  insert into public.quote_events(quote_id,event_type) values(result,'requested');
  return result;
end; $$;
-- Atomic transitions. No arbitrary statuses, no manual mark-paid, and no cancellation after approval.
create or replace function public.ops_transition(p_id uuid,p_actor uuid,p_action text,p_amount integer default null,p_hash text default null,p_verified boolean default false) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare q public.quotes%rowtype; event text;
begin
  if p_actor is null then raise exception 'Actor required'; end if;
  select * into q from public.quotes where id=p_id for update;
  if not found then return null; end if;
  if p_action='approve' and q.status='requested' and p_verified is true and p_amount between 100 and 100000 and p_hash ~ '^[0-9a-f]{64}$' then
    update public.quotes set status='approved',approved_amount_cents=p_amount,payment_token_hash=p_hash,payment_token_expires_at=now()+interval '48 hours',release_verified_at=now(),updated_at=now() where id=p_id;
    event:='approved';
  elsif p_action='decline' and q.status='requested' then
    update public.quotes set status='cancelled',updated_at=now() where id=p_id; event:='cancelled';
  elsif p_action='reissue_tracking' and p_hash ~ '^[0-9a-f]{64}$' then
    update public.quotes set tracking_token_hash=p_hash,tracking_expires_at=now()+interval '90 days',updated_at=now() where id=p_id; event:='tracking_reissued';
  elsif p_action='picked_up' and q.status='paid' and q.fulfillment_status='awaiting_payment' and q.release_verified_at is not null then
    update public.quotes set fulfillment_status='picked_up',updated_at=now() where id=p_id; event:='picked_up';
  elsif p_action='in_transit' and q.status='paid' and q.fulfillment_status='picked_up' then
    update public.quotes set fulfillment_status='in_transit',updated_at=now() where id=p_id; event:='in_transit';
  elsif p_action='delivered' and q.status='paid' and q.fulfillment_status='in_transit' then
    update public.quotes set fulfillment_status='delivered',status='fulfilled',updated_at=now() where id=p_id; event:='delivered';
  else return null;
  end if;
  insert into public.quote_events(quote_id,event_type,actor) values(p_id,event,p_actor);
  return jsonb_build_object('id',p_id,'event',event);
end; $$;
-- A credential lookup returns only a small public-facing projection, never PII or hashes.
create or replace function public.track_quote(p_hash text) returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object('airport',q.airport,'delivery_type',q.type,'status',q.status,'fulfillment_status',q.fulfillment_status,'created_at',q.created_at,'paid_at',q.paid_at,'events',coalesce((select jsonb_agg(jsonb_build_object('event',e.event_type,'at',e.created_at) order by e.id) from public.quote_events e where e.quote_id=q.id and e.event_type<>'tracking_reissued'),'[]'::jsonb))
  from public.quotes q where p_hash ~ '^[0-9a-f]{64}$' and q.tracking_token_hash=p_hash and q.tracking_expires_at>now();
$$;
revoke all on function public.submit_quote_v2(jsonb), public.ops_transition(uuid,uuid,text,integer,text,boolean), public.track_quote(text) from public,anon,authenticated,service_role;
grant execute on function public.submit_quote_v2(jsonb), public.ops_transition(uuid,uuid,text,integer,text,boolean), public.track_quote(text) to service_role;
commit;
