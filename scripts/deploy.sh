#!/usr/bin/env bash
# Deploy: build di lokal/CI, VPS hanya menerima artifact (06 §7). Rollback = deploy tag lama.
# Usage: DEPLOY_HOST=drenzzz@103.155.224.225 DEPLOY_PORT=26989 BACKUP_REMOTE=r2:juandaartstone/database scripts/deploy.sh [git-tag]
# Env: DEPLOY_HOST (wajib), DEPLOY_PORT (default 22), DEPLOY_PATH (default /home/drenzzz/juandaartstone), PORT (default 4422)
set -euo pipefail

: "${DEPLOY_HOST:?DEPLOY_HOST wajib, mis. juanda atau drenzzz@103.155.224.225}"
DEPLOY_PORT="${DEPLOY_PORT:-}"
DEPLOY_PATH="${DEPLOY_PATH:-/home/drenzzz/juandaartstone}"
PORT="${PORT:-4422}"
TAG="${1:-}"
SSH_OPTS=()
RSYNC_RSH="ssh"
if [ -n "$DEPLOY_PORT" ]; then
  SSH_OPTS=(-p "$DEPLOY_PORT")
  RSYNC_RSH="ssh -p $DEPLOY_PORT"
fi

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
bun run test
bun run build
bash scripts/security-check.sh

echo "[2/7] Kirim artifact"
ssh "${SSH_OPTS[@]}" "$DEPLOY_HOST" "mkdir -p $DEPLOY_PATH/src/database/migrations $DEPLOY_PATH/src/server"
rsync -az -e "$RSYNC_RSH" --delete dist/ "$DEPLOY_HOST:$DEPLOY_PATH/dist/"
rsync -az -e "$RSYNC_RSH" package.json bun.lock drizzle.config.ts "$DEPLOY_HOST:$DEPLOY_PATH/"
rsync -az -e "$RSYNC_RSH" --delete src/database/migrations/ "$DEPLOY_HOST:$DEPLOY_PATH/src/database/migrations/"
rsync -az -e "$RSYNC_RSH" src/server/load.ts "$DEPLOY_HOST:$DEPLOY_PATH/src/server/load.ts"

echo "[3/7] Install dependency produksi di VPS (tanpa build)"
ssh "${SSH_OPTS[@]}" "$DEPLOY_HOST" "cd $DEPLOY_PATH && bun install --frozen-lockfile --production"

echo "[4/7] Backup database sebelum migrasi"
ssh "${SSH_OPTS[@]}" "$DEPLOY_HOST" "if rclone listremotes | grep -q '^r2:'; then BACKUP_REMOTE=\${BACKUP_REMOTE:-r2:juandaartstone/database} /usr/local/bin/juanda-backup; else echo 'PERINGATAN: remote rclone r2 belum dikonfigurasi, backup dilewati.'; fi"

echo "[5/7] Migrasi (forward-only)"
ssh "${SSH_OPTS[@]}" "$DEPLOY_HOST" "cd $DEPLOY_PATH && set -a && . $DEPLOY_PATH/.env && set +a && bun run drizzle:migrate"

echo "[6/7] Restart service"
ssh "${SSH_OPTS[@]}" "$DEPLOY_HOST" "sudo systemctl restart juanda-app"

echo "[7/7] Health check"
for i in 1 2 3 4 5 6 7 8 9 10; do
  if ssh "${SSH_OPTS[@]}" "$DEPLOY_HOST" "curl -fsS http://127.0.0.1:$PORT/api/v1/health >/dev/null"; then
    echo "OK: deploy selesai."
    exit 0
  fi
  sleep 2
done
echo "GAGAL: health check. Rollback: scripts/deploy.sh <tag-sebelumnya>; jika migrasi merusak, restore dari backup." >&2
exit 1
