#!/usr/bin/env bash
# Secret scan. Blocks a commit that contains a key, a token or an .env file.
#   bash scripts/secret-scan.sh          scans the staged files (what the pre-commit hook runs)
#   bash scripts/secret-scan.sh --all    scans every tracked and untracked, non-ignored file
# This project has no secrets at all (no backend, no accounts), so anything it finds is a mistake.
set -u
cd "$(git rev-parse --show-toplevel)" || exit 2

if [ "${1:-}" = "--all" ]; then
  mapfile -t FILES < <(git ls-files -co --exclude-standard)
else
  mapfile -t FILES < <(git diff --cached --name-only --diff-filter=ACM)
fi

fail=0
say() { printf 'secret-scan: %s\n' "$*" >&2; }

# 1. a lockfile must exist, so CI installs exactly what was tested
if [ ! -f package-lock.json ]; then say "package-lock.json is missing. Run npm install and commit it."; fail=1; fi

# 2. env and key files
for f in "${FILES[@]}"; do
  case "$f" in
    .env.example) ;;
    .env|.env.*|*/.env|*/.env.*|*.pem|*.key|*.p12|*.pfx|*id_rsa*|*credentials*.json|*serviceAccount*.json|*service-account*.json)
      say "blocked file: $f"; fail=1 ;;
  esac
done

# 3. well-known token shapes, and quoted secrets assigned to secret-looking names
PATTERNS=(
  'AKIA[0-9A-Z]{16}'
  'gh[pousr]_[A-Za-z0-9]{30,}'
  'github_pat_[A-Za-z0-9_]{30,}'
  'AIza[0-9A-Za-z_-]{35}'
  'xox[baprs]-[A-Za-z0-9-]{10,}'
  'sk-[A-Za-z0-9]{32,}'
  '-----BEGIN [A-Z ]*PRIVATE KEY-----'
  '(api[_-]?key|secret|token|passw(or)?d|private[_-]?key)["'"'"']?[[:space:]]*[:=][[:space:]]*["'"'"'][^"'"'"' ]{12,}["'"'"']'
)
for f in "${FILES[@]}"; do
  [ -f "$f" ] || continue
  case "$f" in package-lock.json|*.png|*.ico|*.woff|*.woff2|scripts/secret-scan.sh) continue ;; esac
  for p in "${PATTERNS[@]}"; do
    if grep -I -n -E -i -- "$p" "$f" >/tmp/secret-scan.hit 2>/dev/null; then
      say "possible secret in $f:"; sed 's/^/    /' /tmp/secret-scan.hit | cut -c1-120 >&2; fail=1
    fi
  done
done
rm -f /tmp/secret-scan.hit

if [ "$fail" -ne 0 ]; then say "FAILED. Fix the above. Never bypass this with --no-verify."; exit 1; fi
say "ok (${#FILES[@]} files)"
