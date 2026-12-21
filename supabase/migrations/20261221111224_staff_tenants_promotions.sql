-- Stage 2.1: staff roles, tenants, promotions and the audit log, with RLS by role.
--
-- Who may do what (PRD section 3, N13, F27):
--   visitor (anon)      reads the catalog and approved promotions that have not ended
--   content manager     edits shops, mall info and promotions; reads the audit log
--   superadmin          the same, plus staff and tenants (grants and revokes access)
--   tenant              no database access at all: only the bot's server code, with the
--                       secret key, works for them (ARCHITECTURE flow B)
-- A signed-in user with no active staff row gets nothing beyond what a visitor gets.

-- Helper functions live in a schema the Data API does not expose, so nobody can call
-- them over HTTP; RLS policies call them.
create schema private;
grant usage on schema private to authenticated;

-- Staff: one row per admin panel user (F27). Revoking access sets is_active = false;
-- the row stays so the audit log keeps saying who changed what.
create table public.staff (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  role       text not null check (role in ('superadmin', 'content_manager')),
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger staff_set_updated_at
  before update on public.staff
  for each row execute function public.set_updated_at();

-- SECURITY DEFINER: runs as the table owner, so reading public.staff here is not
-- itself limited by the staff policies (that would loop forever).
create function private.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.staff
    where user_id = auth.uid() and is_active
  );
$$;

create function private.is_superadmin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.staff
    where user_id = auth.uid() and is_active and role = 'superadmin'
  );
$$;

revoke execute on function private.is_staff(), private.is_superadmin() from public;
grant execute on function private.is_staff(), private.is_superadmin() to authenticated;

-- Tenants: shop representatives who send promotions through the bot (F24, N17).
-- No phone number (decisions.md, 2026-12-21). The superadmin creates a row with a
-- one-time invite code; only its SHA-256 hash is stored, and the bot fills in the
-- Telegram ID and the consent time when the tenant opens the link and taps "Roziman".
-- Revoking access deletes the row, so the personal data goes with it (N17).
create table public.tenants (
  id                bigint generated always as identity primary key,
  shop_id           bigint not null references public.shops (id) on delete cascade,
  display_name      text not null check (length(display_name) between 1 and 80),
  telegram_id       bigint unique check (telegram_id > 0),
  consent_at        timestamptz,
  invite_code_hash  text unique check (invite_code_hash ~ '^[0-9a-f]{64}$'),
  invite_expires_at timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  -- No Telegram ID without consent.
  check (telegram_id is null or consent_at is not null),
  -- An invite code always has an expiry, and an expiry always has a code.
  check ((invite_code_hash is null) = (invite_expires_at is null))
);

create index tenants_shop_id_idx on public.tenants (shop_id);

create trigger tenants_set_updated_at
  before update on public.tenants
  for each row execute function public.set_updated_at();

-- Promotions (F18-F20, F24, F29). shop_id is empty for a promotion of the whole mall.
-- The tenant writes in one language (source_lang); the content manager may add the
-- other one. Without a translation the site shows the original (F29).
create table public.promotions (
  id            bigint generated always as identity primary key,
  shop_id       bigint references public.shops (id) on delete cascade,
  tenant_id     bigint references public.tenants (id) on delete set null,
  image_path    text check (length(image_path) <= 300),
  terms_uz      text check (length(terms_uz) between 1 and 1000),
  terms_ru      text check (length(terms_ru) between 1 and 1000),
  source_lang   text not null check (source_lang in ('uz', 'ru')),
  starts_on     date not null,
  ends_on       date not null,
  status        text not null default 'pending'
                check (status in ('pending', 'approved', 'rejected', 'cancelled')),
  reject_reason text check (length(reject_reason) between 1 and 300),
  reviewed_by   uuid references public.staff (user_id) on delete set null,
  reviewed_at   timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  check (ends_on >= starts_on),
  -- The text in the language it was sent in is always there.
  check ((source_lang = 'uz' and terms_uz is not null) or (source_lang = 'ru' and terms_ru is not null)),
  -- A rejection always says why (F25).
  check (status <> 'rejected' or reject_reason is not null)
);

create index promotions_shop_id_idx on public.promotions (shop_id);
create index promotions_status_ends_on_idx on public.promotions (status, ends_on);

create trigger promotions_set_updated_at
  before update on public.promotions
  for each row execute function public.set_updated_at();

-- Audit log (F30): who changed what, and when. Only the trigger below writes it;
-- through the API it can be read, never changed, not even by a superadmin.
create table public.audit_log (
  id         bigint generated always as identity primary key,
  actor_id   uuid references public.staff (user_id) on delete set null,
  table_name text not null,
  row_key    text,
  action     text not null check (action in ('insert', 'update', 'delete')),
  old_data   jsonb,
  new_data   jsonb,
  created_at timestamptz not null default now()
);

create index audit_log_created_at_idx on public.audit_log (created_at desc);

-- Writes one audit row per changed row. Trigger arguments: the key column, then the
-- columns to leave out (personal data that must disappear when a tenant is deleted).
-- actor_id is empty when the bot's server code or a migration made the change.
create function private.write_audit_log()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  old_row  jsonb := case when tg_op <> 'INSERT' then to_jsonb(old) end;
  new_row  jsonb := case when tg_op <> 'DELETE' then to_jsonb(new) end;
  actor    uuid  := auth.uid();
  drop_col text;
