-- Public reads go through the curated view only. Keep the base venues
-- table private to the existing owner/member/admin policies.
drop policy if exists "Public can view published venue content" on public.venues;

revoke select (
  name, type, slug, template, branding, blocks, maps, wifi, menu,
  booking, tips, promos, messengers, contacts, links, is_published
) on table public.venues from anon;

-- The view deliberately runs with its owner's privileges so neither anon nor
-- an unrelated signed-in user needs direct access to private venue rows.
alter view public.public_venues
  set (security_invoker = false, security_barrier = true);

revoke all privileges on table public.public_venues from anon, authenticated, public;
grant select on table public.public_venues to anon, authenticated;
