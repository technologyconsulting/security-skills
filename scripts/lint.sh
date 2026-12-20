#!/usr/bin/env bash
# Repo checks, run in CI and locally: bash scripts/lint.sh
# Prints one line per problem and exits 1 if there is any.

set -u
cd "$(dirname "$0")/.." || exit 1
fail=0
problem() { printf '%s\n' "$*"; fail=1; }

version_of() {
  sed -n 's/.*"version"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' "$1" | head -1
}

# 1. One version everywhere: package.json, plugin.json, the top changelog entry.
pkg="$(version_of package.json)"
plugin="$(version_of .claude-plugin/plugin.json)"
log="$(sed -n 's/^## \([0-9][0-9.]*\) .*/\1/p' CHANGELOG.md | head -1)"
[ "$pkg" = "$plugin" ] || problem "version: package.json is $pkg, plugin.json is $plugin"
[ "$plugin" = "$log" ] || problem "version: plugin.json is $plugin, top CHANGELOG entry is $log"

# 2. No em-dashes in the repo's prose (AGENTS.md).
while IFS= read -r hit; do
  problem "em-dash: $hit"
done < <(git grep -nI $'\u2014' -- . ':!scripts/lint.sh' 2>/dev/null)

# 3. Every engineering skill is in plugin.json, the README table and the
#    engineering README, and has an Untrusted content section; plugin.json
#    lists nothing that does not exist.
for dir in skills/engineering/*/; do
  name="$(basename "$dir")"
  [ -f "$dir/SKILL.md" ] || { problem "skill $name: no SKILL.md"; continue; }
  grep -q "\"./skills/engineering/$name\"" .claude-plugin/plugin.json || problem "skill $name: missing from plugin.json skills"
  grep -q "(./skills/engineering/$name/SKILL.md)" README.md || problem "skill $name: missing from the README table"
  grep -q "(./$name/SKILL.md)" skills/engineering/README.md || problem "skill $name: missing from skills/engineering/README.md"
  grep -q '^## Untrusted content' "$dir/SKILL.md" || problem "skill $name: no '## Untrusted content' section"
  grep -q "^name: $name\$" "$dir/SKILL.md" || problem "skill $name: frontmatter name does not match its folder"
done
while IFS= read -r path; do
  [ -f "$path/SKILL.md" ] || problem "plugin.json: $path has no SKILL.md"
done < <(sed -n 's/^[[:space:]]*"\(\.\/skills\/[^"]*\)".*/\1/p' .claude-plugin/plugin.json)

# 4. Nothing from the security-team bucket ships before it is promoted.
grep -q 'skills/security-team/' .claude-plugin/plugin.json && problem "plugin.json: ships a security-team skill"

# 5. Every path:line in the worked example points at a real line of the fixture.
ex=examples/relay-notes
for doc in "$ex/CHECKLIST.md" "$ex"/docs/security/THREAT-MODEL.md "$ex"/docs/security/reviews/*.md; do
  [ -f "$doc" ] || continue
  while IFS= read -r ref; do
    file="${ref%%:*}"; line="${ref##*:}"
    if [ ! -f "$ex/$file" ]; then problem "example: $doc cites $ref, no such file"
    elif [ "$line" -gt "$(wc -l < "$ex/$file")" ]; then problem "example: $doc cites $ref, past the end of the file"
    fi
  done < <(grep -oE 'src/[A-Za-z0-9_./-]+\.ts:[0-9]+' "$doc" | sort -u)
done

# 6. Shell scripts parse.
for f in scripts/*.sh; do bash -n "$f" || problem "syntax: $f"; done

[ "$fail" = 0 ] && echo "lint: ok"
exit "$fail"
