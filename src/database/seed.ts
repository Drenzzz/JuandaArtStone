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
        title: "Panduan Memilih Andesit",
        slug: "panduan-memilih-andesit",
        catSlug: "panduan-batu-alam",
        excerpt: "Tips memilih jenis dan ketebalan batu andesit sesuai kebutuhan fasad dan lantai.",
        readingMinutes: 5,
      },
      {
        title: "Cara Merawat Batu Alam",
        slug: "cara-merawat-batu-alam",
        catSlug: "perawatan-pemasangan",
        excerpt: "Langkah pembersihan dan coating berkala agar batu alam bebas lumut.",
        readingMinutes: 4,
      },
      {
        title: "Inspirasi Dinding Batu Alam",
        slug: "inspirasi-dinding-batu-alam",
        catSlug: "inspirasi-desain",
        excerpt: "Ide kombinasi tekstur batu alam untuk dinding ruang tamu dan fasad.",
        readingMinutes: 3,
      },
      {
        title: "Tren Lantai Batu Alam",
        slug: "tren-lantai-batu-alam",
        catSlug: "inspirasi-desain",
        excerpt: "Pilihan batu alam anti-slip untuk teras, carport, dan area kolam renang.",
        readingMinutes: 4,
      },
    ];
    for (const a of seedArticles) {
      const coverMediaId = await ensureMedia(tx, `jas-art-${a.slug}`);
      await tx
        .insert(articles)
        .values({
          title: a.title,
          slug: a.slug,
          categoryId: artCatMap.get(a.catSlug)!,
          coverMediaId,
          excerptPlain: a.excerpt,
          bodyHtml: `<p>${a.excerpt}</p>`,
          bodyPlain: a.excerpt,
          readingMinutes: a.readingMinutes,
          status: "published",
          publishedAt: now,
        })
        .onConflictDoNothing({ target: articles.slug });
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

    const seedInquiries = [
      {
        name: "Budi Santoso",
        phone: "6281200000001",
        message: "Mohon info ketersediaan Andesit Abu Bakar untuk area 40 m2.",
        productId: productIdBySlug.get("andesit-abu-bakar") ?? null,
        sourcePath: "/catalog/andesit-abu-bakar",
        status: "new" as const,
      },
      {
        name: "Siti Rahma",
        phone: "6281200000002",
        message: "Apakah Marmer Putih tersedia dalam ukuran 60x60?",
        productId: productIdBySlug.get("marmer-putih") ?? null,
        sourcePath: "/catalog/marmer-putih",
        status: "read" as const,
      },
      {
        name: "Hendri Wijaya",
        phone: "6281200000003",
        message: "Ingin konsultasi rekomendasi batu alam untuk area kolam renang.",
        productId: null,
        sourcePath: "/contact",
        status: "replied" as const,
      },
      {
        name: "Dewi Lestari",
        phone: "6281200000004",
        message: "Tanya pilihan batu palimanan untuk dinding taman belakang.",
        productId: productIdBySlug.get("batu-palimanan") ?? null,
        sourcePath: "/catalog/batu-palimanan",
        status: "archived" as const,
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
