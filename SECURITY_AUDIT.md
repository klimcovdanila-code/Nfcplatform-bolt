# NFC Platform security review

Last reviewed: 2026-12-05

## Checks completed

- Row Level Security is enabled on all 13 public application tables.
- Public visitors read the curated `public_venue_pages` projection rather than the private `venues` source table.
- NFC tag records and internal venue records are not readable by the anonymous role.
- The membership-check function is in the private schema and is not callable by anonymous users.
- Venue creation is restricted to platform administrators, active partners and owners; ordinary authenticated users are denied.
- User-configurable public links accept only HTTP and HTTPS URLs.
- The account-invitation Edge Function requires a valid JWT and a matching `platform_admins` record. Its CORS policy now uses an explicit origin allowlist instead of `*`.
- New account passwords require 12–128 characters with lowercase, uppercase, digits and a symbol. The account screen includes a 20-character generator using the browser cryptographic random API.
- The invite endpoint validates input types and lengths, does not return raw database errors, and does not store passwords in an application table.
- Production responses include CSP, HSTS, `nosniff`, frame protection, a strict referrer policy and a restrictive permissions policy.
- A source search found no `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `debugger`, `console.log`, browser cookie manipulation, or file-upload input. React's normal text escaping is used.
- The repository does not contain a `.env` file, and `.env` is excluded by `.gitignore`. The service-role key is read only from the Edge Function server environment; no service-role key was found in frontend source.
- Dependency audit reports zero npm vulnerabilities. CI passed dependency audit, ESLint, TypeScript type-check and production build.
- The updated production deployment is READY on Vercel. The account-invitation Edge Function is ACTIVE with JWT verification enabled.

## Remaining warnings and limitations

- Supabase Security Advisor reports leaked-password protection disabled. Supabase documents the Have I Been Pwned check as available on Pro and above, not on Free. The project was not upgraded. See [Supabase password security](https://supabase.com/docs/guides/auth/password-security).
- Supabase Auth's browser session uses the Supabase JS client storage mechanism; this SPA does not use a server-issued HttpOnly session cookie. CSP and React escaping reduce XSS exposure, but a successful script injection could still target a browser session.
- The app does not implement its own login lockout. Authentication is delegated to Supabase Auth; the project's exact per-endpoint rate-limit settings were not independently inspected.
- MFA is not enforced for platform administrators in this review.
- A source search did not find obvious debug statements or upload controls. GitHub's full historical secret-scanning alerts were not available, so this is not a guarantee that every historical commit is secret-free.
- The Supabase performance advisor still reports RLS initialization-plan and multiple-permissive-policy notices, plus indexes not yet used. These are performance notices, not evidence of unauthorized access; indexes were not dropped because low usage alone is not proof they are unnecessary.
- Published public venue pages intentionally expose the guest-facing fields in the curated projection, including the Wi-Fi password if the publisher has entered one. Review public content before publishing.

## Scope and limitations

This review covered source-code inspection, Supabase grants and RLS policies, role-based database checks using simulated JWT identities, dependency auditing, linting, type-checking and production builds. It was not an external penetration test. The browser inspection service could not fetch production routes or hidden-file probes, and no destructive production-data tests were performed. A dedicated external test is still needed before treating this as a formal penetration-test result.
