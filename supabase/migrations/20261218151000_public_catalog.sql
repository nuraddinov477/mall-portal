-- Stage 1.2: the public catalog (floors, categories, shops, mall info, QR codes).
-- Visitors (anon) and signed-in users may only READ public rows.
-- Nobody can write through the API yet: staff roles and their policies come in Stage 2.

-- Keeps updated_at current on every UPDATE.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Floors: one row per floor; the SVG file holds one shape per shop.
create table public.floors (
  id         bigint generated always as identity primary key,
  level      smallint not null unique,
  name_uz    text not null check (length(name_uz) between 1 and 60),
  name_ru    text check (length(name_ru) between 1 and 60),
  svg_path   text not null check (svg_path ~ '^/maps/[a-z0-9-]+\.svg$'),
  created_at timestamptz not null default now()
);

-- Categories: the 6 sections on the home page (F2).
create table public.categories (
  id         bigint generated always as identity primary key,
  slug       text not null unique check (slug ~ '^[a-z0-9-]{1,40}$'),
  name_uz    text not null check (length(name_uz) between 1 and 60),
  name_ru    text not null check (length(name_ru) between 1 and 60),
  sort_order smallint not null default 0,
  created_at timestamptz not null default now()
);

-- Shops (F6-F9, F13, F16, F17). Russian texts may be empty: the site then shows the Uzbek one.
create table public.shops (
  id             bigint generated always as identity primary key,
  slug           text not null unique check (slug ~ '^[a-z0-9-]{1,60}$'),
  name           text not null check (length(name) between 1 and 80),
  name_alt       text check (length(name_alt) between 1 and 80),
  keywords       text[] not null default '{}',
  description_uz text check (length(description_uz) <= 500),
  description_ru text check (length(description_ru) <= 500),
  location_uz    text check (length(location_uz) <= 120),
  location_ru    text check (length(location_ru) <= 120),
  floor_id       bigint not null references public.floors (id) on delete restrict,
  map_shape_id   text check (map_shape_id ~ '^[a-z0-9-]{1,40}$'),
  opens_at       time,
  closes_at      time,
  phone          text check (phone ~ '^\+?[0-9]{7,15}$'),
  telegram       text check (telegram ~ '^[A-Za-z0-9_]{5,32}$'),
  image_path     text check (length(image_path) <= 300),
  is_hidden      boolean not null default false,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (floor_id, map_shape_id)
);

create index shops_floor_id_idx on public.shops (floor_id);

create trigger shops_set_updated_at
  before update on public.shops
  for each row execute function public.set_updated_at();

-- One shop can be in several categories (F9).
create table public.shop_categories (
  shop_id     bigint not null references public.shops (id) on delete cascade,
  category_id bigint not null references public.categories (id) on delete cascade,
  primary key (shop_id, category_id)
);

create index shop_categories_category_id_idx on public.shop_categories (category_id);

-- Mall info: exactly one row (F3, F36). The primary key can only be true.
create table public.mall_info (
  id          boolean primary key default true check (id),
  name_uz     text not null check (length(name_uz) between 1 and 80),
  name_ru     text check (length(name_ru) between 1 and 80),
  address_uz  text check (length(address_uz) <= 200),
  address_ru  text check (length(address_ru) <= 200),
  phone       text check (phone ~ '^\+?[0-9]{7,15}$'),
  telegram    text check (telegram ~ '^[A-Za-z0-9_]{5,32}$'),
  opens_at    time,
  closes_at   time,
  banner_path text check (length(banner_path) <= 300),
  updated_at  timestamptz not null default now()
);

create trigger mall_info_set_updated_at
  before update on public.mall_info
  for each row execute function public.set_updated_at();

-- QR codes (F32). Not public: only the server reads them when it counts visits.
create table public.qr_codes (
  id         bigint generated always as identity primary key,
  slug       text not null unique check (slug ~ '^[a-z0-9-]{1,40}$'),
  name       text not null check (length(name) between 1 and 60),
  created_at timestamptz not null default now()
);

-- Row Level Security: on for every table. Without a policy, nobody gets a row.
alter table public.floors          enable row level security;
alter table public.categories      enable row level security;
alter table public.shops           enable row level security;
alter table public.shop_categories enable row level security;
alter table public.mall_info       enable row level security;
alter table public.qr_codes        enable row level security;

-- Second lock: the API roles get SELECT only, so a policy mistake still cannot allow writes.
revoke all on public.floors, public.categories, public.shops, public.shop_categories,
  public.mall_info, public.qr_codes from anon, authenticated;
grant select on public.floors, public.categories, public.shops, public.shop_categories,
  public.mall_info to anon, authenticated;

create policy "Anyone can read floors"
  on public.floors for select to anon, authenticated
  using (true);

create policy "Anyone can read categories"
  on public.categories for select to anon, authenticated
  using (true);

create policy "Anyone can read visible shops"
  on public.shops for select to anon, authenticated
  using (not is_hidden);

-- A hidden shop's category links stay hidden too.
create policy "Anyone can read categories of visible shops"
  on public.shop_categories for select to anon, authenticated
  using (exists (
    select 1 from public.shops s
    where s.id = shop_categories.shop_id and not s.is_hidden
  ));

create policy "Anyone can read mall info"
  on public.mall_info for select to anon, authenticated
  using (true);
