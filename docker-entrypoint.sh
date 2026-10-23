#!/bin/sh
set -eu

mkdir -p /app/backups
chown -R nextjs:nodejs /app/backups
chmod 775 /app/backups

exec gosu nextjs "$@"
