# Panduan Deploy & Rollback — Juanda Art Stone

Build dilakukan di CI/lokal, **bukan** di VPS.

## 1. Prasyarat VPS NAT

- User `drenzzz`, direktori `/home/drenzzz/juandaartstone`
- File `/home/drenzzz/juandaartstone/.env` (mode `600`, berisi `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `SITE_URL`, `INQUIRY_SALT`, Cloudinary, dll.)
- `infra/systemd/juanda-app.service` terpasang di `/etc/systemd/system/juanda-app.service`
- `infra/Caddyfile` terpasang di `/etc/caddy/Caddyfile` (HTTP `:80` di belakang NAT router)
- Panel **Domains** NAT: tambahkan `juandaartstone.com` dan `www.juandaartstone.com` → `VPS port: 80`, `Backend: HTTP` (A-record ke `103.155.224.225`, Cloudflare grey cloud)
- `rclone` terkonfigurasi remote `r2` untuk bucket Cloudflare R2 `juandaartstone` (`r2:juandaartstone/database`)
- Skrip `scripts/backup.sh` terpasang di `/usr/local/bin/juanda-backup`
- *(Opsional disarankan)* Swapfile 2 GB bila `Swap: Disabled`

## 2. Langkah Deploy

Jalankan dari mesin lokal/CI:

```bash
DEPLOY_HOST=drenzzz@103.155.224.225 DEPLOY_PORT=26989 BACKUP_REMOTE=r2:juandaartstone/database bash scripts/deploy.sh [git-tag]
```

Urutan yang dijalankan skrip:
1. `bun install --frozen-lockfile`, `bun run lint`, `bun run typecheck`, `bun run test`, `bun run build`, `bash scripts/security-check.sh`
2. `rsync` `dist/`, `package.json`, `bun.lock`, `drizzle.config.ts`, `src/database/migrations/`, `src/server/load.ts` ke `/home/drenzzz/juandaartstone` lewat SSH port `26989`
3. `bun install --frozen-lockfile --production` di VPS
4. Backup database sebelum migrasi ke `r2:juandaartstone/database`
5. `bun run drizzle:migrate` (forward-only)
6. `sudo systemctl restart juanda-app`
7. Health check `http://127.0.0.1:4422/api/v1/health`

## 3. Rollback

Migrasi bersifat **forward-only**.
- Jika kode bermasalah tanpa perubahan skema yang merusak: deploy ulang tag sebelumnya (`scripts/deploy.sh <tag-sebelumnya>`). Downtime ~5–10 detik saat restart service.
- Jika migrasi database merusak: ikuti `docs/restore.md` untuk mengembalikan dump sebelum migrasi, lalu deploy tag sebelumnya.
