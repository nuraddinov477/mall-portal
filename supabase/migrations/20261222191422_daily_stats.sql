-- Stage 3.1: anonymous daily counters (F31, F32). One row per day, metric and key, never one
-- row per click: nothing about a visitor is stored (N16) and the table stays small.
--   visit      ''                 one browser tab session
--   qr         qr_codes.slug      a visit that came from that QR code
--   search     'section:<slug>', 'shop:<slug>', 'found' or 'none'; never the typed text
--   shop       shops.slug         a shop page was opened
--   contact    shops.slug, 'mall' a phone or Telegram button was pressed
--   promotion  ''                 the promotions page was opened
create table public.daily_stats (
  day    date not null,
  metric text not null check (metric in ('visit', 'qr', 'search', 'shop', 'contact', 'promotion')),
  key    text not null default '' check (length(key) <= 100),
  hits   integer not null default 0 check (hits >= 0),
  primary key (day, metric, key)
);

alter table public.daily_stats enable row level security;
revoke all on public.daily_stats from anon, authenticated;
grant select on public.daily_stats to authenticated;

create policy "Staff can read daily stats"
  on public.daily_stats for select to authenticated
  using ((select private.is_staff()));

-- Adds 1 to today's counter (Tashkent date). False, and nothing is written, when the key is
-- not something that exists: /api/track is public, so a made-up key must not create rows.
create function public.track_event(p_metric text, p_key text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  known boolean;
begin
  known := case p_metric
    when 'visit' then p_key = ''
    when 'promotion' then p_key = ''
    when 'qr' then exists (select 1 from public.qr_codes where slug = p_key)
    when 'shop' then exists (select 1 from public.shops where slug = p_key and not is_hidden)
    when 'contact' then p_key = 'mall'
      or exists (select 1 from public.shops where slug = p_key and not is_hidden)
    when 'search' then p_key in ('found', 'none')
      or exists (select 1 from public.shops where 'shop:' || slug = p_key and not is_hidden)
      or exists (select 1 from public.categories where 'section:' || slug = p_key)
    else false
  end;
  if known is not true then return false; end if;

  insert into public.daily_stats as s (day, metric, key, hits)
  values ((now() at time zone 'Asia/Tashkent')::date, p_metric, p_key, 1)
  on conflict (day, metric, key) do update set hits = s.hits + 1;
  return true;
end;
$$;

revoke execute on function public.track_event(text, text) from public, anon, authenticated;
grant execute on function public.track_event(text, text) to service_role;
