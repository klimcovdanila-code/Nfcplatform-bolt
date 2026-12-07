-- The anon insert policy must not query private venue memberships
-- (anon intentionally has no SELECT access to venues). Filter staff test visits
-- in a private trigger instead; trigger functions run with their owner privileges.
drop policy if exists "Guests can record events for published venue pages"
  on public.venue_analytics_events;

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
      (
        event_type = 'click'
        and action_key ~ '^[a-z0-9_-]{1,64}$'
        and action_label is not null
        and char_length(action_label) between 1 and 80
        and action_label !~ '[[:cntrl:]]'
      )
    )
  );

create or replace function private.skip_member_analytics_events()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null
    and exists (
      select 1
      from public.venues as v
      join public.venue_members as vm on vm.venue_id = v.id
      where v.slug = new.venue_slug
        and vm.user_id = (select auth.uid())
    )
  then
    return null;
  end if;

  return new;
end;
$$;

revoke all on function private.skip_member_analytics_events() from public, anon, authenticated;

drop trigger if exists skip_member_analytics_events on public.venue_analytics_events;
create trigger skip_member_analytics_events
before insert on public.venue_analytics_events
for each row execute function private.skip_member_analytics_events();
