# Project memory

## Product intent & audience

- NFC platform: links NFC tags to venue-specific pages with configurable content blocks.
- Primary users: venue owners/managers managing NFC-tagged locations and their display pages.

## Brand personality & voice

- Russian-speaking primary user (respond in Russian unless context indicates otherwise).
- Professional, instructional tone; concise step-by-step guidance.

## Visual design & UX direction

- Framework: Vite + React (JSX), Tailwind CSS, Lucide React icons, `@/` path alias → `src/`.
- App reads Supabase credentials from `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` env vars — no hardcoded keys.

## Decisions, constraints & rationale

- Supabase project to use: **nfc-platform** (`https://eqplaboklydtfusjdrta.supabase.co`).
- Do **not** use Bolt Database; do **not** create new DB, run SQL, migrations, or alter/drop existing tables/policies.
- Supabase connection is switched via Bolt UI (database icon → Advanced → Connect → select project), not by pasting keys in chat.
- Existing Supabase tables: `venues`, `venue_members`, `pages`, `page_blocks`, `nfc_tags`.
- Connecting external Supabase may require Pro/Teams plan.

## Open questions & assumptions

- Schema details (columns, relationships, RLS policies) for the existing tables are not yet confirmed — pending verification after project switch.
- No confirmation yet that the switch has been completed; tables need re-checking in the new connection.