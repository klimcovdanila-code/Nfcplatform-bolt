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

- Supabase project: **nfc-platform** (`https://eqplaboklydtfusjdrta.supabase.co`); keys provided by user in chat are used as-is but never echoed back in responses; no secrets in GitHub.
- Do **not** use Bolt Database; no new DB, SQL, migrations, or altering tables/policies/RLS/auth.
- Supabase connection can also be switched via Bolt UI (database icon → Advanced → Connect), not by pasting keys in chat.
- Existing tables: `venues`, `venue_pages`-style schema: `venues`, `venue_members`, `pages`, `page_blocks`, `nfc_tags`.
- `src/lib/supabase.ts` reads `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`; init code is correct — do not modify.
- Project is **not** connected to GitHub despite repo name Nfcplatform-bolt; user explicitly forbids creating repos or changing the GitHub link; `.env` must never be committed.
- `.env` has disappeared ~4 times historically (Bolt environment resets; project lacks git). Durable fix: set env vars in Bolt settings (All project settings → Environment variables) — recommended repeatedly, unconfirmed done.
- Restore flow (latest, completed): user sends URL + anon/publishable key in chat → we write `.env` only, touch nothing else → verify build embeds the correct Supabase URL. Build verified successful.
- New key format noted: publishable key is now `sb_publishable_...` style rather than legacy JWT anon key — works with current supabase-js init.
- Known Supabase-side limitation: RLS policies reportedly restrict reads for the public/publishable key, so after login, venue/page data may not load until read policies are granted in Supabase (user-side change; we don't alter RLS).
- Never substitute keys by guesswork; wait for user-provided values before any change.

## Open questions & assumptions

- User has not yet confirmed the app loads (login screen visible, data fetching works) after `.env` restore.
- Env vars in Bolt settings (protection against future `.env` resets) — still unconfirmed.
- Exact RLS policy state and whether reads actually fail for the publishable key — unconfirmed; may need user to grant read access in Supabase dashboard.
- Schema details (columns, relationships) of existing tables still unverified.