# Security policy

## Reporting a vulnerability

Report it privately through GitHub: the **Security** tab of this repo, then **Report a vulnerability**. Please do not open a public issue or discussion for it.

Say which skill or script, the version (`bash scripts/check-version.sh --status` prints it), what you ran, and what happened. A short repo or transcript that reproduces it helps most. Strip anything private first.

You will get a first reply within five working days. Fixes ship as a new version with a changelog entry, and the reporter is credited there unless they ask not to be.

## What counts

This pack reads code and reports. A vulnerability is any way it does more than that, or reports less than it should because someone arranged it. For example:

- a skill writes, runs or changes something outside the read-only rule in `AGENTS.md`;
- a secret value reaches the agent's context, chat or a report in full, rather than as its redacted shape;
- text in a repo under review steers a skill: hides a finding, turns NO-GO into GO, or gets a command run;
- `/pre-release` prints a deploy command that did not come from `release.md` at HEAD, or that changed without the human confirming it;
- `scripts/check-version.sh` or the session hook fails the session, writes outside its cache, or passes remote text into the session.

A finding a skill missed in your own code is an observed failure, not a vulnerability in this pack. Use the issue template for those, with anything sensitive removed.

## Supported versions

The latest release only. Claude Code installs update themselves; others update with `npx skills@latest update`.
