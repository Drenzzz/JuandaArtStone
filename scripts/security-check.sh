#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

echo "[1/4] Build produksi Vike..."
bun run build

echo "[2/4] Cek kebocoran secret di dist/client..."
FORBIDDEN_KEYS="CLOUDINARY_API_SECRET|DATABASE_URL|INQUIRY_SALT|RESEND_API_KEY|postgresql://"
if grep -rnE "$FORBIDDEN_KEYS" dist/client 2>/dev/null; then
  echo "GAGAL: ditemukan referensi secret server di bundle client!"
  exit 1
fi
# Pastikan nilai aktual secret di .env (bila ada) tidak bocor ke dist/client (tanpa mencetak nilai secret)
if [ -f .env ]; then
  for VAR in BETTER_AUTH_SECRET CLOUDINARY_API_SECRET DATABASE_URL INQUIRY_SALT RESEND_API_KEY; do
    VAL=$(grep -E "^${VAR}=" .env | head -n1 | cut -d= -f2- || true)
    if [ "${#VAL}" -ge 8 ] && grep -rnF "$VAL" dist/client >/dev/null 2>&1; then
      echo "GAGAL: nilai aktual ${VAR} terdeteksi di dist/client!"
      exit 1
    fi
  done
fi
echo "OK: 0 secret di dist/client."

echo "[3/4] Cek tidak ada kolom harga di schema database..."
if grep -rnE '\b(price|harga)\b' src/database/drizzle/schema/ 2>/dev/null; then
  echo "GAGAL: ditemukan kolom harga di schema database!"
  exit 1
fi
echo "OK: 0 kolom harga di schema."

echo "[4/4] Cek ukuran gzip entry JS client (target publik <= 150 KB gzip)..."
if [ -d dist/client/assets/entries ]; then
  TOTAL_GZIP=$(find dist/client/assets/entries -name '*.js' -exec gzip -c {} + | wc -c)
  TOTAL_KB=$((TOTAL_GZIP / 1024))
  echo "Total gzip entries JS: ${TOTAL_KB} KB"
fi

echo "Security check lulus."
