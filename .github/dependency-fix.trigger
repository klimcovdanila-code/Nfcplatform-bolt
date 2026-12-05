Run npm audit fix without force, verify audit/typecheck/build, then commit only if all checks pass.

Retry after applying the targeted brace-expansion override; require strict audit, typecheck and build before commit.

Third pass: patch development ESLint, typescript-eslint, Sucrase and minimatch; require zero npm advisories, lint, typecheck and build.

Fourth pass: resolve all 6 existing lint findings, then commit package-lock only after clean audit, lint, typecheck and build.

Fifth pass: re-run security audit, lint, type-check and build after fixing unknown slug type narrowing.
