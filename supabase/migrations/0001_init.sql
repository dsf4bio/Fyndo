-- FYNDO operational schema. Only the server reaches it, with the secret key:
-- RLS is on and has no policies, so the public API roles can read nothing.

create table markets (
  code text primary key,
  enabled boolean not null default true,
  -- Partial override of defaultSettings in src/config/markets.ts, validated by the app.
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into markets (code) values ('IT');

-- Amazon content lives here for one hour at most. There is deliberately no price history:
-- the Associates programme forbids price tracking.
create table cache_entries (
  key text primary key,
  value jsonb not null,
  expires_at timestamptz not null
);
create index cache_entries_expires_at on cache_entries (expires_at);

create table rate_limits (
  key text not null,
  window_start timestamptz not null,
  hits integer not null default 1,
  expires_at timestamptz not null,
  primary key (key, window_start)
);
create index rate_limits_expires_at on rate_limits (expires_at);

create table api_calls (
  id bigint generated always as identity primary key,
  service text not null,
  operation text not null,
  market text not null,
  status text not null,
  duration_ms integer not null,
  created_at timestamptz not null default now()
);
create index api_calls_created_at on api_calls (created_at);

alter table markets enable row level security;
alter table cache_entries enable row level security;
alter table rate_limits enable row level security;
alter table api_calls enable row level security;

-- Counts one hit in the current fixed window. Returns false once the limit is exceeded.
create function hit_rate_limit(p_key text, p_limit integer, p_window_seconds integer)
returns boolean
language sql
set search_path = public
as $$
  insert into rate_limits as r (key, window_start, expires_at)
  values (
    p_key,
    to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds),
    now() + make_interval(secs => p_window_seconds * 2)
  )
  on conflict (key, window_start) do update set hits = r.hits + 1
  returning hits <= p_limit;
$$;

-- Stores an entry and removes everything already expired.
create function set_cache(p_key text, p_value jsonb, p_ttl_seconds integer)
returns void
language sql
set search_path = public
as $$
  delete from cache_entries where expires_at < now() and key <> p_key;
  delete from rate_limits where expires_at < now();
  delete from api_calls where created_at < now() - interval '30 days';
  insert into cache_entries (key, value, expires_at)
  values (p_key, p_value, now() + make_interval(secs => p_ttl_seconds))
  on conflict (key) do update set value = excluded.value, expires_at = excluded.expires_at;
$$;

revoke execute on function hit_rate_limit(text, integer, integer) from public;
revoke execute on function set_cache(text, jsonb, integer) from public;
do $$ begin
  if exists (select from pg_roles where rolname = 'service_role') then
    revoke execute on function hit_rate_limit(text, integer, integer) from anon, authenticated;
    revoke execute on function set_cache(text, jsonb, integer) from anon, authenticated;
    grant execute on function hit_rate_limit(text, integer, integer) to service_role;
    grant execute on function set_cache(text, jsonb, integer) to service_role;
    grant select, insert, update, delete on markets, cache_entries, rate_limits, api_calls to service_role;
  end if;
end $$;
