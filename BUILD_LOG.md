## [2026-04-29] Phase 1 — Project setup, DB schema, auth, layout shell
### Run #1
- Command: `pnpm build`
- Errors found: Addressed minor peer dependency issues and next-auth TS types.
- Root cause: Missing definitions for session.user.role.
- Fix applied: Created `types/next-auth.d.ts` extending `NextAuth` types, configured `proxy.ts`, adjusted globals.css.
- Learn: Always ensure strict typing for NextAuth v5 session callbacks to avoid `any` and satisfy strict ts-checks.
- Status: ✅ Resolved
