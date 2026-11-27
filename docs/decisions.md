# Decisions — Juanda Art Stone (Fase 1)
Status: Draft 2026-11-27. Belum diputuskan = placeholder eksplisit.

| ID | Topik | Pilihan | Detail | Tanggal |
|----|-------|---------|--------|---------|
| O-10 | Provider VPS & spesifikasi | TODO — belum diputuskan | Spesifikasi awal target: 2 vCPU, 2 GB RAM, 40 GB disk, swap 2 GB (ASM-004). Fase 11–12 terblokir sampai ini diputuskan | — |
| O-11 | Provider storage backup eksternal | TODO — belum diputuskan | Wajib di luar VPS yang sama. Retensi 7 harian + 4 mingguan, RPO 24 jam (FR-I06) | — |
| — | Pola deploy | TODO — belum diputuskan | Pilihan: GitHub Actions atau `deploy.sh` manual. Fase 12: build di CI/lokal, rsync `dist/` | — |
| — | Domain | `juandaartstone.com` (dipilih D-23) | Belum didaftarkan saat perencanaan. Pendaftaran di Fase 1. `www` → redirect apex via Caddy | — |

> Fase 1 memblokir Fase 11 dan 12 karena pemeriksaan server dan pemasangan tidak bisa jalan tanpa alamat nyata.
