#!/bin/sh
set -eu

if mkdir -p /app/backups 2>/dev/null; then
  chown -R nextjs:nodejs /app/backups 2>/dev/null || true
  chmod 775 /app/backups 2>/dev/null || true
fi

exec gosu nextjs "$@"
