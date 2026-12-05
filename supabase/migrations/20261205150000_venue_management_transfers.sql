create table if not exists public.venue_management_transfers (
  id uuid primary key default gen_random_uuid(),
  venue_id uuid not null references public.venues(id) on delete cascade,
  from_user_id uuid not null references auth.users(id) on delete restrict,
  to_user_id uuid not null references auth.users(id) on delete restrict,
  status text not null default 'pending' check (status in ('pending','accepted','cancelled','expired')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '7 days'),
  responded_at timestamptz,
  constraint venue_management_transfers_distinct_users check (from_user_id <> to_user_id)
);

create unique index if not exists venue_management_transfers_one_pending_per_venue
  on public.venue_management_transfers (venue_id) where status = 'pending';
create index if not exists venue_management_transfers_recipient_pending
  on public.venue_management_transfers (to_user_id, created_at desc) where status = 'pending';
create index if not exists venue_management_transfers_sender_pending
  on public.venue_management_transfers (from_user_id, created_at desc) where status = 'pending';

alter table public.venue_management_transfers enable row level security;
revoke all on table public.venue_management_transfers from anon, authenticated;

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
    union
    select a.user_id,
      coalesce(nullif(u.raw_user_meta_data->>'full_name',''), nullif(u.raw_user_meta_data->>'login',''), 'Владелец платформы')::text,
      'owner'::text
    from public.platform_admins a join auth.users u on u.id = a.user_id
    where a.user_id <> v_actor
    order by 2, 3;
end;
$$;

create or replace function public.create_venue_management_transfer(p_venue_id uuid, p_target_user_id uuid)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare v_actor uuid := (select auth.uid()); v_transfer_id uuid;
begin
  if v_actor is null then raise exception 'Требуется авторизация'; end if;
  if p_target_user_id is null or p_target_user_id = v_actor then raise exception 'Выберите другого пользователя'; end if;
  if not private.is_platform_admin() and not exists (
    select 1 from public.venue_members vm
    where vm.venue_id = p_venue_id and vm.user_id = v_actor
      and vm.role in ('owner','partner_assistant')
  ) then raise exception 'Недостаточно прав для передачи управления'; end if;
  if not (
    exists (select 1 from public.platform_admins a where a.user_id = p_target_user_id)
    or exists (select 1 from public.partners p where p.user_id = p_target_user_id and p.status = 'active')
  ) then raise exception 'Получатель должен быть действующим партнёром или владельцем платформы'; end if;
  update public.venue_management_transfers
    set status = 'expired', responded_at = now()
    where venue_id = p_venue_id and status = 'pending' and expires_at <= now();
  insert into public.venue_management_transfers (venue_id, from_user_id, to_user_id)
    values (p_venue_id, v_actor, p_target_user_id) returning id into v_transfer_id;
  return v_transfer_id;
exception when unique_violation then
  raise exception 'Для этого заведения уже есть ожидающая передача управления. Сначала отмените её или дождитесь ответа';
end;
$$;

create or replace function public.respond_venue_management_transfer(p_transfer_id uuid, p_accept boolean)
returns void language plpgsql security definer set search_path = ''
as $$
declare v_actor uuid := (select auth.uid()); v_transfer public.venue_management_transfers%rowtype;
begin
  if v_actor is null then raise exception 'Требуется авторизация'; end if;
  select * into v_transfer from public.venue_management_transfers where id = p_transfer_id for update;
  if not found then raise exception 'Запрос передачи не найден'; end if;
  if v_transfer.status <> 'pending' then raise exception 'Этот запрос уже обработан'; end if;
  if v_transfer.expires_at <= now() then
    update public.venue_management_transfers set status = 'expired', responded_at = now() where id = v_transfer.id;
    raise exception 'Срок действия запроса истёк';
  end if;
  if not p_accept then
    if v_actor not in (v_transfer.from_user_id, v_transfer.to_user_id) and not private.is_platform_admin()
      then raise exception 'Нет прав отменить этот запрос'; end if;
    update public.venue_management_transfers set status = 'cancelled', responded_at = now() where id = v_transfer.id;
    return;
  end if;
  if v_actor <> v_transfer.to_user_id then raise exception 'Подтвердить передачу может только получатель'; end if;
  if not (
    exists (select 1 from public.platform_admins a where a.user_id = v_actor)
    or exists (select 1 from public.partners p where p.user_id = v_actor and p.status = 'active')
  ) then raise exception 'Аккаунт получателя больше не имеет права принимать управление'; end if;
  if not private.is_platform_admin() and not exists (
    select 1 from public.venue_members vm
    where vm.venue_id = v_transfer.venue_id and vm.user_id = v_transfer.from_user_id
      and vm.role in ('owner','partner_assistant')
  ) then raise exception 'У отправителя больше нет права передавать это заведение'; end if;
  insert into public.venue_members (venue_id, user_id, role)
    values (v_transfer.venue_id, v_transfer.to_user_id, 'owner')
    on conflict (venue_id, user_id) do update set role = 'owner';
  if not exists (select 1 from public.platform_admins a where a.user_id = v_transfer.from_user_id) then
    update public.venue_members set role = 'editor'
    where venue_id = v_transfer.venue_id and user_id = v_transfer.from_user_id;
  end if;
  update public.venue_management_transfers set status = 'accepted', responded_at = now() where id = v_transfer.id;
end;
$$;

create or replace function public.list_my_venue_management_transfers()
returns table(
  id uuid, venue_id uuid, venue_name text, from_user_id uuid, to_user_id uuid,
  status text, created_at timestamptz, expires_at timestamptz, direction text, counterpart_name text
)
language plpgsql stable security definer set search_path = ''
as $$
declare v_actor uuid := (select auth.uid());
begin
  if v_actor is null then raise exception 'Требуется авторизация'; end if;
  return query
  select t.id, t.venue_id, v.name, t.from_user_id, t.to_user_id,
    t.status, t.created_at, t.expires_at,
    case when t.to_user_id = v_actor then 'incoming' else 'outgoing' end,
    coalesce(nullif(other.raw_user_meta_data->>'full_name',''),
      nullif(other.raw_user_meta_data->>'login',''), p.display_name, 'Пользователь')::text
  from public.venue_management_transfers t
  join public.venues v on v.id = t.venue_id
  join auth.users other on other.id = case when t.to_user_id = v_actor then t.from_user_id else t.to_user_id end
  left join public.partners p on p.user_id = other.id
  where v_actor in (t.from_user_id, t.to_user_id) or private.is_platform_admin()
  order by t.created_at desc limit 100;
end;
$$;

revoke all on function public.list_venue_transfer_targets(uuid) from public, anon;
revoke all on function public.create_venue_management_transfer(uuid, uuid) from public, anon;
revoke all on function public.respond_venue_management_transfer(uuid, boolean) from public, anon;
revoke all on function public.list_my_venue_management_transfers() from public, anon;
grant execute on function public.list_venue_transfer_targets(uuid) to authenticated;
grant execute on function public.create_venue_management_transfer(uuid, uuid) to authenticated;
grant execute on function public.respond_venue_management_transfer(uuid, boolean) to authenticated;
grant execute on function public.list_my_venue_management_transfers() to authenticated;
