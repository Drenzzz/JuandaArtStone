# Decisions — Juanda Art Stone (Fase 1)
Status: Baseline 2026-11-30 (VPS NAT & R2 ditetapkan; pendaftaran domain menyusul).

| ID | Topik | Pilihan | Detail | Tanggal |
|----|-------|---------|--------|---------|
| O-10 | Provider VPS & spesifikasi | VPS NAT (`juandaartstone`) | Ubuntu 26.04.1 LTS, 2 vCPU Xeon Gold 6252 @ 2.10 GHz, 3.82 GiB RAM, 37.65 GiB disk, IP publik `103.155.224.225`, SSH `:26989`, LAN `10.1.1.151/21`. User `drenzzz` di `/home/drenzzz/juandaartstone` | 2026-11-30 |
| O-11 | Provider storage backup eksternal | Cloudflare R2 | Bucket `juandaartstone`, prefix `database/` (`r2:juandaartstone/database`) via `rclone`. Retensi 7 harian + 4 mingguan, RPO 24 jam (FR-I06) | 2026-11-30 |
| — | Pola deploy | `scripts/deploy.sh` manual | Build di lokal/CI, `rsync` artifact ke `/home/drenzzz/juandaartstone` via SSH port `26989` | 2026-11-30 |
| — | Reverse proxy | NAT Router + Caddy HTTP `:80` | NAT router terminasi HTTPS; Caddy `:80` (`trusted_proxies 10.1.1.0/21`) meneruskan `X-Forwarded-For` ke `127.0.0.1:4422` & redirect `www` → apex | 2026-11-30 |
| — | Domain | `juandaartstone.com` (D-23) | Belum dibeli. A-record ke `103.155.224.225` (Cloudflare DNS-only / grey cloud) | 2026-11-30 |
