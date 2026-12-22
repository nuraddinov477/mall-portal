-- Security review of 0.3.0 (2026-12-22): two small database fixes.

-- L4: rate_limit_hit() deletes old windows on every call (`where window_start < ...`).
-- The primary key starts with `key`, so that delete scanned the whole table.
create index rate_limits_window_start_idx on public.rate_limits (window_start);

-- P2: the promotions policy let a visitor read approved promotions that had not started
-- yet (through the API with the public key); only the site code checked `starts_on`.
-- Now the policy checks it too. Staff are not affected: they have their own policy.
alter policy "Anyone can read approved current promotions"
  on public.promotions
  using (
    status = 'approved'
    and starts_on <= (now() at time zone 'Asia/Tashkent')::date
    and ends_on >= (now() at time zone 'Asia/Tashkent')::date
    and (shop_id is null or exists (
      select 1 from public.shops s
      where s.id = promotions.shop_id and not s.is_hidden
    ))
  );
