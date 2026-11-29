# Runbook Operasional — Juanda Art Stone

## 1. Informasi Layanan

- **Aplikasi:** Single-app Vike SSR + Hono + React 19
- **Port:** `4422` (bind `127.0.0.1`)
- **Service systemd:** `juanda-app.service` (user non-root `juanda`, working dir `/srv/juanda/app`)
- **Environment file:** `/etc/juanda/juanda.env` (mode `600`)
- **Reverse proxy:** Caddy (`80`/`443` → `127.0.0.1:4422`, meneruskan `X-Forwarded-For` dan `X-Real-IP`, redirect `www` ke apex)
- **Database:** PostgreSQL (`127.0.0.1:5432`, tidak dibuka ke internet)

## 2. Perintah Harian & Monitoring

```bash
# Status & log aplikasi
sudo systemctl status juanda-app
sudo journalctl -u juanda-app -n 100 --no-pager
sudo journalctl -u juanda-app -f

# Health check (harus 200 saat DB hidup, 500 saat DB mati)
curl -i http://127.0.0.1:4422/api/v1/health

# Status Caddy & PostgreSQL
sudo systemctl status caddy postgresql
```

## 3. Verifikasi Trust Proxy & Rate Limit

Setelah deploy atau perubahan `infra/Caddyfile`:

```bash
# Pastikan IP asli klien terbaca dan rate limit inquiry (3 / 10 menit) aktif pada request ke-4 (429)
curl -i https://juandaartstone.com/api/v1/health
```

## 4. Backup Harian

Dijalankan oleh cron/systemd timer harian menggunakan `scripts/backup.sh`:

- `pg_dump` dikompresi gzip, diverifikasi `gzip -t`, lalu dikirim via `rclone` ke storage eksternal (`BACKUP_REMOTE`).
- Retensi: 7 harian + 4 mingguan (RPO 24 jam).
- File `/etc/juanda/juanda.env` dienkripsi simetris GPG bila `BACKUP_GPG_PASSPHRASE_FILE` disetel.

## 5. Catatan Anggaran JS Publik

Target baseline adalah `<= 150 KB` gzip per halaman publik. Saat ini `scripts/security-check.sh` menggunakan `JS_BUDGET_KB=230` sebagai batas sementara agar regresi tertangkap sambil menunggu pemangkasan chunk React/GSAP/motion.
