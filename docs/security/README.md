# docs/security

This folder exists in *your* repo once the skills have run. Here it only documents the layout:

- `release.md`: written by `/setup-security-skills`. How the repo ships.
- `THREAT-MODEL.md`: written by `/threat-model`. Entry points, boundaries, actors.
- `reviews/<date>-<ref>.md`: written by `/threat-review` and `/secrets-audit`. These quote unfixed vulnerabilities. `/setup-security-skills` asks whether to commit them and, if not, writes `reviews/.gitignore` to keep them out of git.
