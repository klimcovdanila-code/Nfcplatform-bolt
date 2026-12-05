alter policy "Authenticated users can create venues"
on public.venues
with check (
  (select private.is_platform_admin())
  or exists (
    select 1 from public.partners p
    where p.user_id = (select auth.uid()) and p.status = 'active'
  )
  or coalesce((select auth.jwt() -> 'app_metadata' ->> 'platform_role') = 'owner', false)
  or exists (
    select 1 from public.venue_members vm
    where vm.user_id = (select auth.uid()) and vm.role = 'owner'
  )
);
