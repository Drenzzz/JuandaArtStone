# API Contract — Juanda Art Stone (Fase 2)
Status: Baseline 2026-11-27. Turunan dari 04-interface-contracts.md + 05-access-control-and-security.md.

## Format
- Sukses: `{ "data": {...} }`; List: `{ "data": [...], "meta": { "page", "limit", "total", "hasNext" } }`
- Error: `{ "error": { "code", "message", "details" } }` — kode: `VALIDATION_ERROR` 422, `UNAUTHORIZED` 401, `CSRF_FAILED` 403, `NOT_FOUND` 404, `CONFLICT`/`DUPLICATE_SLUG` 409, `RATE_LIMITED` 429, `INTERNAL_ERROR` 500.
- Tidak membocorkan stack/SQL/token/hash. Body max 2 MB. Validasi Zod (`src/lib/validations/*.schema.ts`).

## Keputusan CF-003 (kind)
- Router konten: `kind = products | articles | projects` (`/api/v1/admin/:kind`, 04 §4)
- Kategori: `kind = products | articles | portfolio` (`/api/v1/admin/categories/:kind`, 04 §5)
- Mendukung kedua router dengan allowlist masing-masing; `portfolio` tidak dikirim ke router konten.

## Endpoint
Lihat 04 §4-§6. Urutan handler: `PATCH /:id/images/reorder` SEBELUM `PATCH /:id/images/:imageId`. `:imageId` = `product_images.id` / `project_images.id`.
CSRF: mutasi non-auth wajib `X-CSRF-Token` = cookie `csrf_token`; `GET /api/v1/csrf` untuk mint publik; `/api/auth/*` dikecualikan. Rate-limit inquiry 3/kirim per 10 mnt per `ip_hash`. Health: `GET /api/v1/health`.

## Cloudinary policy (tanpa endpoint mentah)
`POST /api/v1/admin/uploads/sign` (signed, 10 mnt, `node:crypto`, allowed jpg/png/webp, max 8 MB, folder `juanda`); browser→Cloudinary langsung; `POST /api/v1/admin/media` validasi ulang metadata; hapus cek referensi 409.
