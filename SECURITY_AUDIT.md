# NFC Platform security review

Last reviewed: 2026-12-05

## Checks completed

- Row Level Security is enabled on all 13 public application tables.
- Public visitors read the curated `public_venue_pages` projection rather than the private `venues` source table.
- NFC tag records and internal venue records are not readable by the anonymous role.
- The membership-check function was moved out of the public RPC schema into the private schema and is no longer callable by anonymous users.
- Venue creation is restricted to platform administrators, active partners and owners; ordinary authenticated users are denied.
- User-configurable public links accept only HTTP and HTTPS URLs.
- Production responses have baseline browser security headers configured in Vercel.
- The repository does not contain a `.env` file, and `.env` is excluded by `.gitignore`. A frontend search did not find a service-role key.
- Dependency repair completed with zero npm audit findings; ESLint, TypeScript and the production Vite build all passed.

## Remaining platform warning

Supabase Security Advisor reports that leaked-password protection is disabled. Supabase documents this Have I Been Pwned check as available on Pro and above, not on Free. The project was not upgraded as part of this review. Password rules remain enforced by Supabase Auth and the application-created accounts require at least eight characters with a Latin letter and a digit.

## Scope and limitations

This review covered source-code inspection, Supabase grants and RLS policies, role-based database checks using simulated JWT identities, dependency auditing, linting, type-checking and a production build. It was not an external penetration test. The browser inspection service could not fetch the production site's routes or hidden-file probes, so exposure of those URLs was not reported as dynamically verified. No production data was modified for destructive testing.
