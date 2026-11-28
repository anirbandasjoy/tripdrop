#!/bin/sh
# Calls POST /api/cron/cleanup every CLEANUP_INTERVAL_MINUTES (default 5).
# The job is idempotent and concurrency-safe, so overlapping or retried calls are harmless.
set -u
: "${CRON_SECRET:?CRON_SECRET is required}"
APP_URL="${CLEANUP_TARGET_URL:-http://app:3000}"
INTERVAL=$(( ${CLEANUP_INTERVAL_MINUTES:-5} * 60 ))

echo "TripDrop cleanup scheduler: every ${INTERVAL}s -> ${APP_URL}/api/cron/cleanup"
while true; do
  STATUS=$(curl -s -o /tmp/cleanup.json -w '%{http_code}' --max-time 290 \
    -X POST -H "Authorization: Bearer ${CRON_SECRET}" "${APP_URL}/api/cron/cleanup" || echo "000")
  echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) cleanup status=${STATUS} $(cat /tmp/cleanup.json 2>/dev/null)"
  sleep "${INTERVAL}"
done
