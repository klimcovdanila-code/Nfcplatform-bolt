drop policy if exists "No direct access to venue management transfers" on public.venue_management_transfers;
create policy "No direct access to venue management transfers"
on public.venue_management_transfers
for all to anon, authenticated
using (false)
with check (false);

create or replace function public.list_venue_transfer_targets(p_venue_id uuid)
returns table(user_id uuid, display_name text, account_type text)
language plpgsql stable security definer set search_path = ''
as $$
declare v_actor uuid := (select auth.uid());
begin
  if v_actor is null then raise exception 'Требуется авторизация'; end if;
  if not private.is_platform_admin() and not exists (
    select 1 from public.venue_members vm
    where vm.venue_id = p_venue_id and vm.user_id = v_actor
      and vm.role in ('owner','partner_assistant')
  ) then raise exception 'Недостаточно прав для передачи управления'; end if;
  return query
    select p.user_id,
      coalesce(nullif(btrim(p.display_name), ''), nullif(u.raw_user_meta_data->>'full_name',''), nullif(u.raw_user_meta_data->>'login',''), 'Партнёр')::text,
      'partner'::text
    from public.partners p join auth.users u on u.id = p.user_id
    where p.status = 'active' and p.user_id <> v_actor
      and not exists (select 1 from public.venue_members vm where vm.venue_id = p_venue_id and vm.user_id = p.user_id and vm.role = 'owner')
      and not exists (select 1 from public.platform_admins a where a.user_id = p.user_id)
    union
    select vm.user_id,
      coalesce(nullif(u.raw_user_meta_data->>'full_name',''), nullif(u.raw_user_meta_data->>'login',''), 'Владелец заведения')::text,
      'owner'::text
    from public.venue_members vm join auth.users u on u.id = vm.user_id
    where vm.venue_id = p_venue_id and vm.role = 'owner' and vm.user_id <> v_actor
    union
    select a.user_id,
      coalesce(nullif(u.raw_user_meta_data->>'full_name',''), nullif(u.raw_user_meta_data->>'login',''), 'Владелец платформы')::text,
      'owner'::text
    from public.platform_admins a join auth.users u on u.id = a.user_id
    where a.user_id <> v_actor
    order by 2, 3;
end;
$$;
