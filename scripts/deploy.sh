#!/usr/bin/env bash
# Deploy: build di lokal/CI, VPS hanya menerima artifact (06 §7). Rollback = deploy tag lama.
# Usage: DEPLOY_HOST=juanda@vps scripts/deploy.sh [git-tag]
# Env: DEPLOY_HOST (wajib), DEPLOY_PATH (default /srv/juanda/app), PORT (default 4422)
set -euo pipefail

: "${DEPLOY_HOST:?DEPLOY_HOST wajib, mis. juanda@203.0.113.10}"
DEPLOY_PATH="${DEPLOY_PATH:-/srv/juanda/app}"
PORT="${PORT:-4422}"
TAG="${1:-}"

cd "$(dirname "$0")/.."
SRC="$PWD"
if [ -n "$TAG" ]; then
  SRC="$(mktemp -d)"
  git worktree add --detach "$SRC" "$TAG"
  trap 'git worktree remove --force "$SRC"' EXIT
elif [ -n "$(git status --porcelain)" ]; then
  echo "Working tree kotor. Commit dulu atau deploy dari tag." >&2
  exit 1
fi

cd "$SRC"
echo "[1/7] Build ($(git rev-parse --short HEAD))"
bun install --frozen-lockfile
bun run lint
bun run typecheck
bun test
bun run build
bash scripts/security-check.sh

echo "[2/7] Kirim artifact"
rsync -az --delete dist/ "$DEPLOY_HOST:$DEPLOY_PATH/dist/"
rsync -az package.json bun.lock drizzle.config.ts "$DEPLOY_HOST:$DEPLOY_PATH/"
rsync -az --delete src/database/migrations/ "$DEPLOY_HOST:$DEPLOY_PATH/src/database/migrations/"
rsync -az src/server/load.ts "$DEPLOY_HOST:$DEPLOY_PATH/src/server/load.ts"

echo "[3/7] Install dependency produksi di VPS (tanpa build)"
ssh "$DEPLOY_HOST" "cd $DEPLOY_PATH && bun install --frozen-lockfile --production"

echo "[4/7] Backup database sebelum migrasi"
ssh "$DEPLOY_HOST" "BACKUP_REMOTE=\${BACKUP_REMOTE:?} /usr/local/bin/juanda-backup"

echo "[5/7] Migrasi (forward-only)"
ssh "$DEPLOY_HOST" "cd $DEPLOY_PATH && set -a && . /etc/juanda/juanda.env && set +a && bun run drizzle:migrate"

echo "[6/7] Restart service"
ssh "$DEPLOY_HOST" "sudo systemctl restart juanda-app"

echo "[7/7] Health check"
for i in 1 2 3 4 5 6 7 8 9 10; do
  if ssh "$DEPLOY_HOST" "curl -fsS http://127.0.0.1:$PORT/api/v1/health >/dev/null"; then
    echo "OK: deploy selesai."
    exit 0
  fi
  sleep 2
done
echo "GAGAL: health check. Rollback: scripts/deploy.sh <tag-sebelumnya>; jika migrasi merusak, restore dari backup." >&2
exit 1
