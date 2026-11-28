// Seed sintesis batu alam (tanpa foto asli, tanpa harga). Idempotent & transaksional.
// Volume per 06 §8: 4 kategori produk, 3 artikel, 3 portofolio, 7 produk (6 published + 4 featured + 1 draft),
// 4 artikel published, 4 proyek published, media picsum.photos, business_settings, 4 inquiries. Tanpa admin.
import { and, eq } from "drizzle-orm";
import { dbPostgres } from "./drizzle/db";
import {
  articleCategories,
  articles,
  businessSettings,
  categories,
  inquiries,
  media,
  portfolioCategories,
  productImages,
  products,
  projectImages,
  projects,
} from "./drizzle/schema/products";

if (process.env.NODE_ENV === "production" && !process.argv.includes("--force")) {
  console.error("Seed diblokir di production. Jalankan dengan --force bila benar-benar diperlukan.");
  process.exit(1);
}

const db = dbPostgres();
const now = new Date();

async function ensureMedia(
  tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
  seedKey: string,
): Promise<string> {
  const publicId = `https://picsum.photos/seed/${seedKey}/1200/900`;
  const [existing] = await tx.select({ id: media.id }).from(media).where(eq(media.publicId, publicId)).limit(1);
  if (existing) return existing.id;
  const [inserted] = await tx
    .insert(media)
    .values({
      provider: "local",
      publicId,
      version: 1,
      format: "jpg",
      width: 1200,
      height: 900,
      bytes: 120000,
    })
    .returning({ id: media.id });
  return inserted.id;
}

async function ensureLocalMedia(
  tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
  publicPath: string,
): Promise<string> {
  const [existing] = await tx.select({ id: media.id }).from(media).where(eq(media.publicId, publicPath)).limit(1);
  if (existing) return existing.id;
  const [inserted] = await tx
    .insert(media)
    .values({
      provider: "local",
      publicId: publicPath,
      version: 1,
      format: "jpg",
      width: 1200,
      height: 900,
      bytes: 850000,
    })
    .returning({ id: media.id });
  return inserted.id;
}

