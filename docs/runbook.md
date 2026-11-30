# Runbook Operasional — Juanda Art Stone

## 1. Informasi Layanan (VPS NAT)

- **Aplikasi:** Single-app Vike SSR + Hono + React 19
- **Port:** `4422` (bind `127.0.0.1`)
- **Service systemd:** `juanda-app.service` (user `drenzzz`, working dir `/home/drenzzz/juandaartstone`)
- **Environment file:** `/home/drenzzz/juandaartstone/.env` (mode `600`)
- **Reverse proxy:** NAT Router (`103.155.224.225:443` HTTPS) → Caddy (`:80` HTTP-only, `trusted_proxies 10.1.1.0/21`) → `127.0.0.1:4422`
- **Database:** PostgreSQL (`127.0.0.1:5432`, tidak dibuka ke internet)
- **Outbound catatan NAT:** Port `tcp/25` (SMTP) diblokir provider; email reset sandi memakai Resend HTTPS API (`443`) dan backup memakai `rclone` HTTPS (`443`).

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

## 4. Backup Harian (Cloudflare R2)

Dijalankan oleh cron/systemd timer harian menggunakan `scripts/backup.sh` dengan `BACKUP_REMOTE=r2:juandaartstone/database`:

- `pg_dump` dikompresi gzip, diverifikasi `gzip -t`, lalu dikirim via `rclone` ke `r2:juandaartstone/database`.
- Retensi: 7 harian + 4 mingguan (RPO 24 jam).
- File `/home/drenzzz/juandaartstone/.env` dienkripsi simetris GPG bila `BACKUP_GPG_PASSPHRASE_FILE` disetel.

## 5. Catatan Anggaran JS Publik

Target baseline adalah `<= 150 KB` gzip per halaman publik. Saat ini `scripts/security-check.sh` menggunakan `JS_BUDGET_KB=230` sebagai batas sementara agar regresi tertangkap sambil menunggu pemangkasan chunk React/GSAP/motion.
