# Panduan Deploy & Rollback — Juanda Art Stone

Build dilakukan di CI/lokal, **bukan** di VPS (menghindari OOM pada VPS 2 GB RAM).

## 1. Prasyarat VPS

- User non-root `juanda`, direktori `/srv/juanda/app`
- File `/etc/juanda/juanda.env` (mode `600`, berisi `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `SITE_URL`, `INQUIRY_SALT`, Cloudinary, dll.)
- `infra/systemd/juanda-app.service` terpasang di `/etc/systemd/system/juanda-app.service`
- `infra/Caddyfile` terpasang di `/etc/caddy/Caddyfile`
- Skrip `scripts/backup.sh` terpasang di `/usr/local/bin/juanda-backup`

## 2. Langkah Deploy

Jalankan dari mesin lokal/CI:

```bash
BACKUP_REMOTE=b2:juanda-backup DEPLOY_HOST=juanda@<ip-vps> bash scripts/deploy.sh [git-tag]
```

Urutan yang dijalankan skrip:
1. `bun install --frozen-lockfile`, `bun run lint`, `bun run typecheck`, `bun test`, `bun run build`, `bash scripts/security-check.sh`
2. `rsync` `dist/`, `package.json`, `bun.lock`, `drizzle.config.ts`, `src/database/migrations/`, `src/server/load.ts` ke `/srv/juanda/app`
3. `bun install --frozen-lockfile --production` di VPS
4. Backup database sebelum migrasi
5. `bun run drizzle:migrate` (forward-only)
6. `sudo systemctl restart juanda-app`
7. Health check `http://127.0.0.1:4422/api/v1/health`

## 3. Rollback

Migrasi bersifat **forward-only**.
- Jika kode bermasalah tanpa perubahan skema yang merusak: deploy ulang tag sebelumnya (`scripts/deploy.sh <tag-sebelumnya>`). Downtime ~5–10 detik saat restart service.
- Jika migrasi database merusak: ikuti `docs/restore.md` untuk mengembalikan dump sebelum migrasi, lalu deploy tag sebelumnya.
