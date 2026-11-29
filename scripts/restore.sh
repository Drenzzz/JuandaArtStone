#!/usr/bin/env bash
# Restore dump ke database target (FR-I07). Contoh:
#   scripts/restore.sh juanda-20260101T000000Z.sql.gz postgresql://user:pass@127.0.0.1:5432/juanda --yes
# Dump dibuat dengan --clean --if-exists, jadi aman dijalankan ke DB yang sudah berisi skema.
set -euo pipefail

DUMP="${1:?Usage: restore.sh <dump.sql.gz> <DATABASE_URL> --yes}"
TARGET="${2:?DATABASE_URL target wajib}"
[ "${3:-}" = "--yes" ] || { echo "Tambahkan --yes untuk konfirmasi (data target akan ditimpa)." >&2; exit 1; }
[ -f "$DUMP" ] || { echo "File dump tidak ditemukan: $DUMP" >&2; exit 1; }

gzip -t "$DUMP"
START=$(date +%s)
gunzip -c "$DUMP" | psql --set ON_ERROR_STOP=1 --single-transaction --dbname="$TARGET" -q
echo "Restore selesai dalam $(( $(date +%s) - START )) detik."
psql --dbname="$TARGET" -Atc "select 'products', count(*) from products union all select 'articles', count(*) from articles union all select 'projects', count(*) from projects union all select 'inquiries', count(*) from inquiries"