async function seed() {
  await db.transaction(async (tx) => {
    const prodCats = [
      { name: "Andesit", slug: "andesit", sortOrder: 1 },
      { name: "Marmer", slug: "marmer", sortOrder: 2 },
      { name: "Granit", slug: "granit", sortOrder: 3 },
      { name: "Batu Alam Lainnya", slug: "batu-alam-lainnya", sortOrder: 4 },
    ];
    for (const c of prodCats) {
      await tx.insert(categories).values(c).onConflictDoNothing({ target: categories.slug });
    }
    const artCats = [
      { name: "Panduan Batu Alam", slug: "panduan-batu-alam", sortOrder: 1 },
      { name: "Perawatan & Pemasangan", slug: "perawatan-pemasangan", sortOrder: 2 },
      { name: "Inspirasi Desain", slug: "inspirasi-desain", sortOrder: 3 },
    ];
    for (const c of artCats) {
      await tx.insert(articleCategories).values(c).onConflictDoNothing({ target: articleCategories.slug });
    }
    const portCats = [
      { name: "Interior", slug: "interior", sortOrder: 1 },
      { name: "Eksterior", slug: "eksterior", sortOrder: 2 },
      { name: "Kolam & Taman", slug: "kolam-taman", sortOrder: 3 },
    ];
    for (const c of portCats) {
      await tx.insert(portfolioCategories).values(c).onConflictDoNothing({ target: portfolioCategories.slug });
    }

    const catMap = new Map((await tx.select().from(categories)).map((c) => [c.slug, c.id]));
    const artCatMap = new Map((await tx.select().from(articleCategories)).map((c) => [c.slug, c.id]));
    const portCatMap = new Map((await tx.select().from(portfolioCategories)).map((c) => [c.slug, c.id]));

    const seedProducts = [
      {
        name: "Andesit Abu Bakar",
        slug: "andesit-abu-bakar",
        catSlug: "andesit",
        short: "Batu andesit permukaan bakar anti-slip untuk fasad dan carport.",
        desc: "Batu andesit abu-abu dengan finishing bakar yang tahan cuaca ekstrem.",
        materialType: "Andesit",
        finish: "Bakar",
        status: "published" as const,
        isFeatured: true,
        publishedAt: now,
      },
      {
        name: "Andesit Poles",
        slug: "andesit-poles",
        catSlug: "andesit",
        short: "Andesit finishing poles halus untuk dinding interior modern.",
        desc: "Batu andesit bertekstur halus untuk tampilan arsitektural rapi.",
        materialType: "Andesit",
        finish: "Poles",
        status: "published" as const,
        isFeatured: true,
        publishedAt: now,
      },
      {
        name: "Marmer Putih",
        slug: "marmer-putih",
        catSlug: "marmer",
        short: "Marmer putih natural berurat lembut untuk lantai dan dinding interior.",
        desc: "Marmer pilihan dengan urat alami untuk ruang tamu dan lobi.",
        materialType: "Marmer",
        finish: "Poles",
        status: "published" as const,
        isFeatured: true,
        publishedAt: now,
      },
      {
        name: "Marmer Abu",
        slug: "marmer-abu",
        catSlug: "marmer",
        short: "Marmer nuansa abu-abu tenang untuk gaya minimalis kontemporer.",
        desc: "Marmer abu natural tahan lama untuk aplikasi interior.",
        materialType: "Marmer",
        finish: "Honed",
        status: "published" as const,
        isFeatured: false,
        publishedAt: now,
      },
      {
        name: "Granit Merah",
        slug: "granit-merah",
        catSlug: "granit",
        short: "Granit merah berkarakter kuat untuk area lalu lintas tinggi.",
        desc: "Granit alam padat dengan ketahanan gores tinggi untuk eksterior dan lantai.",
        materialType: "Granit",
        finish: "Poles",
        status: "published" as const,
        isFeatured: true,
        publishedAt: now,
      },
      {
        name: "Batu Palimanan",
        slug: "batu-palimanan",
        catSlug: "batu-alam-lainnya",
        short: "Batu palimanan krem hangat berurat alami untuk taman dan dinding.",
        desc: "Batu palimanan berwarna cerah yang menghadirkan kesan tropis alami.",
        materialType: "Palimanan",
        finish: "RTM",
        status: "published" as const,
        isFeatured: false,
        publishedAt: now,
      },
      {
        name: "Draft Contoh",
        slug: "draft-contoh",
        catSlug: "andesit",
        short: "Contoh produk draft internal yang tidak tampil di publik.",
        desc: "Produk draft untuk verifikasi filter status katalog.",
        materialType: "Andesit",
        finish: "RTM",
        status: "draft" as const,
        isFeatured: false,
        publishedAt: null,
      },
    ];

    const productIdBySlug = new Map<string, string>();
    for (const p of seedProducts) {
      const categoryId = catMap.get(p.catSlug)!;
      await tx
        .insert(products)
        .values({
          name: p.name,
          slug: p.slug,
          categoryId,
          shortDescriptionHtml: `<p>${p.short}</p>`,
          shortDescriptionPlain: p.short,
          descriptionHtml: `<p>${p.desc}</p>`,
          descriptionPlain: p.desc,
          materialType: p.materialType,
          finish: p.finish,
          status: p.status,
          isFeatured: p.isFeatured,
          publishedAt: p.publishedAt,
        })
        .onConflictDoNothing({ target: products.slug });
      const [row] = await tx.select({ id: products.id }).from(products).where(eq(products.slug, p.slug)).limit(1);
      if (row) {
        productIdBySlug.set(p.slug, row.id);
        const mediaId = await ensureMedia(tx, `jas-prod-${p.slug}`);
        await tx
          .insert(productImages)
          .values({
            productId: row.id,
            mediaId,
            altText: `Foto contoh ${p.name}`,
            sortOrder: 0,
            isPrimary: true,
          })
          .onConflictDoNothing();
      }
    }

    const seedArticles = [
      {
        title: "Panduan Memilih Andesit untuk Fasad & Lantai",
        slug: "panduan-memilih-andesit",
        catSlug: "panduan-batu-alam",
        coverPath: "/images/articles/andesit-fasad.jpg",
        excerpt: "Tips memilih jenis, finishing, dan ketebalan batu andesit sesuai kebutuhan fasad dan lantai.",
        bodyHtml:
          "<p>Batu andesit menjadi pilihan utama arsitek di iklim tropis karena kepadatan mineralnya yang tinggi dan warna abu-abu arsitektural yang tenang.</p><h2>Pilih Finishing Sesuai Area</h2><ul><li><strong>Andesit Bakar (Flamed):</strong> Ideal untuk fasad eksterior, carport, dan tangga luar karena berpori kesat dan anti-slip.</li><li><strong>Andesit Honed / Poles:</strong> Cocok untuk dinding interior, lobi, dan teras tertutup dengan tampilan lebih halus.</li></ul><p>Untuk dinding fasad, ketebalan 1,5–2 cm sudah memadai, sedangkan carport disarankan minimal 2–3 cm.</p>",
        readingMinutes: 5,
      },
      {
        title: "Cara Merawat & Coating Batu Alam Bebas Lumut",
        slug: "cara-merawat-batu-alam",
        catSlug: "perawatan-pemasangan",
        coverPath: "/images/articles/perawatan-coating.jpg",
        excerpt: "Langkah pembersihan rutin dan aplikasi coating berkala agar pori batu alam terlindungi.",
        bodyHtml:
          "<p>Batu alam yang terpasang di area terbuka menghadapi paparan hujan dan matahari langsung. Perawatan berkala menjaga warna alami batu tetap hidup tanpa menutup karakter teksturnya.</p><h2>Tahapan Coating yang Tepat</h2><ol><li>Pastikan permukaan batu kering sempurna dan bebas debu atau lumut.</li><li>Gunakan kuas halus atau spray untuk aplikasi coating matte / natural look secara merata.</li><li>Ulangi pelapisan setiap 18–24 bulan pada area eksterior yang lembap.</li></ol>",
        readingMinutes: 4,
      },
      {
        title: "Inspirasi Dinding Batu Alam Ruang Tamu",
        slug: "inspirasi-dinding-batu-alam",
        catSlug: "inspirasi-desain",
        coverPath: "/images/articles/dinding-interior.jpg",
        excerpt: "Ide memadukan palimanan dan travertine honed untuk dinding interior yang hangat.",
        bodyHtml:
          "<p>Dinding aksen dari batu palimanan atau travertine honed menghadirkan nuansa organik yang menyatu dengan furnitur kayu dan pencahayaan alami ruang tamu.</p><p>Pemasangan dengan nat tipis 2 mm memberi kesan bidang batu utuh tanpa terlihat ramai.</p>",
        readingMinutes: 3,
      },
      {
        title: "Tren Lantai Batu Alam Anti-Slip untuk Teras",
        slug: "tren-lantai-batu-alam",
        catSlug: "inspirasi-desain",
        coverPath: "/images/articles/lantai-carport.jpg",
        excerpt: "Pilihan batu alam bertekstur kesat untuk teras, jalur taman, dan area carport modern.",
        bodyHtml:
          "<p>Lantai eksterior membutuhkan material yang aman dipijak saat hujan namun tetap mudah dibersihkan. Potongan presisi 30×60 cm atau 40×60 cm dengan finishing bakar menciptakan garis arsitektural yang rapi.</p>",
        readingMinutes: 4,
      },
      {
        title: "Mengenal Batu Hijau Sukabumi untuk Kolam Renang",
        slug: "batu-hijau-sukabumi-kolam-renang",
        catSlug: "panduan-batu-alam",
        coverPath: "/images/articles/kolam-sukabumi.jpg",
        excerpt: "Keunggulan batu hijau Sukabumi yang menjaga air kolam tetap sejuk dan tampil alami.",
        bodyHtml:
          "<p>Batu hijau Sukabumi (Green Sukabumi Stone) populer untuk kolam renang vila dan resor karena kandungan mineral zeolit alaminya mampu membantu menjernihkan air serta menjaga suhu pijakan tetap sejuk di bawah terik matahari.</p><p>Kombinasikan dengan tepi kolam batu basalt gelap untuk kontras bingkai yang tegas.</p>",
        readingMinutes: 4,
      },
    ];
    for (const a of seedArticles) {
      const coverMediaId = await ensureLocalMedia(tx, a.coverPath);
      const plain = a.bodyHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      await tx
        .insert(articles)
        .values({
          title: a.title,
          slug: a.slug,
          categoryId: artCatMap.get(a.catSlug)!,
          coverMediaId,
          excerptPlain: a.excerpt,
          bodyHtml: a.bodyHtml,
          bodyPlain: plain,
          readingMinutes: a.readingMinutes,
          status: "published",
          publishedAt: now,
        })
        .onConflictDoUpdate({
          target: articles.slug,
          set: {
            title: a.title,
            categoryId: artCatMap.get(a.catSlug)!,
            coverMediaId,
            excerptPlain: a.excerpt,
            bodyHtml: a.bodyHtml,
            bodyPlain: plain,
            readingMinutes: a.readingMinutes,
            status: "published",
            deletedAt: null,
            updatedAt: now,
          },
        });
    }

    const seedProjects = [
      {
        title: "Fasad Kantor di Jakarta",
        slug: "fasad-kantor-jakarta",
        catSlug: "eksterior",
        location: "Jakarta Selatan",
        year: 2025,
        scope: "facade" as const,
      },
      {
        title: "Lantai Villa Bali",
        slug: "lantai-villa-bali",
        catSlug: "interior",
        location: "Badung, Bali",
        year: 2025,
        scope: "floor" as const,
      },
      {
        title: "Kolam Renang Pribadi",
        slug: "kolam-renang-pribadi",
        catSlug: "kolam-taman",
        location: "Bandung",
        year: 2026,
        scope: "pool" as const,
      },
      {
        title: "Taman Minimalis",
        slug: "taman-minimalis",
        catSlug: "kolam-taman",
        location: "Surabaya",
        year: 2026,
        scope: "other" as const,
      },
    ];
    for (const p of seedProjects) {
      const desc = `Proyek pemasangan batu alam untuk ${p.title.toLowerCase()} di ${p.location}.`;
      await tx
        .insert(projects)
        .values({
          title: p.title,
          slug: p.slug,
          categoryId: portCatMap.get(p.catSlug)!,
          descriptionHtml: `<p>${desc}</p>`,
          descriptionPlain: desc,
          location: p.location,
          year: p.year,
          scope: p.scope,
          status: "published",
          publishedAt: now,
        })
        .onConflictDoNothing({ target: projects.slug });
      const [row] = await tx.select({ id: projects.id }).from(projects).where(eq(projects.slug, p.slug)).limit(1);
      if (row) {
        const mediaId = await ensureMedia(tx, `jas-proj-${p.slug}`);
        await tx
          .insert(projectImages)
          .values({
            projectId: row.id,
            mediaId,
            altText: `Dokumentasi proyek ${p.title}`,
            sortOrder: 0,
            isPrimary: true,
          })
          .onConflictDoNothing();
      }
    }

    await tx
      .insert(businessSettings)
      .values({ id: 1, siteName: "Juanda Art Stone", businessName: "Juanda Art Stone" })
      .onConflictDoNothing({ target: businessSettings.id });

    const minsAgo = (m: number) => new Date(now.getTime() - m * 60_000);
    const hoursAgo = (h: number) => new Date(now.getTime() - h * 3_600_000);
    const daysAgo = (d: number) => new Date(now.getTime() - d * 86_400_000);

    const seedInquiries = [
      {
        name: "Budi Santoso",
        phone: "6281200000001",
        email: "budi.santoso@example.com",
        message: "Mohon info ketersediaan Andesit Abu Bakar untuk area 40 m2 di proyek Kemang.",
        productId: productIdBySlug.get("andesit-abu-bakar") ?? null,
        sourcePath: "/catalog/andesit-abu-bakar",
        status: "new" as const,
        createdAt: minsAgo(14),
      },
      {
        name: "Rina Kusuma",
        phone: "6281200000005",
        email: "rina.kusuma@arsitek.id",
        message: "Halo admin, kami butuh 120 m2 batu andesit bakar ukuran 30x60 untuk carport rumah klien di BSD. Apakah stok ready minggu ini?",
        productId: productIdBySlug.get("andesit-abu-bakar") ?? null,
        sourcePath: "/catalog/andesit-abu-bakar",
        status: "new" as const,
        createdAt: minsAgo(48),
      },
      {
        name: "Agus Pratama",
        phone: "6281300000006",
        email: null,
        message: "Bisa kirim sampel fisik batu paras jogja dan palimanan ke studio kami di Pondok Indah?",
        productId: null,
        sourcePath: "/contact",
        status: "new" as const,
        createdAt: hoursAgo(2),
      },
      {
        name: "Nadia Permata",
        phone: "6281500000007",
        email: "nadia@permata-interior.co.id",
        message: "Mau tanya estimasi pengiriman marmer putih ke Surabaya untuk kebutuhan lobby kantor 85 m2.",
        productId: productIdBySlug.get("marmer-putih") ?? null,
        sourcePath: "/catalog/marmer-putih",
        status: "new" as const,
        createdAt: hoursAgo(5),
      },
      {
        name: "Fajar Nugroho",
        phone: "6281700000008",
        email: null,
        message: "Apakah menerima jasa pemasangan sekaligus untuk dinding fasad lantai 2 ukuran 35 m2 di Bekasi?",
        productId: null,
        sourcePath: "/portfolio",
        status: "new" as const,
        createdAt: hoursAgo(9),
      },
      {
        name: "Tania Wibowo",
        phone: "6281800000009",
        email: "tania.wibowo@gmail.com",
        message: "Saya lihat proyek kolam renang pribadi di portofolio. Untuk bibir kolam pakai batu jenis apa ya yang tidak licin?",
        productId: null,
        sourcePath: "/portfolio/kolam-renang-pribadi",
        status: "new" as const,
        createdAt: daysAgo(1),
      },
      {
        name: "Dimas Saputra",
        phone: "6281900000010",
        email: "dimas.s@kontraktor.id",
        message: "Butuh penawaran resmi batu candi dan palimanan untuk proyek masjid di Bogor, total sekitar 210 m2.",
        productId: productIdBySlug.get("batu-palimanan") ?? null,
        sourcePath: "/catalog/batu-palimanan",
        status: "new" as const,
        createdAt: daysAgo(1),
      },
      {
        name: "Siti Rahma",
        phone: "6281200000002",
        email: "siti.rahma@example.com",
        message: "Apakah Marmer Putih tersedia dalam ukuran 60x60?",
        productId: productIdBySlug.get("marmer-putih") ?? null,
        sourcePath: "/catalog/marmer-putih",
        status: "read" as const,
        createdAt: daysAgo(2),
      },
      {
        name: "Eko Prasetyo",
        phone: "6282100000011",
        email: null,
        message: "Batu palimanan rata alam ada ketebalan 2 cm? Kami perlu untuk pilar teras.",
        productId: productIdBySlug.get("batu-palimanan") ?? null,
        sourcePath: "/catalog/batu-palimanan",
        status: "read" as const,
        createdAt: daysAgo(3),
      },
      {
        name: "Maya Anggraini",
        phone: "6282200000012",
        email: "maya@studioanggraini.com",
        message: "Tolong info jam operasional showroom di akhir pekan, kami berencana survey material hari Sabtu.",
        productId: null,
        sourcePath: "/contact",
        status: "read" as const,
        createdAt: daysAgo(4),
      },
      {
        name: "Rizky Ramadhan",
        phone: "6285200000013",
        email: null,
        message: "Mau konsultasi finishing coating doff vs glossy untuk andesit di area outdoor yang kena hujan langsung.",
        productId: productIdBySlug.get("andesit-abu-bakar") ?? null,
        sourcePath: "/articles/cara-merawat-batu-alam",
        status: "read" as const,
        createdAt: daysAgo(5),
      },
      {
        name: "Lina Marlina",
        phone: "6285600000014",
        email: "lina.marlina@yahoo.com",
        message: "Apakah ada minimal order untuk pengiriman ke area Tangerang Selatan?",
        productId: null,
        sourcePath: "/catalog",
        status: "read" as const,
        createdAt: daysAgo(6),
      },
      {
        name: "Hendri Wijaya",
        phone: "6281200000003",
        email: "hendri.w@villa.id",
        message: "Ingin konsultasi rekomendasi batu alam untuk area kolam renang.",
        productId: null,
        sourcePath: "/contact",
        status: "replied" as const,
        createdAt: daysAgo(7),
      },
      {
        name: "Bagus Setiawan",
        phone: "6285700000015",
        email: "bagus@setiawanbuild.com",
        message: "Sudah terima katalog PDF-nya, lanjut diskusi qty 90 m2 andesit polos bakar untuk fasad ruko.",
        productId: productIdBySlug.get("andesit-abu-bakar") ?? null,
        sourcePath: "/catalog/andesit-abu-bakar",
        status: "replied" as const,
        createdAt: daysAgo(9),
      },
      {
        name: "Putri Maharani",
        phone: "6285800000016",
        email: "putri.m@gmail.com",
        message: "Terima kasih penawarannya, jadwal survey lokasi kami konfirmasi hari Kamis jam 10 pagi.",
        productId: null,
        sourcePath: "/contact",
        status: "replied" as const,
        createdAt: daysAgo(11),
      },
      {
        name: "Yoga Mahendra",
        phone: "6287700000017",
        email: null,
        message: "Bisa sekalian pesan lem batu alam dan coating anti lumutnya?",
        productId: productIdBySlug.get("batu-palimanan") ?? null,
        sourcePath: "/catalog/batu-palimanan",
        status: "replied" as const,
        createdAt: daysAgo(13),
      },
      {
        name: "Kartika Sari",
        phone: "6287800000018",
        email: "kartika@sarihome.id",
        message: "Apakah marmer putih bisa dipotong custom ukuran 40x80 untuk anak tangga?",
        productId: productIdBySlug.get("marmer-putih") ?? null,
        sourcePath: "/catalog/marmer-putih",
        status: "replied" as const,
        createdAt: daysAgo(15),
      },
      {
        name: "Dewi Lestari",
        phone: "6281200000004",
        email: null,
        message: "Tanya pilihan batu palimanan untuk dinding taman belakang.",
        productId: productIdBySlug.get("batu-palimanan") ?? null,
        sourcePath: "/catalog/batu-palimanan",
        status: "archived" as const,
        createdAt: daysAgo(18),
      },
      {
        name: "Andi Kurniawan",
        phone: "6289500000019",
        email: "andi.k@example.com",
        message: "Mohon info estimasi waktu kirim ke Bandung untuk 50 dus batu alam.",
        productId: null,
        sourcePath: "/contact",
        status: "archived" as const,
        createdAt: daysAgo(21),
      },
      {
        name: "Ratna Dewi",
        phone: "6289600000020",
        email: null,
        message: "Apakah ada promo atau paket untuk renovasi teras rumah ukuran 25 m2?",
        productId: productIdBySlug.get("andesit-abu-bakar") ?? null,
        sourcePath: "/catalog/andesit-abu-bakar",
        status: "archived" as const,
        createdAt: daysAgo(25),
      },
    ];
    for (const inq of seedInquiries) {
      const [exists] = await tx
        .select({ id: inquiries.id })
        .from(inquiries)
        .where(and(eq(inquiries.phone, inq.phone), eq(inquiries.sourcePath, inq.sourcePath)))
        .limit(1);
      if (!exists) {
        await tx.insert(inquiries).values({ ...inq, ipHash: "seed-local" });
      }
    }
  });

  console.log("Seed selesai (idempotent, transaksional).");
}

await seed();
process.exit(0);
