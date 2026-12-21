-- Stage 2.8: our own rate limit (N14). Supabase sees every admin login as coming from
-- one Vercel IP, and the bot has no IP at all, so we count in Postgres: fixed windows,
-- one row per (key, window). Only the server code with the secret key (service_role)
-- may call the function; the tables are closed to every API role.
create table public.rate_limits (
  key          text not null check (length(key) <= 200),
  window_start timestamptz not null,
  hits         integer not null default 0,
  primary key (key, window_start)
);

alter table public.rate_limits enable row level security;
revoke all on public.rate_limits from anon, authenticated;

-- Counts one hit; true while the key is within p_max hits in the current window.
create function public.rate_limit_hit(p_key text, p_window_seconds integer, p_max integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  w timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  n integer;
begin
  if p_window_seconds < 1 or p_max < 1 then raise exception 'bad limit'; end if;
  -- Old windows are of no use: clean them here, so no extra cron is needed.
  delete from public.rate_limits where window_start < now() - interval '1 day';
  insert into public.rate_limits as r (key, window_start, hits)
  values (p_key, w, 1)
  on conflict (key, window_start) do update set hits = r.hits + 1
  returning hits into n;
  return n <= p_max;
end;
$$;

revoke execute on function public.rate_limit_hit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.rate_limit_hit(text, integer, integer) to service_role;
