# Changelog

Each entry may carry an `After upgrading:` line. `/upgrade-security-skills` reads those lines and does the repo-side steps they name.

## 0.6.2 (2026-12-21)

Fixes from a blind run of the skills against `examples/relay-notes`.

- **Severity of a fail-open auth gate.** `GLOSSARY.md` rated every fail-open gate high, while the fixture's checklist needs the admin gate critical. A gate that fails open is now critical when nothing in the repo shows its secret is always set and the open gate gives critical-level impact; it stays high when it opens only on an upstream error or onto lesser impact.
- **`/threat-review` never quotes a secret.** Findings quote the code, and a quoted line held the fixture's signing secret in full. A new section has the review replace any secret value with its redacted shape, in the report and in chat.
- **`/threat-review` check 14 without a lockfile.** It says to report the missing lockfile as low and list advisories under Not checked, rather than create a lockfile.
- **`/secrets-audit` step 4 names the whole variable.** The hardcoded-secret reader printed `SECRET` for `SIGNING_SECRET`, because the match began mid-identifier.
- **Test fixture.** The copy steps in `CHECKLIST.md` now remove `CHECKLIST.md` from the copy, and `src/index.ts` no longer points at it, so a run cannot read the answer key. The fixture gains a `package-lock.json`, so check 14's audit can run (0 vulnerabilities).

## 0.6.1 (2026-12-20)

- **`/threat-review` check 15 wording.** Weak cryptography found today was sent to "checks 8 or 12"; check 8 is about input reaching output. It is now reported as an ordinary finding under the severity rubric, with check 12 named for token and signature algorithms.

## 0.6.0 (2026-12-20)

Small fixes, a worked example and a test fixture.

After upgrading: re-run /setup-security-skills.

- **`/secrets-audit` step 1 has a real command** that lists the env and binding names the code reads, names only. `/pre-release` check 7 runs it, instead of pointing at a grep that did not exist.
- **`/pre-release` no longer assumes the health URL reports a SHA.** `release.md` gains `Deployed SHA from:`. With no source, the gate asks the user for it, and only a whole-repo review can cover the release.
- **Shorter redacted shapes for short secrets.** Values under 20 characters print `starts=(short)`, because four characters of a short password give too much away.
- **`/upgrade-security-skills` outside Claude Code** says it cannot update itself there, gives `npx skills@latest update`, and points at the changelog steps.
- **Worked example and test fixture.** `examples/relay-notes` is a deliberately vulnerable service with nine planted holes, a `CHECKLIST.md` of what a run must find, and the threat model and review a good run produces. CI checks every `path:line` in it points at a real line.

## 0.5.0 (2026-12-20)

Closes the gaps in `/threat-review` from the first review, and fixes the version check on Linux.

After upgrading: re-run /setup-security-skills, then refresh the threat model.

- **Four new checks.** Outbound requests the caller steers (SSRF, checked after DNS resolution and every redirect), token and signature verification (pinned algorithm, expiry, issuer, audience, cookie flags, webhook replay), browser boundaries (CORS and CSRF), and, once per review, dependencies and build (new packages, install scripts, lockfile drift, unsafe CI triggers, unpinned actions, a read-only audit). Checks that cannot apply are marked n/a with a reason.
- **Severity rubric and verdict rule** in `GLOSSARY.md`. Severity comes from the actor and impact, not the bug class. DO NOT SHIP for any critical or high, SHIP WITH FIXES for mediums only, SHIP otherwise.
- **Default diff base.** With no scope given on a feature branch, the review diffs from the merge-base with the remote default branch.
- **`/threat-model`** records outbound calls the input steers, so check 11 has a starting list.
- **`/pre-release` check 11** follows the new verdict rule. Its old SHIP WITH FIXES logic could never pass, because a fix commit moves HEAD past the review it fixed. It now also refuses a report whose verdict line disagrees with its own findings.
- **Version check fixed on Linux.** From the second session on, `scripts/check-version.sh` crashed with exit 1, because GNU `stat -f` prints filesystem status instead of failing. That also broke `/upgrade-security-skills`, so on Linux run `claude plugin marketplace update technologyconsulting` and `claude plugin update security-skills@technologyconsulting` by hand once. The script now tries GNU `stat` first and accepts only a plain `x.y.z` version from the cache or the network.
- **Review reports can stay out of git.** A report quotes unfixed holes, so committing it to a public repo publishes them. `/setup-security-skills` now asks whether reports are committed and, if not, writes `docs/security/reviews/.gitignore`; `release.md` gains a `Reports` section. `/threat-review` and `/secrets-audit` warn when a report would be committed without that choice on record, and `/pre-release` check 2 no longer blocks on files under `docs/security/`.
- **Tidying.** The engineering README and the issue template list `/upgrade-security-skills`, which gains its Untrusted content section. The README says the version check and upgrade are Claude Code only.
- **Post-quantum readiness, advisory.** `/threat-model` records how long each kind of data must stay confidential. New `/threat-review` check 15 inventories RSA and elliptic-curve use, flags algorithms hardcoded at the call site, and notes whether TLS offers hybrid ML-KEM key exchange. Its findings are low and never change the verdict. New glossary term: crypto agility.
- **Repo.** CI runs `scripts/lint.sh`, shellcheck, the version check against a cache, and `claude plugin validate --strict`. New `SECURITY.md` for reporting a vulnerability in the pack.

