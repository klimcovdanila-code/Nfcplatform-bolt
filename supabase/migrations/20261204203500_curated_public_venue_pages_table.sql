-- A separate, curated projection powers public pages. It contains only
-- fields intended for guests and never exposes the source venue table.
create table if not exists public.public_venue_pages (
  id text primary key,
  name text not null,
  type text,
  slug text not null unique,
  template text not null,
  branding jsonb not null,
  blocks jsonb not null,
  maps jsonb not null,
  wifi jsonb not null,
  menu jsonb not null,
  booking jsonb not null,
  tips jsonb not null,
  promos jsonb not null,
  messengers jsonb not null,
  contacts jsonb not null,
  links jsonb not null
);

alter table public.public_venue_pages enable row level security;

drop policy if exists "Published venue pages are public" on public.public_venue_pages;
create policy "Published venue pages are public"
  on public.public_venue_pages
  for select
  to anon, authenticated
  using (true);

revoke all privileges on table public.public_venue_pages from anon, authenticated, public;
grant select on table public.public_venue_pages to anon, authenticated;

create schema if not exists private;

create or replace function private.sync_public_venue_page()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  if tg_op = 'DELETE' then
    delete from public.public_venue_pages where slug = old.slug;
    return old;
  end if;

  if tg_op = 'UPDATE' and old.slug is distinct from new.slug then
    delete from public.public_venue_pages where slug = old.slug;
  end if;

  if new.is_published is true and new.slug is not null then
    insert into public.public_venue_pages (
      id, name, type, slug, template, branding, blocks, maps, wifi, menu,
      booking, tips, promos, messengers, contacts, links
    ) values (
      new.slug, new.name, new.type, new.slug, new.template, new.branding,
      new.blocks, new.maps, new.wifi, new.menu, new.booking, new.tips,
      new.promos, new.messengers, new.contacts, new.links
    )
    on conflict (slug) do update set
      id = excluded.id,
      name = excluded.name,
      type = excluded.type,
      template = excluded.template,
      branding = excluded.branding,
      blocks = excluded.blocks,
      maps = excluded.maps,
      wifi = excluded.wifi,
      menu = excluded.menu,
      booking = excluded.booking,
      tips = excluded.tips,
      promos = excluded.promos,
      messengers = excluded.messengers,
      contacts = excluded.contacts,
      links = excluded.links;
  else
    delete from public.public_venue_pages where slug = new.slug;
  end if;

  return new;
end;
$$;

revoke all on function private.sync_public_venue_page() from public, anon, authenticated;

drop trigger if exists sync_public_venue_page on public.venues;
create trigger sync_public_venue_page
after insert or update of
  name, type, slug, template, branding, blocks, maps, wifi, menu,
  booking, tips, promos, messengers, contacts, links, is_published
or delete on public.venues
for each row execute function private.sync_public_venue_page();

-- Backfill only rows explicitly marked as published.
insert into public.public_venue_pages (
  id, name, type, slug, template, branding, blocks, maps, wifi, menu,
  booking, tips, promos, messengers, contacts, links
)
select
  slug, name, type, slug, template, branding, blocks, maps, wifi, menu,
  booking, tips, promos, messengers, contacts, links
from public.venues
where is_published is true and slug is not null
on conflict (slug) do update set
  id = excluded.id,
  name = excluded.name,
  type = excluded.type,
  template = excluded.template,
  branding = excluded.branding,
  blocks = excluded.blocks,
  maps = excluded.maps,
  wifi = excluded.wifi,
  menu = excluded.menu,
  booking = excluded.booking,
  tips = excluded.tips,
  promos = excluded.promos,
  messengers = excluded.messengers,
  contacts = excluded.contacts,
  links = excluded.links;

drop view if exists public.public_venues;

-- Remove the earlier direct public-table access. Public requests now read
-- only from public.public_venue_pages, which contains no private columns.
drop policy if exists "Public can view published venue content" on public.venues;
revoke select (
  name, type, slug, template, branding, blocks, maps, wifi, menu,
  booking, tips, promos, messengers, contacts, links, is_published
) on table public.venues from anon;
