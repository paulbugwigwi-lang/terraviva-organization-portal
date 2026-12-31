-- Users with a verified authenticator must have an aal2 session. Others are unaffected.
create or replace function public.mfa_ok() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(auth.jwt()->>'aal','') = 'aal2'
    or not exists(select 1 from auth.mfa_factors where user_id = auth.uid() and status = 'verified');
$$;
revoke all on function public.mfa_ok() from public, anon;
grant execute on function public.mfa_ok() to authenticated;
do $$ declare t record; begin
  for t in select schemaname s, tablename n from pg_tables
    where rowsecurity and ((schemaname='public' and tablename<>'staff_profiles') or (schemaname='storage' and tablename='objects'))
  loop
    execute format('drop policy if exists require_mfa on %I.%I', t.s, t.n);
    execute format('create policy require_mfa on %I.%I as restrictive for all to authenticated using (public.mfa_ok()) with check (public.mfa_ok())', t.s, t.n);
  end loop;
end $$;
-- Own profile stays readable so that login can finish before the code is entered.
drop policy if exists require_mfa_read on public.staff_profiles;
create policy require_mfa_read on public.staff_profiles as restrictive for select to authenticated using (id = auth.uid() or public.mfa_ok());
drop policy if exists require_mfa_insert on public.staff_profiles;
create policy require_mfa_insert on public.staff_profiles as restrictive for insert to authenticated with check (public.mfa_ok());
drop policy if exists require_mfa_update on public.staff_profiles;
create policy require_mfa_update on public.staff_profiles as restrictive for update to authenticated using (public.mfa_ok()) with check (public.mfa_ok());
drop policy if exists require_mfa_delete on public.staff_profiles;
create policy require_mfa_delete on public.staff_profiles as restrictive for delete to authenticated using (public.mfa_ok());
