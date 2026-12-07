alter table public.venue_management_transfers
  add column if not exists transfer_type text not null default 'transfer'
  check (transfer_type in ('transfer','sale'));

create table if not exists public.partner_venue_sales (
  id uuid primary key default gen_random_uuid(),
  transfer_id uuid not null unique references public.venue_management_transfers(id) on delete cascade,
  venue_id uuid not null references public.venues(id) on delete cascade,
  seller_id uuid not null references auth.users(id) on delete restrict,
  status text not null default 'pending' check (status in ('pending','completed','cancelled','expired')),
  card_quantity integer not null default 0 check (card_quantity >= 0),
  sale_amount numeric(12,2) not null default 0 check (sale_amount >= 0),
  currency text not null default 'EUR' check (currency ~ '^[A-Z]{3}$'),
  notes text not null default '' check (char_length(notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists partner_venue_sales_seller_created_idx on public.partner_venue_sales(seller_id,created_at desc);
alter table public.partner_venue_sales enable row level security;
revoke all on table public.partner_venue_sales from anon,authenticated;

drop function if exists public.create_venue_management_transfer(uuid,uuid);
create function public.create_venue_management_transfer(p_venue_id uuid,p_target_user_id uuid,p_is_sale boolean default false)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_actor uuid := (select auth.uid()); v_transfer_id uuid;
begin
  if v_actor is null then raise exception 'Требуется авторизация'; end if;
  if p_target_user_id is null or p_target_user_id=v_actor then raise exception 'Нельзя передать управление самому себе'; end if;
  if not private.is_platform_admin() and not exists(select 1 from public.venue_members vm where vm.venue_id=p_venue_id and vm.user_id=v_actor and vm.role in ('owner','partner_assistant')) then
    raise exception 'Недостаточно прав для передачи управления';
  end if;
  if not (
    exists(select 1 from public.platform_admins a where a.user_id=p_target_user_id)
    or exists(select 1 from public.partners p where p.user_id=p_target_user_id and p.status='active')
    or (private.is_platform_admin() and exists(select 1 from auth.users u where u.id=p_target_user_id and u.raw_app_meta_data->>'platform_role'='owner'))
    or exists(select 1 from public.venue_members vm where vm.venue_id=p_venue_id and vm.user_id=p_target_user_id and vm.role='owner')
  ) then raise exception 'Этому аккаунту нельзя передать управление этим заведением'; end if;
  if p_is_sale and not exists(select 1 from public.partners p where p.user_id=v_actor and p.status='active') then
    raise exception 'Режим продажи доступен только действующим партнёрам';
  end if;
  update public.venue_management_transfers set status='expired',responded_at=now()
    where venue_id=p_venue_id and status='pending' and expires_at<=now();
  update public.partner_venue_sales s set status='expired',updated_at=now()
    from public.venue_management_transfers t
    where s.transfer_id=t.id and t.venue_id=p_venue_id and t.status='expired' and s.status='pending';
  insert into public.venue_management_transfers(venue_id,from_user_id,to_user_id,transfer_type)
    values(p_venue_id,v_actor,p_target_user_id,case when p_is_sale then 'sale' else 'transfer' end)
    returning id into v_transfer_id;
  if p_is_sale then
    insert into public.partner_venue_sales(transfer_id,venue_id,seller_id)
    values(v_transfer_id,p_venue_id,v_actor);
  end if;
  return v_transfer_id;
exception when unique_violation then
  raise exception 'Для этого заведения уже есть ожидающая передача управления. Сначала отмените её или дождитесь ответа';
end; $$;

drop function if exists public.create_venue_management_transfer_by_login(uuid,text);
create function public.create_venue_management_transfer_by_login(p_venue_id uuid,p_login text,p_is_sale boolean default false)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_actor uuid := (select auth.uid()); v_login text:=lower(btrim(coalesce(p_login,''))); v_target_user_id uuid;
begin
  if v_actor is null then raise exception 'Требуется авторизация'; end if;
  if v_login !~ '^[a-z0-9][a-z0-9._-]{2,23}$' then raise exception 'Введите корректный логин'; end if;
  select u.id into v_target_user_id from auth.users u where lower(u.email)=v_login||'@accounts.nfc-platform.invalid' limit 1;
  if v_target_user_id is null then raise exception 'Аккаунт с таким логином не найден'; end if;
  return public.create_venue_management_transfer(p_venue_id,v_target_user_id,p_is_sale);
end; $$;

create or replace function public.respond_venue_management_transfer(p_transfer_id uuid,p_accept boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare v_actor uuid := (select auth.uid()); v_transfer public.venue_management_transfers%rowtype;
begin
  if v_actor is null then raise exception 'Требуется авторизация'; end if;
  select * into v_transfer from public.venue_management_transfers where id=p_transfer_id for update;
  if not found then raise exception 'Запрос передачи не найден'; end if;
  if v_transfer.status<>'pending' then raise exception 'Этот запрос уже обработан'; end if;
  if v_transfer.expires_at<=now() then
    update public.venue_management_transfers set status='expired',responded_at=now() where id=v_transfer.id;
    update public.partner_venue_sales set status='expired',updated_at=now() where transfer_id=v_transfer.id and status='pending';
    raise exception 'Срок действия запроса истёк';
  end if;
  if not p_accept then
    if v_actor not in (v_transfer.from_user_id,v_transfer.to_user_id) and not private.is_platform_admin() then raise exception 'Нет прав отменить этот запрос'; end if;
    update public.venue_management_transfers set status='cancelled',responded_at=now() where id=v_transfer.id;
    update public.partner_venue_sales set status='cancelled',updated_at=now() where transfer_id=v_transfer.id and status='pending';
    return;
  end if;
  if v_actor<>v_transfer.to_user_id then raise exception 'Подтвердить передачу может только получатель'; end if;
  if not (
    exists(select 1 from public.platform_admins a where a.user_id=v_actor)
    or exists(select 1 from public.partners p where p.user_id=v_actor and p.status='active')
    or exists(select 1 from auth.users u where u.id=v_actor and u.raw_app_meta_data->>'platform_role'='owner')
    or exists(select 1 from public.venue_members vm where vm.venue_id=v_transfer.venue_id and vm.user_id=v_actor and vm.role='owner')
  ) then raise exception 'Аккаунт получателя больше не имеет права принимать управление'; end if;
  if not private.is_platform_admin() and not exists(select 1 from public.venue_members vm where vm.venue_id=v_transfer.venue_id and vm.user_id=v_transfer.from_user_id and vm.role in ('owner','partner_assistant')) then
    raise exception 'У отправителя больше нет права передавать это заведение';
  end if;
  insert into public.venue_members(venue_id,user_id,role) values(v_transfer.venue_id,v_transfer.to_user_id,'owner')
    on conflict(venue_id,user_id) do update set role='owner';
  if not exists(select 1 from public.platform_admins a where a.user_id=v_transfer.from_user_id) then
    update public.venue_members set role='editor' where venue_id=v_transfer.venue_id and user_id=v_transfer.from_user_id;
  end if;
  update public.venue_management_transfers set status='accepted',responded_at=now() where id=v_transfer.id;
  update public.partner_venue_sales set status='completed',updated_at=now() where transfer_id=v_transfer.id and status='pending';
end; $$;

create or replace function public.update_partner_venue_sale(p_sale_id uuid,p_card_quantity integer,p_sale_amount numeric,p_currency text default 'EUR',p_notes text default '')
returns void language plpgsql security definer set search_path = '' as $$
declare v_actor uuid := (select auth.uid());
begin
  if v_actor is null then raise exception 'Требуется авторизация'; end if;
  if p_card_quantity is null or p_card_quantity<0 or p_card_quantity>100000 then raise exception 'Укажите корректное количество карточек'; end if;
  if p_sale_amount is null or p_sale_amount<0 or p_sale_amount>9999999999 then raise exception 'Укажите корректную сумму продажи'; end if;
  if upper(coalesce(p_currency,'EUR')) !~ '^[A-Z]{3}$' then raise exception 'Укажите корректную валюту'; end if;
  if char_length(coalesce(p_notes,''))>2000 then raise exception 'Заметка слишком длинная'; end if;
  update public.partner_venue_sales s set card_quantity=p_card_quantity,sale_amount=p_sale_amount,currency=upper(coalesce(p_currency,'EUR')),notes=coalesce(p_notes,''),updated_at=now()
   where s.id=p_sale_id and s.status='completed' and (s.seller_id=v_actor or private.is_platform_admin());
  if not found then raise exception 'Продажа не найдена или ещё не подтверждена получателем'; end if;
end; $$;

create or replace function public.get_partner_sales_overview()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_actor uuid:=(select auth.uid()); v_admin boolean; v_result jsonb;
begin
  if v_actor is null then raise exception 'Требуется авторизация'; end if;
  v_admin:=private.is_platform_admin();
  if not v_admin and not exists(select 1 from public.partners p where p.user_id=v_actor and p.status='active') then raise exception 'Статистика доступна только действующим партнёрам'; end if;
  select jsonb_build_object(
    'total_cards',coalesce(sum(s.card_quantity) filter(where s.status='completed'),0),
    'total_revenue',coalesce(sum(s.sale_amount) filter(where s.status='completed'),0),
    'completed_sales',count(*) filter(where s.status='completed'),
    'pending_sales',count(*) filter(where s.status='pending'),
    'sales',coalesce(jsonb_agg(jsonb_build_object('id',s.id,'venue_name',v.name,'status',s.status,'card_quantity',s.card_quantity,'sale_amount',s.sale_amount,'currency',s.currency,'notes',s.notes,'created_at',s.created_at,'seller_name',coalesce(nullif(u.raw_user_meta_data->>'full_name',''),nullif(u.raw_user_meta_data->>'login',''),'Партнёр')) order by s.created_at desc),'[]'::jsonb)
  ) into v_result
  from public.partner_venue_sales s join public.venues v on v.id=s.venue_id join auth.users u on u.id=s.seller_id
  where v_admin or s.seller_id=v_actor;
  return coalesce(v_result,jsonb_build_object('total_cards',0,'total_revenue',0,'completed_sales',0,'pending_sales',0,'sales','[]'::jsonb));
end; $$;

drop function if exists public.list_my_venue_management_transfers();
create function public.list_my_venue_management_transfers()
returns table(id uuid,venue_id uuid,venue_name text,from_user_id uuid,to_user_id uuid,status text,created_at timestamptz,expires_at timestamptz,direction text,counterpart_name text,transfer_type text)
language plpgsql stable security definer set search_path = '' as $$
declare v_actor uuid:=(select auth.uid());
begin
  if v_actor is null then raise exception 'Требуется авторизация'; end if;
  return query
  select t.id,t.venue_id,v.name,t.from_user_id,t.to_user_id,t.status,t.created_at,t.expires_at,
    case when t.to_user_id=v_actor then 'incoming' else 'outgoing' end,
    coalesce(nullif(other.raw_user_meta_data->>'full_name',''),nullif(other.raw_user_meta_data->>'login',''),p.display_name,'Пользователь')::text,
    t.transfer_type
  from public.venue_management_transfers t
  join public.venues v on v.id=t.venue_id
  join auth.users other on other.id=case when t.to_user_id=v_actor then t.from_user_id else t.to_user_id end
  left join public.partners p on p.user_id=other.id
  where v_actor in (t.from_user_id,t.to_user_id) or private.is_platform_admin()
  order by t.created_at desc limit 100;
end; $$;

revoke all on function public.create_venue_management_transfer(uuid,uuid,boolean) from public,anon,authenticated;
revoke all on function public.create_venue_management_transfer_by_login(uuid,text,boolean) from public,anon;
revoke all on function public.update_partner_venue_sale(uuid,integer,numeric,text,text) from public,anon;
revoke all on function public.get_partner_sales_overview() from public,anon;
revoke all on function public.list_my_venue_management_transfers() from public,anon;
grant execute on function public.create_venue_management_transfer_by_login(uuid,text,boolean) to authenticated;
grant execute on function public.update_partner_venue_sale(uuid,integer,numeric,text,text) to authenticated;
grant execute on function public.get_partner_sales_overview() to authenticated;
grant execute on function public.list_my_venue_management_transfers() to authenticated;
