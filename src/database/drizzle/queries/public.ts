import { and, asc, desc, eq, inArray, isNull, ne, or, sql } from "drizzle-orm";
import { mediaUrl, type MediaAsset } from "../../../lib/cdn";
import { sanitizeHtml } from "../../../lib/html";
import { dbPostgres } from "../db";

function serverCloudName(): string | null {
  const name = (process.env.CLOUDINARY_CLOUD_NAME ?? "").trim();
  return name && name !== "your-cloud-name" ? name : null;
}

function toMediaAsset(row: {
  provider: "cloudinary" | "local";
  publicId: string;
  version: number | null;
  format: string | null;
  width: number | null;
  height: number | null;
}): MediaAsset {
  return {
    provider: row.provider,
    publicId: row.publicId,
    cloudName: serverCloudName(),
    version: row.version,
    format: row.format,
    width: row.width,
    height: row.height,
  };
}
import {
  articleCategories,
  articles,
  businessSettings,
  categories,
  media,
  portfolioCategories,
  productImages,
  products,
  projectImages,
  projects,
} from "../schema/products";

export interface PublicBusinessSettings {
  siteName: string;
  businessName: string;
  whatsappNumber: string | null;
  whatsappMessage: string | null;
  address: string | null;
  mapsUrl: string | null;
  openingHours: string | null;
  description: string | null;
  logoUrl: string | null;
  faviconUrl: string | null;
  socialLinks: Record<string, string>;
}

export interface PublicMediaImage extends MediaAsset {
  id: string;
  altText: string;
  isPrimary: boolean;
}

export interface PublicCategoryItem {
  id: string;
  name: string;
  slug: string;
  descriptionHtml: string | null;
  descriptionPlain: string | null;
  image: MediaAsset | null;
}

export interface PublicProductCard {
  id: string;
  name: string;
  slug: string;
  shortDescriptionPlain: string | null;
  categoryName: string;
  categorySlug: string;
  primaryImage: PublicMediaImage | null;
  finish?: string | null;
  size?: string | null;
}

export interface PublicArticleCard {
  id: string;
  title: string;
  slug: string;
  excerptPlain: string | null;
  readingMinutes: number;
  publishedAt: Date | null;
  categoryName: string;
  cover: MediaAsset | null;
}

export interface PublicProjectCard {
  id: string;
  title: string;
  slug: string;
  location: string | null;
  year: number | null;
  scope: "facade" | "floor" | "pool" | "other";
  categoryName: string;
  primaryImage: PublicMediaImage | null;
}

const DEFAULT_SETTINGS: PublicBusinessSettings = {
  siteName: "Juanda Art Stone",
  businessName: "Juanda Art Stone",
  whatsappNumber: null,
  whatsappMessage: null,
  address: null,
  mapsUrl: null,
  openingHours: null,
  description: null,
  logoUrl: null,
  faviconUrl: null,
  socialLinks: {},
};

