-- Review, then run in a dedicated BagRelay Supabase development project.
-- Do not apply to any unrelated application's database.
begin;
create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  airport text not null check (airport in ('DCA','IAD')),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 254),
  item text not null check (char_length(item) between 1 and 200),
  destination text not null check (char_length(destination) between 1 and 160),
  type text not null check (type in ('local','shipping')),
  bags integer not null check (bags between 1 and 10),
  priority boolean not null default false,
  release_confirmed boolean not null check (release_confirmed),
  status text not null default 'requested' check (status in ('requested','approved','payment_failed','paid','cancelled','fulfilled')),
  approved_amount_cents integer check (approved_amount_cents between 100 and 100000),
  payment_token_hash text unique check (payment_token_hash is null or payment_token_hash ~ '^[0-9a-f]{64}$'),
  payment_token_expires_at timestamptz,
  stripe_checkout_id text unique,
  paid_at timestamptz,
  check (status not in ('approved','payment_failed','paid','fulfilled') or (approved_amount_cents is not null and payment_token_hash is not null and payment_token_expires_at is not null))
);
create index if not exists quote_email_recent_idx on public.quotes (email,created_at desc);
alter table public.quotes enable row level security;
revoke all on public.quotes from public, anon, authenticated, service_role;
grant select, insert, update on public.quotes to service_role;
-- The server validates the payload, and the database enforces constraints.
-- Serialize per email and limit repeats (not a substitute for production bot protection).
create or replace function public.submit_quote(payload jsonb) returns uuid
language plpgsql security invoker set search_path = ''
as $$
declare
  result uuid;
  normalized_email text := lower(trim(payload->>'email'));
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(normalized_email));
  if (select count(*) from public.quotes q where q.email=normalized_email and q.created_at > now()-interval '15 minutes') >= 3 then
    return null;
  end if;
  insert into public.quotes(airport,name,email,item,destination,type,bags,priority,release_confirmed)
  values(payload->>'airport',payload->>'name',normalized_email,payload->>'item',payload->>'destination',payload->>'type',(payload->>'bags')::int,(payload->>'priority')::boolean,(payload->>'release_confirmed')::boolean)
  returning id into result;
  return result;
end;
$$;
revoke all on function public.submit_quote(jsonb) from public, anon, authenticated, service_role;
grant execute on function public.submit_quote(jsonb) to service_role;
commit;