begin
  for i in 1 .. tg_nargs - 1 loop
    drop_col := tg_argv[i];
    old_row := old_row - drop_col;
    new_row := new_row - drop_col;
  end loop;

  -- A signed-in user who is not staff cannot write anyway; keep the reference valid.
  if actor is not null and not exists (select 1 from public.staff where user_id = actor) then
    actor := null;
  end if;

  insert into public.audit_log (actor_id, table_name, row_key, action, old_data, new_data)
  values (
    actor,
    tg_table_name,
    coalesce(new_row, old_row) ->> tg_argv[0],
    lower(tg_op),
    old_row,
    new_row
  );
  return null;
end;
$$;

revoke execute on function private.write_audit_log() from public;

create trigger shops_audit after insert or update or delete on public.shops
  for each row execute function private.write_audit_log('id');
create trigger shop_categories_audit after insert or update or delete on public.shop_categories
  for each row execute function private.write_audit_log('shop_id');
create trigger mall_info_audit after insert or update or delete on public.mall_info
  for each row execute function private.write_audit_log('id');
create trigger promotions_audit after insert or update or delete on public.promotions
  for each row execute function private.write_audit_log('id');
create trigger staff_audit after insert or update or delete on public.staff
  for each row execute function private.write_audit_log('user_id');
create trigger tenants_audit after insert or update or delete on public.tenants
  for each row execute function private.write_audit_log('id', 'display_name', 'telegram_id', 'invite_code_hash');

-- Row Level Security: on for every new table.
alter table public.staff      enable row level security;
alter table public.tenants    enable row level security;
alter table public.promotions enable row level security;
alter table public.audit_log  enable row level security;

-- Second lock: the API roles get only the privileges listed here. A new Supabase
-- table starts with ALL for anon and authenticated, so take that away first.
revoke all on public.staff, public.tenants, public.promotions, public.audit_log
  from anon, authenticated;

grant select on public.promotions to anon, authenticated;
grant insert, update on public.promotions to authenticated;
grant select, insert, update on public.staff to authenticated;
grant select, insert, update, delete on public.tenants to authenticated;
grant select on public.audit_log to authenticated;
-- Staff edit the catalog of Stage 1 (F28, F36). No deletes: a shop is hidden instead.
grant insert, update on public.shops to authenticated;
grant insert, delete on public.shop_categories to authenticated;
grant update on public.mall_info to authenticated;

-- (select ...) around a function call lets Postgres run it once per query, not per row.

-- Promotions: visitors see approved ones that have not ended (Tashkent date) and do
-- not belong to a hidden shop. Staff see and edit all of them.
create policy "Anyone can read approved current promotions"
  on public.promotions for select to anon, authenticated
  using (
    status = 'approved'
    and ends_on >= (now() at time zone 'Asia/Tashkent')::date
    and (shop_id is null or exists (
      select 1 from public.shops s
      where s.id = promotions.shop_id and not s.is_hidden
    ))
  );

create policy "Staff can read all promotions"
  on public.promotions for select to authenticated
  using ((select private.is_staff()));

create policy "Staff can add promotions"
  on public.promotions for insert to authenticated
  with check ((select private.is_staff()));

create policy "Staff can edit promotions"
  on public.promotions for update to authenticated
  using ((select private.is_staff()))
  with check ((select private.is_staff()));

-- Staff: each person sees their own row; only a superadmin sees and changes all (N13).
create policy "Staff can read their own row"
  on public.staff for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Superadmin can read all staff"
  on public.staff for select to authenticated
  using ((select private.is_superadmin()));

create policy "Superadmin can add staff"
  on public.staff for insert to authenticated
  with check ((select private.is_superadmin()));

create policy "Superadmin can change staff"
  on public.staff for update to authenticated
  using ((select private.is_superadmin()))
  with check ((select private.is_superadmin()));

-- Tenants hold personal data: only a superadmin sees or changes them (E12).
create policy "Superadmin can read tenants"
  on public.tenants for select to authenticated
  using ((select private.is_superadmin()));

create policy "Superadmin can add tenants"
  on public.tenants for insert to authenticated
  with check ((select private.is_superadmin()));

create policy "Superadmin can change tenants"
  on public.tenants for update to authenticated
  using ((select private.is_superadmin()))
  with check ((select private.is_superadmin()));

create policy "Superadmin can remove tenants"
  on public.tenants for delete to authenticated
  using ((select private.is_superadmin()));

-- Audit log: staff read it (E13); no write policy exists.
create policy "Staff can read the audit log"
  on public.audit_log for select to authenticated
  using ((select private.is_staff()));

-- Catalog editing by staff (F28, F36). Visitors keep the read policies of Stage 1.2.
create policy "Staff can read all shops"
  on public.shops for select to authenticated
  using ((select private.is_staff()));

create policy "Staff can add shops"
  on public.shops for insert to authenticated
  with check ((select private.is_staff()));

create policy "Staff can edit shops"
  on public.shops for update to authenticated
  using ((select private.is_staff()))
  with check ((select private.is_staff()));

create policy "Staff can read all shop categories"
  on public.shop_categories for select to authenticated
  using ((select private.is_staff()));

create policy "Staff can link shops to categories"
  on public.shop_categories for insert to authenticated
  with check ((select private.is_staff()));

create policy "Staff can unlink shops from categories"
  on public.shop_categories for delete to authenticated
  using ((select private.is_staff()));

create policy "Staff can edit mall info"
  on public.mall_info for update to authenticated
  using ((select private.is_staff()))
  with check ((select private.is_staff()));