export async function getPublicBusinessSettings(): Promise<PublicBusinessSettings> {
  try {
    const db = dbPostgres();
    const [row] = await db.select().from(businessSettings).where(eq(businessSettings.id, 1)).limit(1);
    if (!row) return DEFAULT_SETTINGS;

    const assetIds = [row.logoMediaId, row.faviconMediaId].filter((id): id is string => Boolean(id));
    const assetMap = new Map<string, string>();
    if (assetIds.length > 0) {
      const mediaRows = await db
        .select({
          id: media.id,
          provider: media.provider,
          publicId: media.publicId,
          version: media.version,
          format: media.format,
          width: media.width,
          height: media.height,
        })
        .from(media)
        .where(inArray(media.id, assetIds));
      for (const m of mediaRows) {
        assetMap.set(m.id, mediaUrl(toMediaAsset(m), 400));
      }
    }

    const rawSocial =
      row.socialLinks && typeof row.socialLinks === "object"
        ? (row.socialLinks as Record<string, unknown>)
        : {};
    const socialLinks: Record<string, string> = {};
    for (const [k, v] of Object.entries(rawSocial)) {
      if (typeof v === "string" && v.trim()) socialLinks[k] = v.trim();
    }
    return {
      siteName: row.siteName?.trim() || DEFAULT_SETTINGS.siteName,
      businessName: row.businessName?.trim() || DEFAULT_SETTINGS.businessName,
      whatsappNumber: row.whatsappNumber?.trim() || null,
      whatsappMessage: row.whatsappMessage?.trim() || null,
      address: row.address?.trim() || null,
      mapsUrl: row.mapsUrl?.trim() || null,
      openingHours: row.openingHours?.trim() || null,
      description: row.description?.trim() || null,
      logoUrl: row.logoMediaId ? (assetMap.get(row.logoMediaId) ?? null) : null,
      faviconUrl: row.faviconMediaId ? (assetMap.get(row.faviconMediaId) ?? null) : null,
      socialLinks,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

async function loadPrimaryProductImages(productIds: string[]): Promise<Map<string, PublicMediaImage>> {
  const map = new Map<string, PublicMediaImage>();
  if (productIds.length === 0) return map;
  const db = dbPostgres();
  const rows = await db
    .select({
      id: productImages.id,
      productId: productImages.productId,
      altText: productImages.altText,
      isPrimary: productImages.isPrimary,
      sortOrder: productImages.sortOrder,
      provider: media.provider,
      publicId: media.publicId,
      version: media.version,
      format: media.format,
      width: media.width,
      height: media.height,
    })
    .from(productImages)
    .innerJoin(media, eq(productImages.mediaId, media.id))
    .where(inArray(productImages.productId, productIds))
    .orderBy(desc(productImages.isPrimary), asc(productImages.sortOrder));

  for (const r of rows) {
    if (!map.has(r.productId)) {
      map.set(r.productId, {
        id: r.id,
        ...toMediaAsset(r),
        altText: r.altText || "",
        isPrimary: r.isPrimary,
      });
    }
  }
  return map;
}

export async function getHomepageData() {
  const settings = await getPublicBusinessSettings();
  try {
    const db = dbPostgres();

    const catRows = await db
      .select({
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
        descriptionHtml: categories.descriptionHtml,
        descriptionPlain: categories.descriptionPlain,
        provider: media.provider,
        publicId: media.publicId,
        version: media.version,
        format: media.format,
        width: media.width,
        height: media.height,
      })
      .from(categories)
      .leftJoin(media, eq(categories.imageMediaId, media.id))
      .where(and(eq(categories.isActive, true), isNull(categories.deletedAt)))
      .orderBy(asc(categories.sortOrder), asc(categories.name))
      .limit(6);

    const featuredRows = await db
      .select({
        id: products.id,
        name: products.name,
        slug: products.slug,
        shortDescriptionPlain: products.shortDescriptionPlain,
        categoryName: categories.name,
        categorySlug: categories.slug,
      })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(and(eq(products.status, "published"), isNull(products.deletedAt), eq(products.isFeatured, true)))
      .orderBy(desc(products.publishedAt), desc(products.createdAt))
      .limit(4);

    const projectRows = await db
      .select({
        id: projects.id,
        title: projects.title,
        slug: projects.slug,
        location: projects.location,
        year: projects.year,
        scope: projects.scope,
        categoryName: portfolioCategories.name,
      })
      .from(projects)
      .innerJoin(portfolioCategories, eq(projects.categoryId, portfolioCategories.id))
      .where(and(eq(projects.status, "published"), isNull(projects.deletedAt)))
      .orderBy(desc(projects.publishedAt), desc(projects.createdAt))
      .limit(3);

    const articleRows = await db
      .select({
        id: articles.id,
        title: articles.title,
        slug: articles.slug,
        excerptPlain: articles.excerptPlain,
        readingMinutes: articles.readingMinutes,
        publishedAt: articles.publishedAt,
        categoryName: articleCategories.name,
        provider: media.provider,
        publicId: media.publicId,
        version: media.version,
        format: media.format,
        width: media.width,
        height: media.height,
      })
      .from(articles)
      .innerJoin(articleCategories, eq(articles.categoryId, articleCategories.id))
      .leftJoin(media, eq(articles.coverMediaId, media.id))
      .where(and(eq(articles.status, "published"), isNull(articles.deletedAt)))
      .orderBy(desc(articles.publishedAt), desc(articles.createdAt))
      .limit(3);

    const prodImgMap = await loadPrimaryProductImages(featuredRows.map((p) => p.id));

    const projectImgMap = new Map<string, PublicMediaImage>();
    if (projectRows.length > 0) {
      const pImgs = await db
        .select({
          id: projectImages.id,
          projectId: projectImages.projectId,
          altText: projectImages.altText,
          isPrimary: projectImages.isPrimary,
          sortOrder: projectImages.sortOrder,
          provider: media.provider,
          publicId: media.publicId,
          version: media.version,
          format: media.format,
          width: media.width,
          height: media.height,
        })
        .from(projectImages)
        .innerJoin(media, eq(projectImages.mediaId, media.id))
        .where(inArray(projectImages.projectId, projectRows.map((p) => p.id)))
        .orderBy(desc(projectImages.isPrimary), asc(projectImages.sortOrder));
      for (const r of pImgs) {
        if (!projectImgMap.has(r.projectId)) {
          projectImgMap.set(r.projectId, {
            id: r.id,
            ...toMediaAsset(r),
            altText: r.altText || "",
            isPrimary: r.isPrimary,
          });
        }
      }
    }

    return {
      settings,
      categories: catRows.map<PublicCategoryItem>((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        descriptionHtml: c.descriptionHtml ? sanitizeHtml(c.descriptionHtml) : null,
        descriptionPlain: c.descriptionPlain,
        image: c.publicId && c.provider
          ? toMediaAsset({
              provider: c.provider,
              publicId: c.publicId,
              version: c.version,
              format: c.format,
              width: c.width,
              height: c.height,
            })
          : null,
      })),
      featuredProducts: featuredRows.map<PublicProductCard>((p) => ({
        ...p,
        primaryImage: prodImgMap.get(p.id) ?? null,
      })),
      latestProjects: projectRows.map<PublicProjectCard>((p) => ({
        ...p,
        primaryImage: projectImgMap.get(p.id) ?? null,
      })),
      latestArticles: articleRows.map<PublicArticleCard>((a) => ({
        id: a.id,
        title: a.title,
        slug: a.slug,
        excerptPlain: a.excerptPlain,
        readingMinutes: a.readingMinutes,
        publishedAt: a.publishedAt,
        categoryName: a.categoryName,
        cover: a.publicId && a.provider
          ? toMediaAsset({
              provider: a.provider,
              publicId: a.publicId,
              version: a.version,
              format: a.format,
              width: a.width,
              height: a.height,
            })
          : null,
      })),
    };
  } catch {
    return {
      settings,
      categories: [] as PublicCategoryItem[],
      featuredProducts: [] as PublicProductCard[],
      latestProjects: [] as PublicProjectCard[],
      latestArticles: [] as PublicArticleCard[],
    };
  }
}

export async function listPublicCatalog(params: {
  q?: string;
  category?: string;
  sort?: string;
  page?: number;
  limit?: number;
}) {
  const settings = await getPublicBusinessSettings();
  const limit = Math.min(48, Math.max(1, params.limit ?? 12));
  const page = Math.max(1, params.page ?? 1);
  const offset = (page - 1) * limit;
  const q = params.q?.trim() || "";
  const categorySlug = params.category?.trim() || "";
  const sort = params.sort === "name" ? "name" : "newest";

  try {
    const db = dbPostgres();

    // Hanya kategori aktif yang memiliki >=1 produk published & non-trash (04 §2)
    const activeCatRows = await db
      .selectDistinct({
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
        sortOrder: categories.sortOrder,
        descriptionHtml: categories.descriptionHtml,
        descriptionPlain: categories.descriptionPlain,
      })
      .from(categories)
      .innerJoin(
        products,
        and(
          eq(products.categoryId, categories.id),
          eq(products.status, "published"),
          isNull(products.deletedAt),
        ),
      )
      .where(and(eq(categories.isActive, true), isNull(categories.deletedAt)))
      .orderBy(asc(categories.sortOrder), asc(categories.name));

    const activeCategory = categorySlug
      ? activeCatRows.find((c) => c.slug === categorySlug) ?? null
      : null;

    const conditions = [eq(products.status, "published"), isNull(products.deletedAt)];
    if (categorySlug) {
      if (activeCategory) {
        conditions.push(eq(products.categoryId, activeCategory.id));
      } else {
        // Kategori tak aktif / kosong -> 0 hasil
        conditions.push(sql`1 = 0`);
      }
    }
    if (q) {
      const pattern = `%${q}%`;
      conditions.push(
        or(
          sql`${products.name} ILIKE ${pattern}`,
          sql`coalesce(${products.shortDescriptionPlain}, '') ILIKE ${pattern}`,
          sql`similarity(${products.name}, ${q}) >= 0.3`,
          sql`word_similarity(${q}, coalesce(${products.shortDescriptionPlain}, '')) >= 0.5`,
        )!,
      );
    }

    const whereExpr = and(...conditions);

    const [{ total }] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(products)
      .where(whereExpr);

    const orderExpr = q
      ? [
          desc(
            sql`GREATEST(similarity(${products.name}, ${q}), word_similarity(${q}, coalesce(${products.shortDescriptionPlain}, '')))`,
          ),
          asc(products.name),
        ]
      : sort === "name"
        ? [asc(products.name)]
        : [sql`${products.publishedAt} DESC NULLS LAST`, desc(products.createdAt)];

    const rows = await db
      .select({
        id: products.id,
        name: products.name,
        slug: products.slug,
        shortDescriptionPlain: products.shortDescriptionPlain,
        categoryName: categories.name,
        categorySlug: categories.slug,
        finish: products.finish,
        size: products.size,
      })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(whereExpr)
      .orderBy(...orderExpr)
      .limit(limit)
      .offset(offset);

    const imgMap = await loadPrimaryProductImages(rows.map((r) => r.id));

    return {
      settings,
      categories: activeCatRows.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        descriptionHtml: c.descriptionHtml ? sanitizeHtml(c.descriptionHtml) : null,
        descriptionPlain: c.descriptionPlain,
      })),
      activeCategory: activeCategory
        ? {
            id: activeCategory.id,
            name: activeCategory.name,
            slug: activeCategory.slug,
            descriptionHtml: activeCategory.descriptionHtml
              ? sanitizeHtml(activeCategory.descriptionHtml)
              : null,
            descriptionPlain: activeCategory.descriptionPlain,
          }
        : null,
      items: rows.map<PublicProductCard>((r) => ({
        ...r,
        primaryImage: imgMap.get(r.id) ?? null,
      })),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
        hasNext: offset + rows.length < total,
      },
      query: { q, category: categorySlug, sort },
    };
  } catch {
    return {
      settings,
      categories: [],
      activeCategory: null,
      items: [] as PublicProductCard[],
      meta: { page, limit, total: 0, totalPages: 1, hasNext: false },
      query: { q, category: categorySlug, sort },
    };
  }
}

