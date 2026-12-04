drop policy if exists "Public can view published venue content" on public.venues;
create policy "Public can view published venue content"
  on public.venues
  for select
  to anon, authenticated
  using (is_published is true);

grant select on table public.public_venues to anon, authenticated;