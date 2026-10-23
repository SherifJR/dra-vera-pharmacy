#!/bin/sh
set -eu

if mkdir -p /app/backups 2>/dev/null; then
  chmod 775 /app/backups 2>/dev/null || true
fi

exec "$@"
