#!/usr/bin/env bash
# Weekly price-observation sync for the wikisites price index.
# Runs the crawler, commits fresh observations, gated-pushes to Forgejo.
# Designed for a systemd user timer (price-sync.timer).
set -euo pipefail

REPO=/home/wyatt/dev/src/forgejo.wyattau.com/KP/wikisites
LOG=/home/wyatt/.local/share/wikisites/price-sync.log
mkdir -p "$(dirname "$LOG")"

cd "$REPO"
{
  echo "── price-sync $(date -u '+%Y-%m-%dT%H:%M:%SZ')"
  bun install --frozen-lockfile >/dev/null 2>&1 || true
  bun scripts/price-crawler.ts
} >> "$LOG" 2>&1

if git diff --quiet -- packages/encp/src/content/prices/; then
  echo "no price changes — nothing to commit" >> "$LOG"
  exit 0
fi

git add packages/encp/src/content/prices/
git commit -q -m "chore(prices): weekly crawler sync - fresh observations" || exit 0

# Gated push: only when no CI jobs are in flight on the target commit.
git fetch origin main -q
CRED=$(printf "protocol=https\nhost=forgejo.wyattau.com\n\n" | git credential fill 2>/dev/null | grep -E "^password=" | cut -d= -f2)
PENDING=$(curl -4 -sS --max-time 60 -u "wyatt:$CRED" -H "Accept: application/json" \
  "https://forgejo.wyattau.com/api/v1/repos/KP/wikisites/commits/$(git rev-parse origin/main)/status" \
  | python3 -c "import json,sys; print(sum(1 for s in json.load(sys.stdin).get('statuses',[]) if s['status']=='pending'))" 2>/dev/null || echo 1)

if [ "${PENDING:-1}" = "0" ]; then
  git push origin main >> "$LOG" 2>&1 && echo "pushed $(git rev-parse --short HEAD)" >> "$LOG"
else
  echo "holding push — $PENDING CI jobs in flight (rides the next run)" >> "$LOG"
fi
