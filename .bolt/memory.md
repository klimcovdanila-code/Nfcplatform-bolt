# Project memory

## Product intent & audience

- NFC platform: links NFC tags to venue-specific pages with configurable content blocks.
- Primary users: venue owners/managers managing NFC-tagged locations and their display pages.

## Brand personality & voice

- Russian-speaking primary user (respond in Russian unless context indicates otherwise).
- Professional, instructional tone; concise step-by-step guidance.

## Visual design & UX direction

- Framework: Vite + React (JSX), Tailwind CSS, Lucide React icons, `@/` path alias → `src/`.
- App intentionally shows a protective screen («Нет подключения к базе данных») instead of the UI when `.env` / Supabase credentials are missing — this is deliberate behavior, not a bug.

## Decisions, constraints & rationale

- Supabase project: **nfc-platform** (`https://eqplaboklydtfusjdrta.supabase.co`); publishable key known (never shown in chat/responses).
- Do **not** use Bolt Database; no new DB, SQL, migrations, or altering tables/policies/RLS/auth.
- Supabase connection is switched via Bolt UI (database icon → Advanced → Connect), not by pasting keys in chat.
- Existing tables: `venues`, `venue_pages`… `venues`, `venue_members`, `pages`, `page_blocks`, `nfc_tags`.
- `src/lib/supabase.ts` init code is correct; reads `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`.
- Codebase builds and type-checks cleanly (verified via read-only diagnostics, 2025 step: no changes allowed).
- Project is **not** connected to GitHub; no git history — files only in Bolt version history.
- **Recurring issue**: `.env` has disappeared ~3 times (Bolt environment resets it because project lacks git). Backup remedies: download ZIP or connect GitHub via Bolt UI.
- Durable fix: set environment variables via Bolt project settings (All project settings → Environment variables).

## Open questions & assumptions

- Schema details (columns, relationships, RLS policies) of existing tables still unconfirmed after project switch.
- `.env` currently missing again; awaiting user confirmation to restore it and rebuild.
- Whether user has set env vars in Bolt settings (permanent protection) is unconfirmed.