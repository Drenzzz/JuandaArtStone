# Design Signoff — Juanda Art Stone (Fase 2)
Tanggal: 2026-11-27. Status: ditandatangani arsitektur; visual detail menunggu pemilik (O-04).

## Sitemap (per 04 §2-3)
Publik: `/`, `/catalog`, `/catalog/@slug`, `/articles`, `/articles/@slug`, `/portfolio`, `/portfolio/@slug`, `/about`, `/contact`, `/privacy`, `/robots.txt`, `/sitemap.xml`
Admin: `/admin/login`, `/admin/forgot-password`, `/admin/reset-password`, `/admin`, `/admin/products`, `/admin/articles`, `/admin/portfolio`, `/admin/inquiries`, `/admin/settings`, `/admin/account`, `/admin/users`
API: `/api/auth/*`, `/api/v1/*` (semua di `127.0.0.1:4422`)

## Wireframe homepage (per 00-vision)
1. Hero full-bleed (foto batu + headline serif Fraunces + CTA WhatsApp + Lihat Katalog)
2. CollectionAccordion kategori (desktop hover flex-expanding; mobile stacked ImageCard)
3. Featured products (3-6)
4. Standar layanan 01-04 (numbered, outline serif)
5. Portofolio terbaru (timeline bernomor)
6. Artikel terbaru (2 kolom)
7. CTA WhatsApp + polanya
8. FloatingWhatsApp `fixed bottom-6 right-6`, 56x56, tanpa teks, `aria-label="Chat WhatsApp"`
9. Footer invers `bg-foreground text-background`: brand, nav, kontak, sosial, copyright

## Token (per 08 §2)
- Publik (`:root`): Warm Terracotta `hsl(28 35% 32%)` utama, Stone Moss `hsl(95 25% 32%)` sekunder, paper `hsl(38 28% 96%)`
- Font publik: Onest Variable (sans) + Fraunces Variable (serif); Admin: Manrope Variable + preset `bcwU` (nova/neutral/tabler, radius medium, menuAccent subtle, menuColor default-translucent) via `[data-surface="admin"]`
- Tanpa Geist. `radius: 0.6rem`. Toast Base UI `toast.tsx` (bukan sonner). Tanpa Radix/Lucide/dnd-kit.

## Dashboard (per 08 §3)
Admin shell sticky `h-14`, konten full-width tanpa sidebar; active pill `motion.span layoutId="admin-nav-active"`; Master-Detail inquiry `lg:grid-cols-[380px_1fr]`; Full Card Modal `sm:max-w-[calc(100%-4rem)] max-h-[90vh]`; toggle Table/Grid + Quick Detail.

## Catatan signoff
Arah di atas merujuk ke baseline vike (bukan PRD Astro). Perubahan visual butuh pemilik (O-04 logo) sebelum Fase 5.
