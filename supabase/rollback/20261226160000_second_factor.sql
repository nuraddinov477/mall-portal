-- Undoes supabase/migrations/20261226160000_second_factor.sql: the database again checks only
-- the staff row, as in 0.6.0. No data is touched, and connected second factors stay connected:
-- the panel still asks for the code. Not a migration: run it by hand (docs/DEPLOY.md, 3.6).
begin;

create or replace function private.is_staff()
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

create or replace function private.is_superadmin()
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

drop function if exists private.second_factor_ok();

commit;
