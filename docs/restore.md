# Panduan Restore Database — Juanda Art Stone

Target RTO: **< 2 jam**.

## 1. Ambil Backup dari Cloudflare R2

Set `BACKUP_REMOTE=r2:juandaartstone/database` terlebih dahulu:

```bash
export BACKUP_REMOTE=r2:juandaartstone/database
rclone ls "$BACKUP_REMOTE/daily"
rclone copyto "$BACKUP_REMOTE/daily/juanda-<STAMP>.sql.gz" /tmp/juanda-restore.sql.gz
```

Jika file `.env` juga perlu dipulihkan:

```bash
rclone copyto "$BACKUP_REMOTE/env/juanda-env-<STAMP>.gpg" /tmp/juanda-env.gpg
gpg --batch --yes --pinentry-mode loopback --passphrase-file "$BACKUP_GPG_PASSPHRASE_FILE" \
  --decrypt --output /home/drenzzz/juandaartstone/.env /tmp/juanda-env.gpg
chmod 600 /home/drenzzz/juandaartstone/.env
rm -f /tmp/juanda-env.gpg
```

## 2. Hentikan Aplikasi & Jalankan Restore

```bash
sudo systemctl stop juanda-app
set -a && . /home/drenzzz/juandaartstone/.env && set +a
bash scripts/restore.sh /tmp/juanda-restore.sql.gz "$DATABASE_URL" --yes
rm -f /tmp/juanda-restore.sql.gz
```

## 3. Nyalakan Aplikasi & Verifikasi

```bash
sudo systemctl start juanda-app
curl -fsS http://127.0.0.1:4422/api/v1/health
```

Verifikasi minimal:
- Halaman `/`, `/catalog`, dan `/admin/login` terbuka normal.
- Jumlah baris `products`, `articles`, `projects`, dan `inquiries` yang dicetak `restore.sh` sesuai ekspektasi.
