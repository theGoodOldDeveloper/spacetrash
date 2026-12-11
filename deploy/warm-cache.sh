#!/usr/bin/env bash
# Keeps the nginx TLE cache warm so visitors never trigger a CelesTrak download.
# Cron (every 2 h, a few minutes after the cache entries expire):
#   5 */2 * * *  /var/www/spacetrash/deploy/warm-cache.sh >> /var/log/spacetrash-warm.log 2>&1
# Usage: warm-cache.sh [base-url]   (default http://127.0.0.1 with the right Host header)
set -u
BASE="${1:-http://127.0.0.1}"
HOST="spacetrash.thegoodolddeveloper.cloud"
GROUPS_LIST="cosmos-2251-debris iridium-33-debris fengyun-1c-debris cosmos-1408-debris stations starlink oneweb gps-ops galileo geo weather"

for g in $GROUPS_LIST; do
  out=$(curl -sS -o /dev/null -D - -H "Host: $HOST" --max-time 90 "$BASE/tle/$g.tle" 2>&1)
  code=$(printf '%s' "$out" | head -1 | awk '{print $2}')
  cache=$(printf '%s' "$out" | tr -d '\r' | awk -F': ' 'tolower($1)=="x-cache-status"{print $2}')
  echo "$(date -u +%FT%TZ) $g http=$code cache=${cache:-?}"
  sleep 3   # be gentle with CelesTrak
done
