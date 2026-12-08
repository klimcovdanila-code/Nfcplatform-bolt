-- Partner sales now default to RUB and completed sales remain editable by their seller.
-- Existing records keep their original currency to avoid silently changing historical amounts.

alter table public.partner_venue_sales
  alter column currency set default 'RUB';

create or replace function public.update_partner_venue_sale(
  p_sale_id uuid,
  p_card_quantity integer,
  p_sale_amount numeric,
  p_currency text default 'RUB',
  p_notes text default ''
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
begin
  if v_actor is null then raise exception 'Требуется авторизация'; end if;
  if p_card_quantity is null or p_card_quantity < 0 or p_card_quantity > 100000 then raise exception 'Укажите корректное количество карточек'; end if;
  if p_sale_amount is null or p_sale_amount < 0 or p_sale_amount > 9999999999 then raise exception 'Укажите корректную сумму продажи'; end if;
  if upper(coalesce(p_currency, 'RUB')) !~ '^[A-Z]{3}$' then raise exception 'Укажите корректную валюту'; end if;
  if char_length(coalesce(p_notes, '')) > 2000 then raise exception 'Заметка слишком длинная'; end if;

  update public.partner_venue_sales s
  set card_quantity = p_card_quantity,
      sale_amount = p_sale_amount,
      currency = upper(coalesce(p_currency, 'RUB')),
      notes = coalesce(p_notes, ''),
      updated_at = now()
  where s.id = p_sale_id
    and s.status = 'completed'
    and (s.seller_id = v_actor or private.is_platform_admin());

  if not found then raise exception 'Продажа не найдена или ещё не подтверждена получателем'; end if;
end;
$$;

create or replace function public.get_partner_sales_overview()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
  v_admin boolean;
  v_result jsonb;
begin
  if v_actor is null then raise exception 'Требуется авторизация'; end if;
  v_admin := private.is_platform_admin();
  if not v_admin and not exists (select 1 from public.partners p where p.user_id = v_actor and p.status = 'active') then
    raise exception 'Статистика доступна только действующим партнёрам';
  end if;

  select jsonb_build_object(
    'total_cards', coalesce(sum(s.card_quantity) filter (where s.status = 'completed'), 0),
    'total_revenue', coalesce(sum(s.sale_amount) filter (where s.status = 'completed' and s.currency = 'RUB'), 0),
    'completed_sales', count(*) filter (where s.status = 'completed'),
    'pending_sales', count(*) filter (where s.status = 'pending'),
    'sales', coalesce(jsonb_agg(jsonb_build_object(
      'id', s.id, 'venue_name', v.name, 'status', s.status,
      'card_quantity', s.card_quantity, 'sale_amount', s.sale_amount,
      'currency', s.currency, 'notes', s.notes, 'created_at', s.created_at,
      'seller_name', coalesce(nullif(u.raw_user_meta_data->>'full_name', ''), nullif(u.raw_user_meta_data->>'login', ''), 'Партнёр')
    ) order by s.created_at desc), '[]'::jsonb)
  )
  into v_result
  from public.partner_venue_sales s
  join public.venues v on v.id = s.venue_id
  join auth.users u on u.id = s.seller_id
  where v_admin or s.seller_id = v_actor;

  return coalesce(v_result, jsonb_build_object('total_cards', 0, 'total_revenue', 0, 'completed_sales', 0, 'pending_sales', 0, 'sales', '[]'::jsonb));
end;
$$;

revoke all on function public.update_partner_venue_sale(uuid,integer,numeric,text,text) from public, anon;
revoke all on function public.get_partner_sales_overview() from public, anon;
grant execute on function public.update_partner_venue_sale(uuid,integer,numeric,text,text) to authenticated;
grant execute on function public.get_partner_sales_overview() to authenticated;