export async function getPublicProductBySlug(slug: string) {
  const settings = await getPublicBusinessSettings();
  try {
    const db = dbPostgres();
    const [row] = await db
      .select({
        id: products.id,
        categoryId: products.categoryId,
        name: products.name,
        slug: products.slug,
        shortDescriptionPlain: products.shortDescriptionPlain,
        descriptionHtml: products.descriptionHtml,
        descriptionPlain: products.descriptionPlain,
        materialType: products.materialType,
        color: products.color,
        size: products.size,
        thickness: products.thickness,
        finish: products.finish,
        usageHtml: products.usageHtml,
        seoTitle: products.seoTitle,
        seoDescription: products.seoDescription,
        categoryName: categories.name,
        categorySlug: categories.slug,
        categoryActive: categories.isActive,
        categoryDeletedAt: categories.deletedAt,
      })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(and(eq(products.slug, slug), eq(products.status, "published"), isNull(products.deletedAt)))
      .limit(1);

    if (!row) return { settings, product: null };

    const galleryRows = await db
      .select({
        id: productImages.id,
        altText: productImages.altText,
        isPrimary: productImages.isPrimary,
        provider: media.provider,
        publicId: media.publicId,
        version: media.version,
        format: media.format,
        width: media.width,
        height: media.height,
      })
      .from(productImages)
      .innerJoin(media, eq(productImages.mediaId, media.id))
      .where(eq(productImages.productId, row.id))
      .orderBy(desc(productImages.isPrimary), asc(productImages.sortOrder));

    const relatedProdRows = await db
      .select({
        id: products.id,
        name: products.name,
        slug: products.slug,
        shortDescriptionPlain: products.shortDescriptionPlain,
        categoryName: categories.name,
        categorySlug: categories.slug,
      })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(
        and(
          eq(products.categoryId, row.categoryId),
          ne(products.id, row.id),
          eq(products.status, "published"),
          isNull(products.deletedAt),
        ),
      )
      .orderBy(desc(products.publishedAt), desc(products.createdAt))
      .limit(4);

    const relatedImgMap = await loadPrimaryProductImages(relatedProdRows.map((p) => p.id));

    const relatedArticleRows = await db
      .select({
        id: articles.id,
        title: articles.title,
        slug: articles.slug,
        excerptPlain: articles.excerptPlain,
        readingMinutes: articles.readingMinutes,
        publishedAt: articles.publishedAt,
        categoryName: articleCategories.name,
        provider: media.provider,
        publicId: media.publicId,
        version: media.version,
        format: media.format,
        width: media.width,
        height: media.height,
      })
      .from(articles)
      .innerJoin(articleCategories, eq(articles.categoryId, articleCategories.id))
      .leftJoin(media, eq(articles.coverMediaId, media.id))
      .where(and(eq(articles.status, "published"), isNull(articles.deletedAt)))
      .orderBy(desc(articles.publishedAt), desc(articles.createdAt))
      .limit(2);

    const relatedProjectRows = await db
      .select({
        id: projects.id,
        title: projects.title,
        slug: projects.slug,
        location: projects.location,
        year: projects.year,
        scope: projects.scope,
        categoryName: portfolioCategories.name,
      })
      .from(projects)
      .innerJoin(portfolioCategories, eq(projects.categoryId, portfolioCategories.id))
      .where(and(eq(projects.status, "published"), isNull(projects.deletedAt)))
      .orderBy(desc(projects.publishedAt), desc(projects.createdAt))
      .limit(2);

    return {
      settings,
      product: {
        id: row.id,
        name: row.name,
        slug: row.slug,
        shortDescriptionPlain: row.shortDescriptionPlain,
        descriptionHtml: row.descriptionHtml ? sanitizeHtml(row.descriptionHtml) : null,
        descriptionPlain: row.descriptionPlain,
        materialType: row.materialType,
        color: row.color,
        size: row.size,
        thickness: row.thickness,
        finish: row.finish,
        usageHtml: row.usageHtml ? sanitizeHtml(row.usageHtml) : null,
        seoTitle: row.seoTitle,
        seoDescription: row.seoDescription,
        category:
          row.categoryActive && !row.categoryDeletedAt
            ? { name: row.categoryName, slug: row.categorySlug }
            : null,
        gallery: galleryRows.map<PublicMediaImage>((g) => ({
          id: g.id,
          ...toMediaAsset(g),
          altText: g.altText || row.name,
          isPrimary: g.isPrimary,
        })),
      },
      relatedProducts: relatedProdRows.map<PublicProductCard>((p) => ({
        ...p,
        primaryImage: relatedImgMap.get(p.id) ?? null,
      })),
      relatedArticles: relatedArticleRows.map<PublicArticleCard>((a) => ({
        id: a.id,
        title: a.title,
        slug: a.slug,
        excerptPlain: a.excerptPlain,
        readingMinutes: a.readingMinutes,
        publishedAt: a.publishedAt,
        categoryName: a.categoryName,
        cover: a.publicId && a.provider
          ? toMediaAsset({
              provider: a.provider,
              publicId: a.publicId,
              version: a.version,
              format: a.format,
              width: a.width,
              height: a.height,
            })
          : null,
      })),
      relatedProjects: relatedProjectRows.map<PublicProjectCard>((p) => ({
        ...p,
        primaryImage: null,
      })),
    };
  } catch {
    return { settings, product: null };
  }
}