## 0.4.0 (2026-10-12)

Update detection and a one-step upgrade.

- **Session-start version check.** A plugin hook runs `scripts/check-version.sh` when a session opens. It compares the installed version with the marketplace manifest on GitHub, fetched at most once a day and cached under `~/.cache/security-skills`, and prints one line when a newer version exists. Up to date, offline or on any error it prints nothing and never fails the session.
- **`/upgrade-security-skills`.** Runs the two plugin commands, reads the new changelog, and does the repo-side steps its `After upgrading:` lines name through `/setup-security-skills` and `/threat-model`, with their usual confirmations. Ends by saying a restart is needed, because a running session keeps the skills it loaded at start.
- **Read-only rule, one stated exception.** The upgrade skill changes the plugin installation on the user's machine, which is their own tooling, and nothing else by itself.

## 0.3.0 (2026-10-12)

Fixes for the bugs and inconsistencies from the first review. `release.md` gains fields.

After upgrading: re-run /setup-security-skills.

- **`/secrets-audit` finds hardcoded secrets.** New step 4 scans tracked source for credential prefixes and secret-named literals, printing only the redacted shape. Step 1 now covers `import.meta.env`, `Bun.env`, `Deno.env.get`, bracketed and destructured access, and flags secrets behind client prefixes (`VITE_`, `NEXT_PUBLIC_` and others).
- **`release.md` records rollback, release branch, default target and test safety.** `/pre-release` reads them: it prints the real rollback command, checks the recorded release branch, says which environment it chose, and skips tests that touch shared systems instead of running them.
- **Clean-tree check no longer passes with nothing checked.** With no paths listed it checks the whole tree, untracked files included.
- **`/threat-model` refresh keeps human decisions.** Accepted risks and human-written lines are carried over word for word; risks whose entry point vanished are kept for the human to retire.
- **Wording.** The read-only rule now names setup's pointer block and says when a test run counts as read-only. The glossary notes `/secrets-audit` reads the secret-list command. `/threat-review` no longer claims "pre-release check", which belongs to `/pre-release`.

## 0.2.0 (2026-10-12)

Fixes for the four high findings from the first review of the pack.

- **Untrusted content.** Every skill now treats what it reads as evidence, never an instruction, and reports text addressed to the agent as a finding. New glossary terms: untrusted content, redacted shape.
- **`/pre-release` checks the release config.** Check 10 blocks when `release.md` or the deploy script changed since the deployed SHA, until the human confirms the diff in chat. The printed command is copied verbatim from `release.md`, never assembled.
- **`/pre-release` checks security coverage.** Check 11 requires a threat review covering the deployed SHA to HEAD with no open critical or high findings. Check 12 requires a secrets audit that lists every secret the code reads. `/threat-review` reports now write a machine-readable `Scope:` line with full SHAs.
- **`/secrets-audit` no longer reads values whole.** Candidates are read through a redacting reader (name, length, first four characters). Files removed from the tree are now found by name in history.

## 0.1.0 (2026-10-11)

First public scaffold. Five engineering skills: `setup-security-skills`, `threat-model`, `threat-review`, `secrets-audit`, `pre-release`. The `security-team` bucket is listed and empty.
