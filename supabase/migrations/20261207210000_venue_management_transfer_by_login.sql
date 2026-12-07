create or replace function public.create_venue_management_transfer(
  p_venue_id uuid,
  p_target_user_id uuid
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

  if not private.is_platform_admin() and not exists (
    select 1
    from public.venue_members vm
    where vm.venue_id = p_venue_id
      and vm.user_id = v_actor
      and vm.role in ('owner', 'partner_assistant')
  ) then
    raise exception 'Недостаточно прав для передачи управления';
  end if;

  if not (
    exists (
      select 1 from public.platform_admins a
      where a.user_id = p_target_user_id
    )
    or exists (
      select 1 from public.partners p
      where p.user_id = p_target_user_id
        and p.status = 'active'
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

  update public.venue_management_transfers
     set status = 'expired', responded_at = now()
   where venue_id = p_venue_id
     and status = 'pending'
     and expires_at <= now();

  insert into public.venue_management_transfers (
    venue_id, from_user_id, to_user_id
  )
  values (p_venue_id, v_actor, p_target_user_id)
  returning id into v_transfer_id;

  return v_transfer_id;
exception
  when unique_violation then
    raise exception 'Для этого заведения уже есть ожидающая передача управления. Сначала отмените её или дождитесь ответа';
end;
$$;

create or replace function public.create_venue_management_transfer_by_login(
  p_venue_id uuid,
  p_login text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
  v_login text := lower(btrim(coalesce(p_login, '')));
  v_target_user_id uuid;
begin
  if v_actor is null then
    raise exception 'Требуется авторизация';
  end if;

  if v_login !~ '^[a-z0-9][a-z0-9._-]{2,23}$' then
    raise exception 'Введите корректный логин';
  end if;

  select u.id
    into v_target_user_id
  from auth.users u
  where lower(u.email) = v_login || '@accounts.nfc-platform.invalid'
    and lower(coalesce(u.raw_user_meta_data ->> 'login', '')) = v_login
  limit 1;

  if v_target_user_id is null then
    raise exception 'Аккаунт с таким логином не найден';
  end if;

  return public.create_venue_management_transfer(
    p_venue_id,
    v_target_user_id
  );
end;
$$;

revoke all on function public.create_venue_management_transfer_by_login(uuid, text)
  from public, anon;
grant execute on function public.create_venue_management_transfer_by_login(uuid, text)
  to authenticated;

-- The login-based RPC is now the only client entry point.
drop function if exists public.list_venue_transfer_targets(uuid);
revoke all on function public.create_venue_management_transfer(uuid, uuid)
  from public, anon, authenticated;
grant execute on function public.create_venue_management_transfer_by_login(uuid, text)
  to authenticated;