async function loadPrimaryProjectImages(projectIds: string[]): Promise<Map<string, PublicMediaImage>> {
  const imgMap = new Map<string, PublicMediaImage>();
  if (projectIds.length === 0) return imgMap;
  const db = dbPostgres();
  const imgRows = await db
    .select({
      id: projectImages.id,
      projectId: projectImages.projectId,
      altText: projectImages.altText,
      isPrimary: projectImages.isPrimary,
      provider: media.provider,
      publicId: media.publicId,
      version: media.version,
      format: media.format,
      width: media.width,
      height: media.height,
    })
    .from(projectImages)
    .innerJoin(media, eq(projectImages.mediaId, media.id))
    .where(inArray(projectImages.projectId, projectIds))
    .orderBy(desc(projectImages.isPrimary), asc(projectImages.sortOrder));

  for (const r of imgRows) {
    if (!imgMap.has(r.projectId)) {
      imgMap.set(r.projectId, {
        id: r.id,
        altText: r.altText ?? "",
        isPrimary: r.isPrimary,
        ...toMediaAsset(r),
      });
    }
  }
  return imgMap;
}

export async function listPublicArticles(params: {
  q?: string;
  category?: string;
  page?: number;
  limit?: number;
}) {
  const settings = await getPublicBusinessSettings();
  const q = (params.q ?? "").trim();
  const categorySlug = (params.category ?? "").trim();
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(24, Math.max(1, params.limit ?? 10));
  const offset = (page - 1) * limit;

  try {
    const db = dbPostgres();

    const activeCatRows = await db
      .select({
        id: articleCategories.id,
        name: articleCategories.name,
        slug: articleCategories.slug,
        descriptionHtml: articleCategories.descriptionHtml,
        descriptionPlain: articleCategories.descriptionPlain,
      })
      .from(articleCategories)
      .where(and(eq(articleCategories.isActive, true), isNull(articleCategories.deletedAt)))
      .orderBy(asc(articleCategories.sortOrder), asc(articleCategories.name));

    const activeCategory = categorySlug
      ? activeCatRows.find((c) => c.slug === categorySlug) ?? null
      : null;

    if (categorySlug && !activeCategory) {
      return {
        settings,
        categories: activeCatRows.map((c) => ({
          ...c,
          descriptionHtml: c.descriptionHtml ? sanitizeHtml(c.descriptionHtml) : null,
        })),
        activeCategory: null,
        featuredArticle: null as PublicArticleCard | null,
        items: [] as PublicArticleCard[],
        meta: { page, limit, total: 0, totalPages: 1, hasNext: false },
        query: { q, category: categorySlug },
      };
    }

    const conditions = [
      eq(articles.status, "published"),
      isNull(articles.deletedAt),
      eq(articleCategories.isActive, true),
      isNull(articleCategories.deletedAt),
    ];

    if (activeCategory) {
      conditions.push(eq(articles.categoryId, activeCategory.id));
    }

    if (q) {
      const pattern = `%${q}%`;
      const searchExpr = or(
        sql`${articles.title} ILIKE ${pattern}`,
        sql`${articles.excerptPlain} ILIKE ${pattern}`,
        sql`${articles.bodyPlain} ILIKE ${pattern}`,
      );
      if (searchExpr) conditions.push(searchExpr);
    }

    const whereExpr = and(...conditions);

    const [{ count }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(articles)
      .innerJoin(articleCategories, eq(articles.categoryId, articleCategories.id))
      .where(whereExpr);

    const total = Number(count ?? 0);

    const rows = await db
      .select({
        id: articles.id,
        title: articles.title,
        slug: articles.slug,
        excerptPlain: articles.excerptPlain,
        readingMinutes: articles.readingMinutes,
        isFeatured: articles.isFeatured,
        publishedAt: articles.publishedAt,
        categoryName: articleCategories.name,
        provider: media.provider,
        publicId: media.publicId,
        version: media.version,
        format: media.format,
        width: media.width,
        height: media.height,
      })
      .from(articles)
      .innerJoin(articleCategories, eq(articles.categoryId, articleCategories.id))
      .leftJoin(media, eq(articles.coverMediaId, media.id))
      .where(whereExpr)
      .orderBy(desc(articles.isFeatured), desc(articles.publishedAt), desc(articles.createdAt))
      .limit(limit)
      .offset(offset);

    const mapped: PublicArticleCard[] = rows.map((a) => ({
      id: a.id,
      title: a.title,
      slug: a.slug,
      excerptPlain: a.excerptPlain,
      readingMinutes: a.readingMinutes,
      publishedAt: a.publishedAt,
      categoryName: a.categoryName,
      cover:
        a.publicId && a.provider
          ? toMediaAsset({
              provider: a.provider,
              publicId: a.publicId,
              version: a.version,
              format: a.format,
              width: a.width,
              height: a.height,
            })
          : null,
    }));

    const showFeatured = page === 1 && !q && !categorySlug && mapped.length > 0;
    const featuredArticle = showFeatured ? mapped[0] : null;
    const items = showFeatured ? mapped.slice(1) : mapped;

    return {
      settings,
      categories: activeCatRows.map((c) => ({
        ...c,
        descriptionHtml: c.descriptionHtml ? sanitizeHtml(c.descriptionHtml) : null,
      })),
      activeCategory: activeCategory
        ? {
            ...activeCategory,
            descriptionHtml: activeCategory.descriptionHtml
              ? sanitizeHtml(activeCategory.descriptionHtml)
              : null,
          }
        : null,
      featuredArticle,
      items,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
        hasNext: offset + rows.length < total,
      },
      query: { q, category: categorySlug },
    };
  } catch {
    return {
      settings,
      categories: [],
      activeCategory: null,
      featuredArticle: null as PublicArticleCard | null,
      items: [] as PublicArticleCard[],
      meta: { page, limit, total: 0, totalPages: 1, hasNext: false },
      query: { q, category: categorySlug },
    };
  }
}

