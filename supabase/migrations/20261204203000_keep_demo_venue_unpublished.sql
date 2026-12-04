-- Do not publish a sample/demo venue automatically. All venues are opt-in.
update public.venues set is_published = false where slug = 'aurora-coffee';
