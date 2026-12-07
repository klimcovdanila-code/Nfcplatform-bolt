-- Private event storage for published venue pages. No guest identity or device data is collected.
create schema if not exists private;

create table if not exists private.venue_analytics_events (
  id bigint generated always as identity primary key,
  venue_id uuid not null references public.venues(id) on delete cascade,
  event_type text not null check (event_type in ('visit', 'click')),
  action_key text,
  action_label text,
  created_at timestamptz not null default pg_catalog.now(),
  constraint venue_analytics_event_payload_check check (
    (event_type = 'visit' and action_key is null and action_label is null)
    or
    (event_type = 'click' and action_key is not null and action_label is not null)
  )
);

alter table private.venue_analytics_events enable row level security;
revoke all on table private.venue_analytics_events from public, anon, authenticated;

create index if not exists venue_analytics_events_venue_created_idx
  on private.venue_analytics_events (venue_id, created_at desc);

create index if not exists venue_analytics_events_venue_type_created_idx
  on private.venue_analytics_events (venue_id, event_type, created_at desc);

comment on table private.venue_analytics_events is
  'Private analytics events for published NEXO venue pages; contains no guest personal data.';

-- The only public write path is this constrained RPC. It accepts events only
-- for currently published pages and deliberately ignores visits by venue members.
create or replace function public.record_public_venue_event(
  p_slug text,
  p_event_type text,
  p_action_key text default null,
  p_action_label text default null
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_venue_id uuid;
  v_action_label text;
begin
  if p_slug is null or pg_catalog.length(p_slug) = 0 or pg_catalog.length(p_slug) > 120 then
    return false;
  end if;

  if p_event_type is null or p_event_type not in ('visit', 'click') then
    return false;
  end if;

  if p_event_type = 'click' then
    if p_action_key is null or p_action_key !~ '^[a-z0-9_-]{1,64}$' then
      return false;
    end if;

    v_action_label := pg_catalog.left(
      pg_catalog.regexp_replace(
        pg_catalog.left(pg_catalog.coalesce(p_action_label, ''), 240),
        '[[:cntrl:]]',
        '',
        'g'
      ),
      80
    );

    if v_action_label = '' then
      v_action_label := p_action_key;
    end if;
  end if;

  select v.id
    into v_venue_id
  from public.venues as v
  join public.public_venue_pages as p on p.slug = v.slug
  where p.slug = p_slug
    and v.is_published is true
  limit 1;

  if v_venue_id is null then
    return false;
  end if;

  -- Staff checking their own venue page should not inflate guest analytics.
  if auth.uid() is not null and exists (
    select 1
    from public.venue_members as vm
    where vm.venue_id = v_venue_id
      and vm.user_id = auth.uid()
  ) then
    return false;
  end if;

  insert into private.venue_analytics_events (
    venue_id,
    event_type,
    action_key,
    action_label
  )
  values (
    v_venue_id,
    p_event_type,
    case when p_event_type = 'click' then p_action_key else null end,
    case when p_event_type = 'click' then v_action_label else null end
  );

  return true;
end;
$$;

revoke all on function public.record_public_venue_event(text, text, text, text) from public, anon, authenticated;
grant execute on function public.record_public_venue_event(text, text, text, text) to anon, authenticated;

-- Private analytics read API. Only an authenticated user with the owner
-- membership for the requested venue can read its metrics.
create or replace function public.get_owner_venue_analytics(
  p_venue_id uuid,
  p_days integer default 30,
  p_timezone text default 'UTC'
)
returns jsonb
language plpgsql
security definer
stable
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_days integer := pg_catalog.greatest(7, pg_catalog.least(pg_catalog.coalesce(p_days, 30), 90));
  v_timezone text := pg_catalog.coalesce(pg_catalog.nullif(p_timezone, ''), 'UTC');
  v_today date;
  v_start date;
  v_total_visits bigint := 0;
  v_period_visits bigint := 0;
  v_total_clicks bigint := 0;
  v_period_clicks bigint := 0;
  v_last_visit_at timestamptz;
  v_daily jsonb := '[]'::jsonb;
  v_actions jsonb := '[]'::jsonb;
begin
  if v_user_id is null or p_venue_id is null or not exists (
    select 1
    from public.venue_members as vm
    where vm.venue_id = p_venue_id
      and vm.user_id = v_user_id
      and vm.role = 'owner'
  ) then
    raise exception 'Not authorized to view venue analytics'
      using errcode = '42501';
  end if;

  if not exists (
    select 1 from pg_catalog.pg_timezone_names where name = v_timezone
  ) then
    v_timezone := 'UTC';
  end if;

  v_today := (pg_catalog.now() at time zone v_timezone)::date;
  v_start := v_today - (v_days - 1);

  select
    pg_catalog.count(*) filter (where e.event_type = 'visit'),
    pg_catalog.count(*) filter (
      where e.event_type = 'visit'
        and e.created_at >= (v_start::timestamp at time zone v_timezone)
        and e.created_at < ((v_today + 1)::timestamp at time zone v_timezone)
    ),
    pg_catalog.count(*) filter (where e.event_type = 'click'),
    pg_catalog.count(*) filter (
      where e.event_type = 'click'
        and e.created_at >= (v_start::timestamp at time zone v_timezone)
        and e.created_at < ((v_today + 1)::timestamp at time zone v_timezone)
    ),
    pg_catalog.max(e.created_at) filter (where e.event_type = 'visit')
  into
    v_total_visits,
    v_period_visits,
    v_total_clicks,
    v_period_clicks,
    v_last_visit_at
  from private.venue_analytics_events as e
  where e.venue_id = p_venue_id;

  select pg_catalog.coalesce(
    pg_catalog.jsonb_agg(
      pg_catalog.jsonb_build_object(
        'date', pg_catalog.to_char(days.day, 'YYYY-MM-DD'),
        'visits', pg_catalog.coalesce(daily.visits, 0)
      )
      order by days.day
    ),
    '[]'::jsonb
  )
  into v_daily
  from pg_catalog.generate_series(
    v_start::timestamp,
    v_today::timestamp,
    interval '1 day'
  ) as days(day)
  left join (
    select
      (e.created_at at time zone v_timezone)::date as day,
      pg_catalog.count(*)::integer as visits
    from private.venue_analytics_events as e
    where e.venue_id = p_venue_id
      and e.event_type = 'visit'
      and e.created_at >= (v_start::timestamp at time zone v_timezone)
      and e.created_at < ((v_today + 1)::timestamp at time zone v_timezone)
    group by 1
  ) as daily on daily.day = days.day::date;

  select pg_catalog.coalesce(
    pg_catalog.jsonb_agg(
      pg_catalog.jsonb_build_object(
        'key', action_stats.action_key,
        'label', action_stats.action_label,
        'count', action_stats.click_count,
        'percentage', action_stats.percentage
      )
      order by action_stats.click_count desc, action_stats.action_label asc
    ),
    '[]'::jsonb
  )
  into v_actions
  from (
    select
      e.action_key,
      pg_catalog.max(e.action_label) as action_label,
      pg_catalog.count(*)::integer as click_count,
      pg_catalog.round(
        pg_catalog.count(*)::numeric * 100.0 / pg_catalog.nullif(v_period_clicks, 0),
        1
      ) as percentage
    from private.venue_analytics_events as e
    where e.venue_id = p_venue_id
      and e.event_type = 'click'
      and e.created_at >= (v_start::timestamp at time zone v_timezone)
      and e.created_at < ((v_today + 1)::timestamp at time zone v_timezone)
    group by e.action_key
  ) as action_stats;

  return pg_catalog.jsonb_build_object(
    'period_days', v_days,
    'total_visits', pg_catalog.coalesce(v_total_visits, 0),
    'period_visits', pg_catalog.coalesce(v_period_visits, 0),
    'total_clicks', pg_catalog.coalesce(v_total_clicks, 0),
    'period_clicks', pg_catalog.coalesce(v_period_clicks, 0),
    'last_visit_at', v_last_visit_at,
    'daily', v_daily,
    'actions', v_actions,
    'top_action', v_actions -> 0
  );
end;
$$;

revoke all on function public.get_owner_venue_analytics(uuid, integer, text) from public, anon, authenticated;
grant execute on function public.get_owner_venue_analytics(uuid, integer, text) to authenticated;
