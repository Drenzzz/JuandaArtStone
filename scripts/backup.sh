#!/usr/bin/env bash
# Backup harian PostgreSQL ke storage eksternal (FR-I06). Retensi: 7 harian + 4 mingguan.
# Env: BACKUP_ENV_FILE (default /home/drenzzz/juandaartstone/.env),
#      BACKUP_REMOTE (rclone, mis. "r2:juandaartstone/database"),
#      BACKUP_DIR (default /home/drenzzz/backups/juanda),
#      BACKUP_GPG_PASSPHRASE_FILE (opsional, enkripsi file env).
set -euo pipefail

ENV_FILE="${BACKUP_ENV_FILE:-/home/drenzzz/juandaartstone/.env}"
BACKUP_DIR="${BACKUP_DIR:-/home/drenzzz/backups/juanda}"
: "${BACKUP_REMOTE:?BACKUP_REMOTE wajib diisi (tujuan rclone di luar VPS, mis. r2:juandaartstone/database)}"

DATABASE_URL="$(grep -E '^DATABASE_URL=' "$ENV_FILE" | head -n1 | cut -d= -f2-)"
[ -n "$DATABASE_URL" ] || { echo "DATABASE_URL tidak ada di $ENV_FILE" >&2; exit 1; }

mkdir -p "$BACKUP_DIR"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
DUMP="$BACKUP_DIR/juanda-$STAMP.sql.gz"

pg_dump --clean --if-exists --no-owner --dbname="$DATABASE_URL" | gzip -9 > "$DUMP"
gzip -t "$DUMP"
[ "$(stat -c %s "$DUMP")" -gt 1024 ] || { echo "Dump terlalu kecil, dibatalkan" >&2; rm -f "$DUMP"; exit 1; }

rclone copyto "$DUMP" "$BACKUP_REMOTE/daily/$(basename "$DUMP")"
# Minggu: salinan mingguan
if [ "$(date -u +%u)" = "7" ]; then
  rclone copyto "$DUMP" "$BACKUP_REMOTE/weekly/$(basename "$DUMP")"
fi

# Env berisi BETTER_AUTH_SECRET & INQUIRY_SALT (GAP-11): hanya dikirim bila dienkripsi
if [ -n "${BACKUP_GPG_PASSPHRASE_FILE:-}" ]; then
  gpg --batch --yes --pinentry-mode loopback --passphrase-file "$BACKUP_GPG_PASSPHRASE_FILE" \
    --symmetric --output "$BACKUP_DIR/juanda-env-$STAMP.gpg" "$ENV_FILE"
  rclone copyto "$BACKUP_DIR/juanda-env-$STAMP.gpg" "$BACKUP_REMOTE/env/juanda-env-$STAMP.gpg"
  rm -f "$BACKUP_DIR/juanda-env-$STAMP.gpg"
else
  echo "PERINGATAN: BACKUP_GPG_PASSPHRASE_FILE kosong, file env tidak dibackup." >&2
fi

# Retensi
rclone delete "$BACKUP_REMOTE/daily" --min-age 7d
rclone delete "$BACKUP_REMOTE/weekly" --min-age 28d
rclone delete "$BACKUP_REMOTE/env" --min-age 28d
find "$BACKUP_DIR" -name 'juanda-*.sql.gz' -mtime +2 -delete

echo "Backup selesai: $DUMP"
