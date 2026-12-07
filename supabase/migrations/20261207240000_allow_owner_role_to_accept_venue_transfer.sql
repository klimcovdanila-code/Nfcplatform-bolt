create or replace function public.respond_venue_management_transfer(
  p_transfer_id uuid,
  p_accept boolean
)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_actor uuid := (select auth.uid());
  v_transfer public.venue_management_transfers%rowtype;
begin
  if v_actor is null then
    raise exception 'Требуется авторизация';
  end if;

  select *
    into v_transfer
    from public.venue_management_transfers
   where id = p_transfer_id
   for update;

  if not found then
    raise exception 'Запрос передачи не найден';
  end if;

  if v_transfer.status <> 'pending' then
    raise exception 'Этот запрос уже обработан';
  end if;

  if v_transfer.expires_at <= now() then
    update public.venue_management_transfers
       set status = 'expired', responded_at = now()
     where id = v_transfer.id;
    raise exception 'Срок действия запроса истёк';
  end if;

  if not p_accept then
    if v_actor not in (v_transfer.from_user_id, v_transfer.to_user_id)
       and not private.is_platform_admin() then
      raise exception 'Нет прав отменить этот запрос';
    end if;

    update public.venue_management_transfers
       set status = 'cancelled', responded_at = now()
     where id = v_transfer.id;
    return;
  end if;

  if v_actor <> v_transfer.to_user_id then
    raise exception 'Подтвердить передачу может только получатель';
  end if;

  if not (
    exists (
      select 1
        from public.platform_admins a
       where a.user_id = v_actor
    )
    or exists (
      select 1
        from public.partners p
       where p.user_id = v_actor
         and p.status = 'active'
    )
    or exists (
      select 1
        from auth.users recipient
       where recipient.id = v_actor
         and recipient.raw_app_meta_data ->> 'platform_role' = 'owner'
    )
    or exists (
      select 1
        from public.venue_members vm
       where vm.venue_id = v_transfer.venue_id
         and vm.user_id = v_actor
         and vm.role = 'owner'
    )
  ) then
    raise exception 'Аккаунт получателя больше не имеет права принимать управление';
  end if;

  if not private.is_platform_admin()
     and not exists (
       select 1
         from public.venue_members vm
        where vm.venue_id = v_transfer.venue_id
          and vm.user_id = v_transfer.from_user_id
          and vm.role in ('owner', 'partner_assistant')
     ) then
    raise exception 'У отправителя больше нет права передавать это заведение';
  end if;

  insert into public.venue_members (venue_id, user_id, role)
  values (v_transfer.venue_id, v_transfer.to_user_id, 'owner')
  on conflict (venue_id, user_id)
  do update set role = 'owner';

  if not exists (
    select 1
      from public.platform_admins a
     where a.user_id = v_transfer.from_user_id
  ) then
    update public.venue_members
       set role = 'editor'
     where venue_id = v_transfer.venue_id
       and user_id = v_transfer.from_user_id;
  end if;

  update public.venue_management_transfers
     set status = 'accepted', responded_at = now()
   where id = v_transfer.id;
end;
$function$;