export async function getPublicArticleBySlug(slug: string) {
  const settings = await getPublicBusinessSettings();
  try {
    const db = dbPostgres();
    const [row] = await db
      .select({
        id: articles.id,
        categoryId: articles.categoryId,
        title: articles.title,
        slug: articles.slug,
        excerptPlain: articles.excerptPlain,
        bodyHtml: articles.bodyHtml,
        bodyPlain: articles.bodyPlain,
        readingMinutes: articles.readingMinutes,
        publishedAt: articles.publishedAt,
        updatedAt: articles.updatedAt,
        seoTitle: articles.seoTitle,
        seoDescription: articles.seoDescription,
        categoryName: articleCategories.name,
        categorySlug: articleCategories.slug,
        provider: media.provider,
        publicId: media.publicId,
        version: media.version,
        format: media.format,
        width: media.width,
        height: media.height,
      })
      .from(articles)
      .innerJoin(articleCategories, eq(articles.categoryId, articleCategories.id))
      .leftJoin(media, eq(articles.coverMediaId, media.id))
      .where(
        and(
          eq(articles.slug, slug),
          eq(articles.status, "published"),
          isNull(articles.deletedAt),
          eq(articleCategories.isActive, true),
          isNull(articleCategories.deletedAt),
        ),
      )
      .limit(1);

    if (!row) return { settings, article: null, relatedArticles: [] as PublicArticleCard[] };

    const relatedRows = await db
      .select({
        id: articles.id,
        title: articles.title,
        slug: articles.slug,
        excerptPlain: articles.excerptPlain,
        readingMinutes: articles.readingMinutes,
        publishedAt: articles.publishedAt,
        categoryName: articleCategories.name,
        provider: media.provider,
        publicId: media.publicId,
        version: media.version,
        format: media.format,
        width: media.width,
        height: media.height,
      })
      .from(articles)
      .innerJoin(articleCategories, eq(articles.categoryId, articleCategories.id))
      .leftJoin(media, eq(articles.coverMediaId, media.id))
      .where(
        and(
          eq(articles.status, "published"),
          isNull(articles.deletedAt),
          ne(articles.id, row.id),
        ),
      )
      .orderBy(desc(articles.publishedAt), desc(articles.createdAt))
      .limit(3);

    return {
      settings,
      article: {
        id: row.id,
        title: row.title,
        slug: row.slug,
        excerptPlain: row.excerptPlain,
        bodyHtml: row.bodyHtml ? sanitizeHtml(row.bodyHtml) : "",
        bodyPlain: row.bodyPlain,
        readingMinutes: row.readingMinutes,
        publishedAt: row.publishedAt,
        updatedAt: row.updatedAt,
        seoTitle: row.seoTitle,
        seoDescription: row.seoDescription,
        category: {
          name: row.categoryName,
          slug: row.categorySlug,
        },
        cover:
          row.publicId && row.provider
            ? toMediaAsset({
                provider: row.provider,
                publicId: row.publicId,
                version: row.version,
                format: row.format,
                width: row.width,
                height: row.height,
              })
            : null,
      },
      relatedArticles: relatedRows.map<PublicArticleCard>((a) => ({
        id: a.id,
        title: a.title,
        slug: a.slug,
        excerptPlain: a.excerptPlain,
        readingMinutes: a.readingMinutes,
        publishedAt: a.publishedAt,
        categoryName: a.categoryName,
        cover:
          a.publicId && a.provider
            ? toMediaAsset({
                provider: a.provider,
                publicId: a.publicId,
                version: a.version,
                format: a.format,
                width: a.width,
                height: a.height,
              })
            : null,
      })),
    };
  } catch {
    return { settings, article: null, relatedArticles: [] as PublicArticleCard[] };
  }
}

