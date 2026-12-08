create or replace function public.create_venue_management_transfer(
  p_venue_id uuid,
  p_target_user_id uuid,
  p_is_sale boolean default false
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
  v_transfer_id uuid;
begin
  if v_actor is null then
    raise exception 'Требуется авторизация';
  end if;

  if p_target_user_id is null or p_target_user_id = v_actor then
    raise exception 'Нельзя передать управление самому себе';
  end if;

  if not private.is_platform_admin()
    and not exists (
      select 1
      from public.venue_members vm
      where vm.venue_id = p_venue_id
        and vm.user_id = v_actor
        and vm.role in ('owner', 'partner_assistant')
    )
  then
    raise exception 'Недостаточно прав для передачи управления';
  end if;

  if not (
    exists (select 1 from public.platform_admins a where a.user_id = p_target_user_id)
    or exists (select 1 from public.partners p where p.user_id = p_target_user_id and p.status = 'active')
    or exists (
      select 1 from auth.users u
      where u.id = p_target_user_id
        and u.raw_app_meta_data ->> 'platform_role' = 'owner'
    )
    or exists (
      select 1 from public.venue_members vm
      where vm.venue_id = p_venue_id
        and vm.user_id = p_target_user_id
        and vm.role = 'owner'
    )
  ) then
    raise exception 'Этому аккаунту нельзя передать управление этим заведением';
  end if;

  if p_is_sale and not exists (
    select 1 from public.partners p
    where p.user_id = v_actor and p.status = 'active'
  ) then
    raise exception 'Режим продажи доступен только действующим партнёрам';
  end if;

  update public.venue_management_transfers
  set status = 'expired', responded_at = now()
  where venue_id = p_venue_id
    and status = 'pending'
    and expires_at <= now();

  update public.partner_venue_sales s
  set status = 'expired', updated_at = now()
  from public.venue_management_transfers t
  where s.transfer_id = t.id
    and t.venue_id = p_venue_id
    and t.status = 'expired'
    and s.status = 'pending';

  insert into public.venue_management_transfers (venue_id, from_user_id, to_user_id, transfer_type)
  values (
    p_venue_id,
    v_actor,
    p_target_user_id,
    case when p_is_sale then 'sale' else 'transfer' end
  )
  returning id into v_transfer_id;

  if p_is_sale then
    insert into public.partner_venue_sales (transfer_id, venue_id, seller_id)
    values (v_transfer_id, p_venue_id, v_actor);
  end if;

  return v_transfer_id;
exception
  when unique_violation then
    raise exception 'Для этого заведения уже есть ожидающая передача управления. Сначала отмените её или дождитесь ответа';
end;
$$;
