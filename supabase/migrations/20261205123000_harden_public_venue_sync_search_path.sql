-- SECURITY DEFINER trigger function uses fully-qualified table names.
-- Remove public from search_path to prevent object shadowing.
alter function private.sync_public_venue_page() set search_path = '';