export async function listPublicProjects(params: {
  category?: string;
  page?: number;
  limit?: number;
}) {
  const settings = await getPublicBusinessSettings();
  const categorySlug = (params.category ?? "").trim();
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(24, Math.max(1, params.limit ?? 10));
  const offset = (page - 1) * limit;

  try {
    const db = dbPostgres();

    const activeCatRows = await db
      .select({
        id: portfolioCategories.id,
        name: portfolioCategories.name,
        slug: portfolioCategories.slug,
        descriptionHtml: portfolioCategories.descriptionHtml,
        descriptionPlain: portfolioCategories.descriptionPlain,
      })
      .from(portfolioCategories)
      .where(and(eq(portfolioCategories.isActive, true), isNull(portfolioCategories.deletedAt)))
      .orderBy(asc(portfolioCategories.sortOrder), asc(portfolioCategories.name));

    const activeCategory = categorySlug
      ? activeCatRows.find((c) => c.slug === categorySlug) ?? null
      : null;

    if (categorySlug && !activeCategory) {
      return {
        settings,
        categories: activeCatRows.map((c) => ({
          ...c,
          descriptionHtml: c.descriptionHtml ? sanitizeHtml(c.descriptionHtml) : null,
        })),
        activeCategory: null,
        items: [] as PublicProjectCard[],
        meta: { page, limit, total: 0, totalPages: 1, hasNext: false },
        query: { category: categorySlug },
      };
    }

    const conditions = [
      eq(projects.status, "published"),
      isNull(projects.deletedAt),
      eq(portfolioCategories.isActive, true),
      isNull(portfolioCategories.deletedAt),
    ];

    if (activeCategory) {
      conditions.push(eq(projects.categoryId, activeCategory.id));
    }

    const whereExpr = and(...conditions);

    const [{ count }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(projects)
      .innerJoin(portfolioCategories, eq(projects.categoryId, portfolioCategories.id))
      .where(whereExpr);

    const total = Number(count ?? 0);

    const rows = await db
      .select({
        id: projects.id,
        title: projects.title,
        slug: projects.slug,
        location: projects.location,
        year: projects.year,
        scope: projects.scope,
        categoryName: portfolioCategories.name,
      })
      .from(projects)
      .innerJoin(portfolioCategories, eq(projects.categoryId, portfolioCategories.id))
      .where(whereExpr)
      .orderBy(desc(projects.isFeatured), desc(projects.year), desc(projects.publishedAt))
      .limit(limit)
      .offset(offset);

    const imgMap = await loadPrimaryProjectImages(rows.map((r) => r.id));

    return {
      settings,
      categories: activeCatRows.map((c) => ({
        ...c,
        descriptionHtml: c.descriptionHtml ? sanitizeHtml(c.descriptionHtml) : null,
      })),
      activeCategory: activeCategory
        ? {
            ...activeCategory,
            descriptionHtml: activeCategory.descriptionHtml
              ? sanitizeHtml(activeCategory.descriptionHtml)
              : null,
          }
        : null,
      items: rows.map<PublicProjectCard>((p) => ({
        ...p,
        primaryImage: imgMap.get(p.id) ?? null,
      })),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
        hasNext: offset + rows.length < total,
      },
      query: { category: categorySlug },
    };
  } catch {
    return {
      settings,
      categories: [],
      activeCategory: null,
      items: [] as PublicProjectCard[],
      meta: { page, limit, total: 0, totalPages: 1, hasNext: false },
      query: { category: categorySlug },
    };
  }
}

