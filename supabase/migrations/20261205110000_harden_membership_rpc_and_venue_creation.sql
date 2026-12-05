-- Keep membership checks out of the exposed public RPC schema.
create or replace function private.is_venue_member(check_venue_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.venue_members vm
    where vm.venue_id = check_venue_id
      and vm.user_id = (select auth.uid())
  );
$$;

revoke all on function private.is_venue_member(uuid) from public, anon, authenticated;
grant execute on function private.is_venue_member(uuid) to authenticated;

alter policy "Venue members and admin can view NFC tags"
  on public.nfc_tags
  using (private.is_venue_member(venue_id) or private.is_platform_admin());

alter policy "Venue members and admin can view blocks"
  on public.page_blocks
  using (
    private.is_platform_admin()
    or exists (
      select 1
      from public.pages p
      where p.id = page_blocks.page_id
        and private.is_venue_member(p.venue_id)
    )
  );

alter policy "Venue members and platform admin can view pages"
  on public.pages
  using (private.is_venue_member(venue_id) or private.is_platform_admin());

alter policy "Users and platform admins can view venue membership"
  on public.venue_members
  using (
    user_id = (select auth.uid())
    or private.is_venue_member(venue_id)
    or private.is_platform_admin()
  );

alter policy "Venue members and platform admin can view venues"
  on public.venues
  using (private.is_venue_member(id) or private.is_platform_admin());

revoke all on function public.is_venue_member(uuid) from public, anon, authenticated;
drop function public.is_venue_member(uuid);

-- Venue creation is limited to platform admins, active partners, and owners.
-- A user-editable user_metadata claim is intentionally not used here.
alter policy "Authenticated users can create venues"
  on public.venues
  with check (
    private.is_platform_admin()
    or exists (
      select 1
      from public.partners p
      where p.user_id = (select auth.uid())
        and p.status = 'active'
    )
    or (select auth.jwt() -> 'app_metadata' ->> 'platform_role') = 'owner'
    or exists (
      select 1
      from public.venue_members vm
      where vm.user_id = (select auth.uid())
        and vm.role = 'owner'
    )
  );
