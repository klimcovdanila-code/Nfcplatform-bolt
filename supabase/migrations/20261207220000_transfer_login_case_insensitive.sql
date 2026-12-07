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

  -- Internal account email is the canonical login identifier.
  -- Do not require raw_user_meta_data.login: older accounts may not have it,
  -- and user metadata is mutable and should not be needed for account lookup.
  select u.id
    into v_target_user_id
  from auth.users u
  where lower(u.email) = v_login || '@accounts.nfc-platform.invalid'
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