export async function getPublicProjectBySlug(slug: string) {
  const settings = await getPublicBusinessSettings();
  try {
    const db = dbPostgres();
    const [row] = await db
      .select({
        id: projects.id,
        categoryId: projects.categoryId,
        title: projects.title,
        slug: projects.slug,
        descriptionHtml: projects.descriptionHtml,
        descriptionPlain: projects.descriptionPlain,
        location: projects.location,
        year: projects.year,
        scope: projects.scope,
        isAuthorized: projects.isAuthorized,
        publishedAt: projects.publishedAt,
        seoTitle: projects.seoTitle,
        seoDescription: projects.seoDescription,
        categoryName: portfolioCategories.name,
        categorySlug: portfolioCategories.slug,
      })
      .from(projects)
      .innerJoin(portfolioCategories, eq(projects.categoryId, portfolioCategories.id))
      .where(
        and(
          eq(projects.slug, slug),
          eq(projects.status, "published"),
          isNull(projects.deletedAt),
          eq(portfolioCategories.isActive, true),
          isNull(portfolioCategories.deletedAt),
        ),
      )
      .limit(1);

    if (!row) return { settings, project: null, relatedProjects: [] as PublicProjectCard[] };

    const galleryRows = await db
      .select({
        id: projectImages.id,
        altText: projectImages.altText,
        isPrimary: projectImages.isPrimary,
        provider: media.provider,
        publicId: media.publicId,
        version: media.version,
        format: media.format,
        width: media.width,
        height: media.height,
      })
      .from(projectImages)
      .innerJoin(media, eq(projectImages.mediaId, media.id))
      .where(eq(projectImages.projectId, row.id))
      .orderBy(desc(projectImages.isPrimary), asc(projectImages.sortOrder));

    const relatedRows = await db
      .select({
        id: projects.id,
        title: projects.title,
        slug: projects.slug,
        location: projects.location,
        year: projects.year,
        scope: projects.scope,
        categoryName: portfolioCategories.name,
      })
      .from(projects)
      .innerJoin(portfolioCategories, eq(projects.categoryId, portfolioCategories.id))
      .where(
        and(
          eq(projects.status, "published"),
          isNull(projects.deletedAt),
          ne(projects.id, row.id),
        ),
      )
      .orderBy(desc(projects.year), desc(projects.publishedAt))
      .limit(3);

    const relatedImgs = await loadPrimaryProjectImages(relatedRows.map((r) => r.id));

    return {
      settings,
      project: {
        id: row.id,
        title: row.title,
        slug: row.slug,
        descriptionHtml: row.descriptionHtml ? sanitizeHtml(row.descriptionHtml) : "",
        descriptionPlain: row.descriptionPlain,
        location: row.location,
        year: row.year,
        scope: row.scope,
        isAuthorized: row.isAuthorized,
        publishedAt: row.publishedAt,
        seoTitle: row.seoTitle,
        seoDescription: row.seoDescription,
        category: {
          name: row.categoryName,
          slug: row.categorySlug,
        },
        gallery: galleryRows.map<PublicMediaImage>((g) => ({
          id: g.id,
          altText: g.altText ?? "",
          isPrimary: g.isPrimary,
          ...toMediaAsset(g),
        })),
      },
      relatedProjects: relatedRows.map<PublicProjectCard>((p) => ({
        ...p,
        primaryImage: relatedImgs.get(p.id) ?? null,
      })),
    };
  } catch {
    return { settings, project: null, relatedProjects: [] as PublicProjectCard[] };
  }
}
