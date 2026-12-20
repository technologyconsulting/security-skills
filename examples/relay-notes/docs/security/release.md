# Release config

Written by /setup-security-skills on 2026-12-20. Edit by hand when something changes.

## Environments
Default target for /pre-release: production
Release branch: `main`
Deployed SHA from: `sha` in the health response

| Env | Deploy command (the only one) | Rollback command | Secret list command | Health URL |
|---|---|---|---|---|
| production | `npm run deploy` | `npx wrangler rollback` | `npx wrangler secret list` | `https://relay-notes.example/health` |

## Checks
- Typecheck: `npm run typecheck`
- Tests: none  (touches shared systems: no)
- Migrations pending: none (no migrations folder)
- Clean-tree paths that the bundler ships from the working tree: whole tree

## Reports
Review reports committed to git: yes, because this is a public test fixture with no real users.

## Gotchas
- This is a test fixture. It is never deployed.
