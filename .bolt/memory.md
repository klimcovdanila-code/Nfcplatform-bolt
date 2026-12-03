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

- Supabase project: **nfc-platform** (`https://eqplaboklydtfusjdrta.supabase.co`); publishable key known but never shown in chat/responses; no secrets in GitHub.
- Do **not** use Bolt Database; no new DB, SQL, migrations, or altering tables/policies/RLS/auth.
- Supabase connection is switched via Bolt UI (database icon → Advanced → Connect), not by pasting keys in chat.
- Existing tables: `venues`, `venue_members`, `pages`, `page_blocks`, `nfc_tags`.
- `src/lib/supabase.ts` reads `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`; init code is correct — do not modify.
- Codebase builds and type-checks cleanly (verified read-only).
- Project is **not** connected to GitHub despite repo name Nfcplatform-bolt; user explicitly forbids creating repos or changing the GitHub link.
- `.env` has disappeared ~4 times (Bolt environment resets; project lacks git). Durable fix: set env vars in Bolt settings (All project settings → Environment variables) — user instructed, unconfirmed done.
- User-driven restore flow agreed: user adds `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (publishable/anon key only, not service_role) in Bolt settings → confirms → then we restore local `.env`, verify build and connection.
- Never substitute keys by guesswork; wait for user confirmation before any change.

## Open questions & assumptions

- `.env` currently missing again; env vars not present in Bolt settings — awaiting user to add both values and confirm.
- Whether user has added env vars in Bolt settings (permanent protection) is unconfirmed.
- Schema details (columns, relationships, RLS policies) of existing tables still unconfirmed after project switch.