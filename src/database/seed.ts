// Seed sintesis batu alam (tanpa foto asli, tanpa harga). Idempotent.
// Volume per 06 §8: 4 kategori produk, 3 artikel, 3 portofolio, 7 produk (6 published + 4 featured + 1 draft),
// 4 artikel published, 4 proyek published, business_settings placeholder. Tanpa admin.
import { dbPostgres } from "./drizzle/db";
import {
  articleCategories,
  articles,
  businessSettings,
  categories,
  portfolioCategories,
  products,
  projects,
} from "./drizzle/schema/products";

const db = dbPostgres();
const now = new Date();

async function seed() {
  const prodCats = [
    { name: "Andesit", slug: "andesit", sortOrder: 1 },
    { name: "Marmer", slug: "marmer", sortOrder: 2 },
    { name: "Granit", slug: "granit", sortOrder: 3 },
    { name: "Batu Alam Lainnya", slug: "batu-alam-lainnya", sortOrder: 4 },
  ];
  for (const c of prodCats) {
    await db.insert(categories).values(c).onConflictDoNothing({ target: categories.slug });
  }
  const artCats = [
    { name: "Panduan Batu Alam", slug: "panduan-batu-alam", sortOrder: 1 },
    { name: "Perawatan & Pemasangan", slug: "perawatan-pemasangan", sortOrder: 2 },
    { name: "Inspirasi Desain", slug: "inspirasi-desain", sortOrder: 3 },
  ];
  for (const c of artCats) {
    await db.insert(articleCategories).values(c).onConflictDoNothing({ target: articleCategories.slug });
  }
  const portCats = [
    { name: "Interior", slug: "interior", sortOrder: 1 },
    { name: "Eksterior", slug: "eksterior", sortOrder: 2 },
    { name: "Kolam & Taman", slug: "kolam-taman", sortOrder: 3 },
  ];
  for (const c of portCats) {
    await db.insert(portfolioCategories).values(c).onConflictDoNothing({ target: portfolioCategories.slug });
  }

  const [andesit] = await db.select().from(categories).limit(1);
  const catId = andesit!.id;

  const seedProducts = [
    { name: "Andesit Abu Bakar", slug: "andesit-abu-bakar", categoryId: catId, status: "published" as const, isFeatured: true, publishedAt: now },
    { name: "Andesit Poles", slug: "andesit-poles", categoryId: catId, status: "published" as const, isFeatured: true, publishedAt: now },
    { name: "Marmer Putih", slug: "marmer-putih", categoryId: catId, status: "published" as const, isFeatured: true, publishedAt: now },
    { name: "Marmer Abu", slug: "marmer-abu", categoryId: catId, status: "published" as const, isFeatured: false, publishedAt: now },
    { name: "Granit Merah", slug: "granit-merah", categoryId: catId, status: "published" as const, isFeatured: true, publishedAt: now },
    { name: "Batu Palimanan", slug: "batu-palimanan", categoryId: catId, status: "published" as const, isFeatured: false, publishedAt: now },
    { name: "Draft Contoh", slug: "draft-contoh", categoryId: catId, status: "draft" as const, isFeatured: false },
  ];
  for (const p of seedProducts) {
    await db.insert(products).values({ ...p, publishedAt: p.publishedAt ?? null }).onConflictDoNothing({ target: products.slug });
  }

  const [artCat] = await db.select().from(articleCategories).limit(1);
  if (artCat) {
    const seedArticles = [
      { title: "Panduan Memilih Andesit", slug: "panduan-memilih-andesit", categoryId: artCat.id, status: "published" as const, readingMinutes: 5, publishedAt: now },
      { title: "Cara Merawat Batu Alam", slug: "cara-merawat-batu-alam", categoryId: artCat.id, status: "published" as const, readingMinutes: 4, publishedAt: now },
      { title: "Inspirasi Dinding Batu Alam", slug: "inspirasi-dinding-batu-alam", categoryId: artCat.id, status: "published" as const, readingMinutes: 3, publishedAt: now },
      { title: "Tren Lantai Batu Alam", slug: "tren-lantai-batu-alam", categoryId: artCat.id, status: "published" as const, readingMinutes: 4, publishedAt: now },
    ];
    for (const a of seedArticles) {
      await db.insert(articles).values({ ...a, publishedAt: a.publishedAt ?? null }).onConflictDoNothing({ target: articles.slug });
    }
  }

  const [portCat] = await db.select().from(portfolioCategories).limit(1);
  if (portCat) {
    const seedProjects = [
      { title: "Fasad Kantor di Jakarta", slug: "fasad-kantor-jakarta", categoryId: portCat.id, status: "published" as const, scope: "facade" as const, publishedAt: now },
      { title: "Lantai Villa Bali", slug: "lantai-villa-bali", categoryId: portCat.id, status: "published" as const, scope: "floor" as const, publishedAt: now },
      { title: "Kolam Renang Pribadi", slug: "kolam-renang-pribadi", categoryId: portCat.id, status: "published" as const, scope: "pool" as const, publishedAt: now },
      { title: "Taman Minimalis", slug: "taman-minimalis", categoryId: portCat.id, status: "published" as const, scope: "other" as const, publishedAt: now },
    ];
    for (const p of seedProjects) {
      await db.insert(projects).values({ ...p, publishedAt: p.publishedAt ?? null }).onConflictDoNothing({ target: projects.slug });
    }
  }

  await db
    .insert(businessSettings)
    .values({ id: 1, siteName: "Juanda Art Stone", businessName: "Juanda Art Stone" })
    .onConflictDoNothing({ target: businessSettings.id });

  console.log("Seed selesai (idempotent).");
}

await seed();
process.exit(0);
