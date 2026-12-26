-- Stage 5.8 (N18): whoever connected a second factor must have used it in this session.
--
-- The panel asks for the code, but a person who knows the password can skip the panel and
-- send requests straight to the database API with the public key. So the database checks it
-- too. All staff rights go through is_staff() and is_superadmin(), so only these two change.
-- Staff without a second factor keep working with the password only (it is optional).
-- To undo: supabase/rollback/20261226160000_second_factor.sql

-- If the functions below could not read this table, every request of every staff member would
-- fail; if RLS hid its rows, nobody would be asked for the code. Better to stop here: the
-- migration then changes nothing.
do $$
begin
  if not has_table_privilege(current_user, 'auth.mfa_factors', 'select')
    or not (select rolbypassrls or rolsuper from pg_catalog.pg_roles where rolname = current_user) then
    raise exception 'cannot read auth.mfa_factors, 2FA migration stopped';
  end if;
end;
$$;

-- "aal" in the access token (signed by Supabase Auth): aal1 = password, aal2 = password and code.
create function private.second_factor_ok()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
    or not exists (
      select 1 from auth.mfa_factors
      where user_id = auth.uid() and status = 'verified'
    );
$$;

revoke execute on function private.second_factor_ok() from public;

-- Same as before, plus the last line. "create or replace" keeps the grants and the policies.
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
  ) and private.second_factor_ok();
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
  ) and private.second_factor_ok();
$$;
