-- Replace the initial private SECURITY DEFINER write path with a public
-- event table protected by strict row-level security. Guests can only insert
-- events for currently published slugs; only the venue owner can read them.

drop function if exists public.record_public_venue_event(text, text, text, text);
drop function if exists public.get_owner_venue_analytics(uuid, integer, text);
drop table if exists private.venue_analytics_events;

create table public.venue_analytics_events (
  id uuid primary key default gen_random_uuid(),
  venue_slug text not null,
  event_type text not null check (event_type in ('visit', 'click')),
  action_key text,
  action_label text,
  created_at timestamptz not null default now(),
  constraint venue_analytics_event_payload_check check (
    (event_type = 'visit' and action_key is null and action_label is null)
    or
    (
      event_type = 'click'
      and action_key ~ '^[a-z0-9_-]{1,64}$'
      and action_label is not null
      and char_length(action_label) between 1 and 80
      and action_label !~ '[[:cntrl:]]'
    )
  )
);

alter table public.venue_analytics_events enable row level security;

revoke all on table public.venue_analytics_events from public, anon, authenticated;
grant insert on table public.venue_analytics_events to anon, authenticated;
grant select on table public.venue_analytics_events to authenticated;

create index venue_analytics_events_slug_created_idx
  on public.venue_analytics_events (venue_slug, created_at desc);

create index venue_analytics_events_slug_type_created_idx
  on public.venue_analytics_events (venue_slug, event_type, created_at desc);

create policy "Guests can record events for published venue pages"
  on public.venue_analytics_events
  for insert
  to anon, authenticated
  with check (
    exists (
      select 1
      from public.public_venue_pages as p
      where p.slug = venue_analytics_events.venue_slug
    )
    and (
      (event_type = 'visit' and action_key is null and action_label is null)
      or
      (event_type = 'click' and action_key ~ '^[a-z0-9_-]{1,64}$'
        and action_label is not null
        and char_length(action_label) between 1 and 80
        and action_label !~ '[[:cntrl:]]')
    )
    and (
      (select auth.uid()) is null
      or not exists (
        select 1
        from public.venues as v
        join public.venue_members as vm on vm.venue_id = v.id
        where v.slug = venue_analytics_events.venue_slug
          and vm.user_id = (select auth.uid())
      )
    )
  );

create policy "Owners can read their venue analytics"
  on public.venue_analytics_events
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.venues as v
      join public.venue_members as vm on vm.venue_id = v.id
      where v.slug = venue_analytics_events.venue_slug
        and vm.user_id = (select auth.uid())
        and vm.role = 'owner'
    )
  );

create or replace function public.get_owner_venue_analytics(
  p_venue_slug text,
  p_days integer default 30,
  p_timezone text default 'UTC'
)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_days integer := greatest(7, least(coalesce(p_days, 30), 90));
  v_timezone text := coalesce(nullif(p_timezone, ''), 'UTC');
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
  if v_user_id is null or p_venue_slug is null or not exists (
    select 1
    from public.venues as v
    join public.venue_members as vm on vm.venue_id = v.id
    where v.slug = p_venue_slug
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

  v_today := (now() at time zone v_timezone)::date;
  v_start := v_today - (v_days - 1);

  select
    count(*) filter (where e.event_type = 'visit'),
    count(*) filter (
      where e.event_type = 'visit'
        and e.created_at >= (v_start::timestamp at time zone v_timezone)
        and e.created_at < ((v_today + 1)::timestamp at time zone v_timezone)
    ),
    count(*) filter (where e.event_type = 'click'),
    count(*) filter (
      where e.event_type = 'click'
        and e.created_at >= (v_start::timestamp at time zone v_timezone)
        and e.created_at < ((v_today + 1)::timestamp at time zone v_timezone)
    ),
    max(e.created_at) filter (where e.event_type = 'visit')
  into
    v_total_visits,
    v_period_visits,
    v_total_clicks,
    v_period_clicks,
    v_last_visit_at
  from public.venue_analytics_events as e
  where e.venue_slug = p_venue_slug;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'date', to_char(days.day, 'YYYY-MM-DD'),
        'visits', coalesce(daily.visits, 0)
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
      count(*)::integer as visits
    from public.venue_analytics_events as e
    where e.venue_slug = p_venue_slug
      and e.event_type = 'visit'
      and e.created_at >= (v_start::timestamp at time zone v_timezone)
      and e.created_at < ((v_today + 1)::timestamp at time zone v_timezone)
    group by 1
  ) as daily on daily.day = days.day::date;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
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
      max(e.action_label) as action_label,
      count(*)::integer as click_count,
      round(
        count(*)::numeric * 100.0 / nullif(v_period_clicks, 0),
        1
      ) as percentage
    from public.venue_analytics_events as e
    where e.venue_slug = p_venue_slug
      and e.event_type = 'click'
      and e.created_at >= (v_start::timestamp at time zone v_timezone)
      and e.created_at < ((v_today + 1)::timestamp at time zone v_timezone)
    group by e.action_key
  ) as action_stats;

  return jsonb_build_object(
    'period_days', v_days,
    'total_visits', coalesce(v_total_visits, 0),
    'period_visits', coalesce(v_period_visits, 0),
    'total_clicks', coalesce(v_total_clicks, 0),
    'period_clicks', coalesce(v_period_clicks, 0),
    'last_visit_at', v_last_visit_at,
    'daily', v_daily,
    'actions', v_actions,
    'top_action', v_actions -> 0
  );
end;
$$;

revoke all on function public.get_owner_venue_analytics(text, integer, text) from public, anon, authenticated;
grant execute on function public.get_owner_venue_analytics(text, integer, text) to authenticated;
