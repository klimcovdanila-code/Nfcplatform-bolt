-- Add an explicit publication switch. Existing and newly-created venues
-- remain private drafts until their owner publishes them.
alter table public.venues
  add column if not exists is_published boolean not null default false;

-- The demo Aurora venue is the first page intended to be guest-accessible.
update public.venues
set is_published = true
where slug = 'aurora-coffee';

alter table public.venues enable row level security;

drop policy if exists "Public can view published venue content" on public.venues;
create policy "Public can view published venue content"
  on public.venues
  for select
  to anon, authenticated
  using (is_published is true);

-- Do not grant the anonymous role broad table access. It can read only the
-- guest-facing fields needed to render a public page, never NFC tag metadata,
-- internal counters, or legacy migration identifiers.
revoke all privileges on table public.venues from anon, public;
grant select (
  name, type, slug, template, branding, blocks, maps, wifi, menu,
  booking, tips, promos, messengers, contacts, links, is_published
) on table public.venues to anon;

-- The view uses the caller's privileges and RLS. Its id is the public slug,
-- not the internal UUID. Sensitive table columns are deliberately omitted.
create or replace view public.public_venues
with (security_invoker = true, security_barrier = true)
as
select
  slug as id,
  name,
  type,
  slug,
  template,
  branding,
  blocks,
  maps,
  wifi,
  menu,
  booking,
  tips,
  promos,
  messengers,
  contacts,
  links
from public.venues
where is_published is true;

revoke all privileges on table public.public_venues from anon, authenticated, public;
grant select on table public.public_venues to anon, authenticated;
