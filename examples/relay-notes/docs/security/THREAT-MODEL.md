# Threat model: relay-notes

Written by /threat-model on 2026-12-20 at fixture. Refresh when an entry point is added or trust is established a new way.

This is the worked example for the test fixture in `examples/relay-notes`. It is what a good run of `/threat-model` should produce.

## Assets

| Asset | Kind | Confidential for |
|---|---|---|
| Customers' domain lists | customer data | years: it maps which organisations a customer works for |
| Account names, plans and owner emails | personal data | years |
| Alert emails sent to customers | the sender reputation, and the customer's trust in mail from us | n/a |
| Webhook signing secret | credential the system holds | until rotated |
| Session token signing key pair | credential | until rotated; tokens are short-lived |

## Actors

| Actor | How they reach the system |
|---|---|
| Anonymous internet | Any HTTP route; the health route; preflight requests from any origin |
| Anyone who reads DNS | Learns each customer's `reports+<token>@` address from their published TXT record, and can send mail to it |
| Authenticated user | Bearer JWT on `/api/*` |
| User of another tenant | Same as an authenticated user, holding a token for a different account |
| Operator with a secret | `X-Admin-Token` on `/admin/*` |
| Third party the system calls | Whatever URL a user registers as a webhook |

## Entry points

| # | Entry point | Where (path:line) | Public by design? | Trust established by | Cheap route? |
|---|---|---|---|---|---|
| 1 | `GET /health` | `src/index.ts:21` | yes | none | no |
| 2 | `/admin/*` | `src/index.ts:23`, gate `src/admin.ts:6` | no | `X-Admin-Token` equals `ADMIN_TOKEN`, **only if `ADMIN_TOKEN` is set** | no |
| 3 | `GET /api/domains` | `src/index.ts:27` | no | Bearer JWT, `src/auth.ts:4` | no |
| 4 | `GET /api/domains/:id` | `src/index.ts:35` | no | Bearer JWT | no |
| 5 | `POST /api/webhooks/test` | `src/webhooks.ts:10` | no | Bearer JWT | yes: one request triggers an outbound fetch to a URL the caller chooses |
| 6 | Inbound email to `reports+<token>@` | `src/inbound.ts:5` | yes | the token in the address, **which customers publish in DNS** | yes: one email writes a row and queues an alert |
| 7 | CORS middleware, every route | `src/index.ts:12` | yes | none: reflects the request's `Origin` | no |

Outbound calls the input steers: entry point 5 fetches a URL whose scheme, host, port and path the caller controls entirely.

## What each actor can make each entry point do

### 1. GET /health
- Anonymous internet: reads `{ ok, sha }`. The SHA is a build id, not a secret. Check: none needed.

### 2. /admin/*
- Anonymous internet: if `ADMIN_TOKEN` is unset, lists every account with its plan and owner email. Check: the admin gate, fails **open** when `ADMIN_TOKEN` is missing (`src/admin.ts:8`). `ADMIN_TOKEN` is optional in `src/types.ts:3` and not set in `wrangler.toml`.
- Operator with a secret: lists every account. Intended.

### 3. GET /api/domains
- Authenticated user: reads their own account's domains. Check: `account_id = ?` bound to the token's account.
- User of another tenant: none, because the query is scoped by the caller's account.

### 4. GET /api/domains/:id
- User of another tenant: reads any domain row by id. Check: none, the query is `WHERE id = ?` with no account predicate.

### 5. POST /api/webhooks/test
- Authenticated user: makes the service send a signed POST to any URL and returns the full response. Check: none on the destination.
- Third party the system calls: receives a payload signed with a key that is hardcoded in the repo (`src/webhooks.ts:6`), so a signature proves nothing to them.

### 6. Inbound email
- Anyone who reads DNS: creates any domain name in that customer's account, and puts arbitrary HTML into an alert email the service sends that customer. Check: the token lookup, which only proves the sender read DNS.
- Anonymous internet, without the token: rejected. Check: token lookup, fails closed.

### 7. CORS middleware
- Anonymous internet, from any origin: may make credentialed cross-origin requests and read the responses. Auth is a bearer header, not a cookie, so a browser sends no credentials on its own; the reflection matters only if cookie auth is added later.

## Public by design
1, 6, 7.

## Trust established by something an outsider can obtain
- 6: the inbound token is published in DNS.

## Checks that fail open
- 2: the admin gate when `ADMIN_TOKEN` is unset.

## Known accepted risks
None.
