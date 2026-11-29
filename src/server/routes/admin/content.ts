import { and, asc, desc, eq, inArray, isNotNull, isNull, sql } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { dbPostgres } from "../../../database/drizzle/db";
import {
  articleCategories,
  articles,
  categories,
  media,
  portfolioCategories,
  productImages,
  products,
  projectImages,
  projects,
} from "../../../database/drizzle/schema/products";
import { mediaUrl } from "../../../lib/cdn";
import { derivePlain, readingMinutes, sanitizeHtml } from "../../../lib/html";
import { articleDraftSchema, articleUpdateSchema } from "../../../lib/validations/articles.schema";
import {
  productDraftSchema,
  productStatusSchema,
  productUpdateSchema,
} from "../../../lib/validations/products.schema";
import { projectDraftSchema, projectUpdateSchema } from "../../../lib/validations/projects.schema";
import { requirePermission } from "../../permissions";
import type { AdminEnv } from "./core";

const KIND_SCHEMA = z.enum(["products", "articles", "projects"]);
type ContentKind = z.infer<typeof KIND_SCHEMA>;

const imageAttachSchema = z.object({
  mediaId: z.string().uuid(),
  altText: z.string().min(1).max(300),
  isPrimary: z.boolean().default(false),
});

const imagePatchSchema = z.object({
  altText: z.string().min(1).max(300).optional(),
  isPrimary: z.boolean().optional(),
});

const imageReorderSchema = z.object({
  ids: z.array(z.string().uuid()).min(1),
});

function parseKind(raw: string): ContentKind | null {
  const r = KIND_SCHEMA.safeParse(raw);
  return r.success ? r.data : null;
}

export function createAdminContentRouter(): Hono<AdminEnv> {
  const router = new Hono<AdminEnv>();

  // List
  router.get("/", async (c) => {
    const kind = parseKind(c.req.param("kind") ?? "");
    if (!kind) return c.json({ error: { code: "NOT_FOUND", message: "Resource tidak valid" } }, 404);

    const q = c.req.query("q")?.trim();
    const status = c.req.query("status");
    const trash = c.req.query("trash") === "trashed";
    const categoryId = c.req.query("categoryId")?.trim();
    const sort = c.req.query("sort") === "name" ? "name" : "newest";
    const page = Math.max(1, Number.parseInt(c.req.query("page") ?? "1", 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(c.req.query("limit") ?? "12", 10) || 12));
    const offset = (page - 1) * limit;
    const db = dbPostgres();

    if (kind === "products") {
      const conds = [trash ? isNotNull(products.deletedAt) : isNull(products.deletedAt)];
      if (status === "draft" || status === "published") conds.push(eq(products.status, status));
      if (categoryId) conds.push(eq(products.categoryId, categoryId));
      if (q) conds.push(sql`${products.name} ILIKE ${`%${q}%`}`);
      const where = and(...conds);

      const countConds: Array<ReturnType<typeof eq>> = [];
      if (categoryId) countConds.push(eq(products.categoryId, categoryId));
      if (q) countConds.push(sql`${products.name} ILIKE ${`%${q}%`}`);

      const [rows, [{ total }], statusCountRows] = await Promise.all([
        db
          .select({
            id: products.id,
            categoryId: products.categoryId,
            categoryName: categories.name,
            name: products.name,
            slug: products.slug,
            shortDescriptionHtml: products.shortDescriptionHtml,
            shortDescriptionPlain: products.shortDescriptionPlain,
            descriptionHtml: products.descriptionHtml,
            materialType: products.materialType,
            color: products.color,
            size: products.size,
            thickness: products.thickness,
            finish: products.finish,
            usageHtml: products.usageHtml,
            status: products.status,
            isFeatured: products.isFeatured,
            seoTitle: products.seoTitle,
            seoDescription: products.seoDescription,
            publishedAt: products.publishedAt,
            deletedAt: products.deletedAt,
            updatedAt: products.updatedAt,
          })
          .from(products)
          .leftJoin(categories, eq(products.categoryId, categories.id))
          .where(where)
          .orderBy(sort === "name" ? asc(products.name) : desc(products.updatedAt))
          .limit(limit)
          .offset(offset),
        db.select({ total: sql<number>`count(*)::int` }).from(products).where(where),
        db
          .select({
            all: sql<number>`count(*) filter (where ${products.deletedAt} is null)::int`,
            published: sql<number>`count(*) filter (where ${products.deletedAt} is null and ${products.status} = 'published')::int`,
            draft: sql<number>`count(*) filter (where ${products.deletedAt} is null and ${products.status} = 'draft')::int`,
            trashed: sql<number>`count(*) filter (where ${products.deletedAt} is not null)::int`,
          })
          .from(products)
          .where(countConds.length > 0 ? and(...countConds) : undefined),
      ]);

      const thumbMap = new Map<string, string>();
      const imageCountMap = new Map<string, number>();
      if (rows.length > 0) {
        const imgs = await db
          .select({
            productId: productImages.productId,
            provider: media.provider,
            publicId: media.publicId,
            version: media.version,
            format: media.format,
          })
          .from(productImages)
          .innerJoin(media, eq(productImages.mediaId, media.id))
          .where(inArray(productImages.productId, rows.map((r) => r.id)))
          .orderBy(desc(productImages.isPrimary), asc(productImages.sortOrder));
        for (const im of imgs) {
          imageCountMap.set(im.productId, (imageCountMap.get(im.productId) ?? 0) + 1);
          if (!thumbMap.has(im.productId)) {
            thumbMap.set(im.productId, mediaUrl(im, 800));
          }
        }
      }

      const counts = statusCountRows[0] ?? { all: 0, published: 0, draft: 0, trashed: 0 };

      return c.json({
        data: rows.map((r) => ({
          ...r,
          thumbUrl: thumbMap.get(r.id) ?? null,
          imageCount: imageCountMap.get(r.id) ?? 0,
        })),
        meta: { page, limit, total, hasNext: offset + rows.length < total, counts },
      });
    }

    if (kind === "articles") {
      const conds = [trash ? isNotNull(articles.deletedAt) : isNull(articles.deletedAt)];
      if (status === "draft" || status === "published") conds.push(eq(articles.status, status));
      if (categoryId) conds.push(eq(articles.categoryId, categoryId));
      if (q) conds.push(sql`${articles.title} ILIKE ${`%${q}%`}`);
      const where = and(...conds);

      const countConds: Array<ReturnType<typeof eq>> = [];
      if (categoryId) countConds.push(eq(articles.categoryId, categoryId));
      if (q) countConds.push(sql`${articles.title} ILIKE ${`%${q}%`}`);

      const [rows, [{ total }], statusCountRows] = await Promise.all([
        db
          .select({
            id: articles.id,
            categoryId: articles.categoryId,
            categoryName: articleCategories.name,
            coverMediaId: articles.coverMediaId,
            title: articles.title,
            slug: articles.slug,
            excerptPlain: articles.excerptPlain,
            bodyHtml: articles.bodyHtml,
            readingMinutes: articles.readingMinutes,
            status: articles.status,
            isFeatured: articles.isFeatured,
            seoTitle: articles.seoTitle,
            seoDescription: articles.seoDescription,
            publishedAt: articles.publishedAt,
            deletedAt: articles.deletedAt,
            updatedAt: articles.updatedAt,
            coverProvider: media.provider,
            coverPublicId: media.publicId,
            coverVersion: media.version,
            coverFormat: media.format,
          })
          .from(articles)
          .leftJoin(articleCategories, eq(articles.categoryId, articleCategories.id))
          .leftJoin(media, eq(articles.coverMediaId, media.id))
          .where(where)
          .orderBy(sort === "name" ? asc(articles.title) : desc(articles.updatedAt))
          .limit(limit)
          .offset(offset),
        db.select({ total: sql<number>`count(*)::int` }).from(articles).where(where),
        db
          .select({
            all: sql<number>`count(*) filter (where ${articles.deletedAt} is null)::int`,
            published: sql<number>`count(*) filter (where ${articles.deletedAt} is null and ${articles.status} = 'published')::int`,
            draft: sql<number>`count(*) filter (where ${articles.deletedAt} is null and ${articles.status} = 'draft')::int`,
            trashed: sql<number>`count(*) filter (where ${articles.deletedAt} is not null)::int`,
          })
          .from(articles)
          .where(countConds.length > 0 ? and(...countConds) : undefined),
      ]);

      const counts = statusCountRows[0] ?? { all: 0, published: 0, draft: 0, trashed: 0 };

      return c.json({
        data: rows.map((r) => ({
          ...r,
          thumbUrl:
            r.coverProvider && r.coverPublicId
              ? mediaUrl(
                  {
                    provider: r.coverProvider,
                    publicId: r.coverPublicId,
                    version: r.coverVersion,
                    format: r.coverFormat,
                  },
                  800,
                )
              : null,
        })),
        meta: { page, limit, total, hasNext: offset + rows.length < total, counts },
      });
    }

    // projects
    const conds = [trash ? isNotNull(projects.deletedAt) : isNull(projects.deletedAt)];
    if (status === "draft" || status === "published") conds.push(eq(projects.status, status));
    if (categoryId) conds.push(eq(projects.categoryId, categoryId));
    if (q) conds.push(sql`${projects.title} ILIKE ${`%${q}%`}`);
    const where = and(...conds);

    const countConds = [];
    if (categoryId) countConds.push(eq(projects.categoryId, categoryId));
    if (q) countConds.push(sql`${projects.title} ILIKE ${`%${q}%`}`);

    const [rows, [{ total }], statusCountRows] = await Promise.all([
      db
        .select({
          id: projects.id,
          categoryId: projects.categoryId,
          categoryName: portfolioCategories.name,
          title: projects.title,
          slug: projects.slug,
          descriptionHtml: projects.descriptionHtml,
          location: projects.location,
          year: projects.year,
          scope: projects.scope,
          status: projects.status,
          isFeatured: projects.isFeatured,
          seoTitle: projects.seoTitle,
          seoDescription: projects.seoDescription,
          publishedAt: projects.publishedAt,
          deletedAt: projects.deletedAt,
          updatedAt: projects.updatedAt,
        })
        .from(projects)
        .leftJoin(portfolioCategories, eq(projects.categoryId, portfolioCategories.id))
        .where(where)
        .orderBy(sort === "name" ? asc(projects.title) : desc(projects.updatedAt))
        .limit(limit)
        .offset(offset),
      db.select({ total: sql<number>`count(*)::int` }).from(projects).where(where),
      db
        .select({
          all: sql<number>`count(*) filter (where ${projects.deletedAt} is null)::int`,
          published: sql<number>`count(*) filter (where ${projects.deletedAt} is null and ${projects.status} = 'published')::int`,
          draft: sql<number>`count(*) filter (where ${projects.deletedAt} is null and ${projects.status} = 'draft')::int`,
          trashed: sql<number>`count(*) filter (where ${projects.deletedAt} is not null)::int`,
        })
        .from(projects)
        .where(countConds.length > 0 ? and(...countConds) : undefined),
    ]);

    const counts = statusCountRows[0] ?? { all: 0, published: 0, draft: 0, trashed: 0 };

    const thumbMap = new Map<string, string>();
    const imageCountMap = new Map<string, number>();
    if (rows.length > 0) {
      const imgs = await db
        .select({
          projectId: projectImages.projectId,
          provider: media.provider,
          publicId: media.publicId,
          version: media.version,
          format: media.format,
        })
        .from(projectImages)
        .innerJoin(media, eq(projectImages.mediaId, media.id))
        .where(inArray(projectImages.projectId, rows.map((r) => r.id)))
        .orderBy(desc(projectImages.isPrimary), asc(projectImages.sortOrder));
      for (const im of imgs) {
        imageCountMap.set(im.projectId, (imageCountMap.get(im.projectId) ?? 0) + 1);
        if (!thumbMap.has(im.projectId)) {
          thumbMap.set(im.projectId, mediaUrl(im, 800));
        }
      }
    }

    return c.json({
      data: rows.map((r) => ({
        ...r,
        thumbUrl: thumbMap.get(r.id) ?? null,
        imageCount: imageCountMap.get(r.id) ?? 0,
      })),
      meta: { page, limit, total, hasNext: offset + rows.length < total, counts },
    });
  });

  // Create draft
  router.post("/", async (c) => {
    const kind = parseKind(c.req.param("kind") ?? "");
    if (!kind) return c.json({ error: { code: "NOT_FOUND", message: "Resource tidak valid" } }, 404);

    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      return c.json({ error: { code: "VALIDATION_ERROR", message: "Body JSON tidak valid" } }, 422);
    }

    const db = dbPostgres();

    if (kind === "products") {
      const parsed = productDraftSchema.safeParse(body);
      if (!parsed.success) {
        return c.json(
          { error: { code: "VALIDATION_ERROR", message: "Data produk tidak valid", details: parsed.error.flatten().fieldErrors } },
          422,
        );
      }
      const d = parsed.data;
      const [dup] = await db.select({ id: products.id }).from(products).where(eq(products.slug, d.slug)).limit(1);
      if (dup) return c.json({ error: { code: "DUPLICATE_SLUG", message: "Slug produk sudah dipakai" } }, 409);

      const shortHtml = d.shortDescriptionHtml ? sanitizeHtml(d.shortDescriptionHtml) : null;
      const descHtml = d.descriptionHtml ? sanitizeHtml(d.descriptionHtml) : null;
      const usageHtml = d.usageHtml ? sanitizeHtml(d.usageHtml) : null;

      const created = await db.transaction(async (tx) => {
        const [row] = await tx
          .insert(products)
          .values({
            categoryId: d.categoryId,
            name: d.name,
            slug: d.slug,
            shortDescriptionHtml: shortHtml,
            shortDescriptionPlain: derivePlain(shortHtml, 160),
            descriptionHtml: descHtml,
            descriptionPlain: derivePlain(descHtml),
            materialType: d.materialType ?? null,
            color: d.color ?? null,
            size: d.size ?? null,
            thickness: d.thickness ?? null,
            finish: d.finish ?? null,
            usageHtml,
            usagePlain: derivePlain(usageHtml),
            status: "draft",
            isFeatured: d.isFeatured,
            seoTitle: d.seoTitle ?? null,
            seoDescription: d.seoDescription ?? null,
          })
          .returning();

        if (d.gallery && d.gallery.length > 0) {
          const hasPrimary = d.gallery.some((g) => g.isPrimary);
          for (let i = 0; i < d.gallery.length; i++) {
            const g = d.gallery[i];
            await tx.insert(productImages).values({
              productId: row.id,
              mediaId: g.mediaId,
              altText: g.altText,
              sortOrder: i,
              isPrimary: hasPrimary ? g.isPrimary : i === 0,
            });
          }
        }
        return row;
      });
      return c.json({ data: created }, 201);
    }

    if (kind === "articles") {
      const parsed = articleDraftSchema.safeParse(body);
      if (!parsed.success) {
        return c.json(
          { error: { code: "VALIDATION_ERROR", message: "Data artikel tidak valid", details: parsed.error.flatten().fieldErrors } },
          422,
        );
      }
      const d = parsed.data;
      const [dup] = await db.select({ id: articles.id }).from(articles).where(eq(articles.slug, d.slug)).limit(1);
      if (dup) return c.json({ error: { code: "DUPLICATE_SLUG", message: "Slug artikel sudah dipakai" } }, 409);

      const bodyHtml = d.bodyHtml ? sanitizeHtml(d.bodyHtml) : null;
      const bodyPlain = derivePlain(bodyHtml);

      const [created] = await db
        .insert(articles)
        .values({
          categoryId: d.categoryId,
          coverMediaId: d.coverMediaId ?? null,
          title: d.title,
          slug: d.slug,
          excerptPlain: d.excerptPlain ?? derivePlain(bodyHtml, 160),
          bodyHtml,
          bodyPlain,
          readingMinutes: readingMinutes(bodyPlain),
          status: "draft",
          isFeatured: d.isFeatured,
          seoTitle: d.seoTitle ?? null,
          seoDescription: d.seoDescription ?? null,
        })
        .returning();
      return c.json({ data: created }, 201);
    }

    const parsed = projectDraftSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { error: { code: "VALIDATION_ERROR", message: "Data proyek tidak valid", details: parsed.error.flatten().fieldErrors } },
        422,
      );
    }
    const d = parsed.data;
    const [dup] = await db.select({ id: projects.id }).from(projects).where(eq(projects.slug, d.slug)).limit(1);
    if (dup) return c.json({ error: { code: "DUPLICATE_SLUG", message: "Slug proyek sudah dipakai" } }, 409);

    const descHtml = d.descriptionHtml ? sanitizeHtml(d.descriptionHtml) : null;

    const created = await db.transaction(async (tx) => {
      const [row] = await tx
        .insert(projects)
        .values({
          categoryId: d.categoryId,
          title: d.title,
          slug: d.slug,
          descriptionHtml: descHtml,
          descriptionPlain: derivePlain(descHtml),
          location: d.location ?? null,
          year: d.year ?? null,
          scope: d.scope,
          status: "draft",
          isFeatured: d.isFeatured,
          seoTitle: d.seoTitle ?? null,
          seoDescription: d.seoDescription ?? null,
        })
        .returning();

      if (d.gallery && d.gallery.length > 0) {
        const hasPrimary = d.gallery.some((g) => g.isPrimary);
        for (let i = 0; i < d.gallery.length; i++) {
          const g = d.gallery[i];
          await tx.insert(projectImages).values({
            projectId: row.id,
            mediaId: g.mediaId,
            altText: g.altText,
            sortOrder: i,
            isPrimary: hasPrimary ? g.isPrimary : i === 0,
          });
        }
      }
      return row;
    });
    return c.json({ data: created }, 201);
  });

  // Get detail
  router.get("/:id", async (c) => {
    const kind = parseKind(c.req.param("kind") ?? "");
    if (!kind) return c.json({ error: { code: "NOT_FOUND", message: "Resource tidak valid" } }, 404);
    const id = c.req.param("id");
    const db = dbPostgres();

    const table = kind === "products" ? products : kind === "articles" ? articles : projects;
    const [row] = await db.select().from(table).where(eq(table.id, id)).limit(1);
    if (!row) return c.json({ error: { code: "NOT_FOUND", message: "Data tidak ditemukan" } }, 404);
    return c.json({ data: row });
  });

  // Update
  router.patch("/:id", async (c) => {
    const kind = parseKind(c.req.param("kind") ?? "");
    if (!kind) return c.json({ error: { code: "NOT_FOUND", message: "Resource tidak valid" } }, 404);
    const id = c.req.param("id");
    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      return c.json({ error: { code: "VALIDATION_ERROR", message: "Body JSON tidak valid" } }, 422);
    }

    const db = dbPostgres();

    if (kind === "products") {
      const parsed = productUpdateSchema.safeParse(body);
      if (!parsed.success) {
        return c.json(
          { error: { code: "VALIDATION_ERROR", message: "Data produk tidak valid", details: parsed.error.flatten().fieldErrors } },
          422,
        );
      }
      const d = parsed.data;
      if (d.slug) {
        const [dup] = await db
          .select({ id: products.id })
          .from(products)
          .where(and(eq(products.slug, d.slug), sql`${products.id} <> ${id}`))
          .limit(1);
        if (dup) return c.json({ error: { code: "DUPLICATE_SLUG", message: "Slug produk sudah dipakai" } }, 409);
      }
      const shortHtml = d.shortDescriptionHtml !== undefined ? (d.shortDescriptionHtml ? sanitizeHtml(d.shortDescriptionHtml) : null) : undefined;
      const descHtml = d.descriptionHtml !== undefined ? (d.descriptionHtml ? sanitizeHtml(d.descriptionHtml) : null) : undefined;
      const usageHtml = d.usageHtml !== undefined ? (d.usageHtml ? sanitizeHtml(d.usageHtml) : null) : undefined;

      const [updated] = await db
        .update(products)
        .set({
          ...(d.categoryId !== undefined ? { categoryId: d.categoryId } : {}),
          ...(d.name !== undefined ? { name: d.name } : {}),
          ...(d.slug !== undefined ? { slug: d.slug } : {}),
          ...(shortHtml !== undefined
            ? { shortDescriptionHtml: shortHtml, shortDescriptionPlain: derivePlain(shortHtml, 160) }
            : {}),
          ...(descHtml !== undefined
            ? { descriptionHtml: descHtml, descriptionPlain: derivePlain(descHtml) }
            : {}),
          ...(d.materialType !== undefined ? { materialType: d.materialType } : {}),
          ...(d.color !== undefined ? { color: d.color } : {}),
          ...(d.size !== undefined ? { size: d.size } : {}),
          ...(d.thickness !== undefined ? { thickness: d.thickness } : {}),
          ...(d.finish !== undefined ? { finish: d.finish } : {}),
          ...(usageHtml !== undefined ? { usageHtml, usagePlain: derivePlain(usageHtml) } : {}),
          ...(d.isFeatured !== undefined ? { isFeatured: d.isFeatured } : {}),
          ...(d.seoTitle !== undefined ? { seoTitle: d.seoTitle } : {}),
          ...(d.seoDescription !== undefined ? { seoDescription: d.seoDescription } : {}),
          updatedAt: new Date(),
        })
        .where(eq(products.id, id))
        .returning();
      if (!updated) return c.json({ error: { code: "NOT_FOUND", message: "Produk tidak ditemukan" } }, 404);
      return c.json({ data: updated });
    }

    if (kind === "articles") {
      const parsed = articleUpdateSchema.safeParse(body);
      if (!parsed.success) {
        return c.json(
          { error: { code: "VALIDATION_ERROR", message: "Data artikel tidak valid", details: parsed.error.flatten().fieldErrors } },
          422,
        );
      }
      const d = parsed.data;
      if (d.slug) {
        const [dup] = await db
          .select({ id: articles.id })
          .from(articles)
          .where(and(eq(articles.slug, d.slug), sql`${articles.id} <> ${id}`))
          .limit(1);
        if (dup) return c.json({ error: { code: "DUPLICATE_SLUG", message: "Slug artikel sudah dipakai" } }, 409);
      }
      const bodyHtml = d.bodyHtml !== undefined ? (d.bodyHtml ? sanitizeHtml(d.bodyHtml) : null) : undefined;
      const bodyPlain = bodyHtml !== undefined ? derivePlain(bodyHtml) : undefined;

      const [updated] = await db
        .update(articles)
        .set({
          ...(d.categoryId !== undefined ? { categoryId: d.categoryId } : {}),
          ...(d.coverMediaId !== undefined ? { coverMediaId: d.coverMediaId } : {}),
          ...(d.title !== undefined ? { title: d.title } : {}),
          ...(d.slug !== undefined ? { slug: d.slug } : {}),
          ...(d.excerptPlain !== undefined ? { excerptPlain: d.excerptPlain } : {}),
          ...(bodyHtml !== undefined
            ? { bodyHtml, bodyPlain, readingMinutes: readingMinutes(bodyPlain) }
            : {}),
          ...(d.isFeatured !== undefined ? { isFeatured: d.isFeatured } : {}),
          ...(d.seoTitle !== undefined ? { seoTitle: d.seoTitle } : {}),
          ...(d.seoDescription !== undefined ? { seoDescription: d.seoDescription } : {}),
          updatedAt: new Date(),
        })
        .where(eq(articles.id, id))
        .returning();
      if (!updated) return c.json({ error: { code: "NOT_FOUND", message: "Artikel tidak ditemukan" } }, 404);
      return c.json({ data: updated });
    }

    const parsed = projectUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { error: { code: "VALIDATION_ERROR", message: "Data proyek tidak valid", details: parsed.error.flatten().fieldErrors } },
        422,
      );
    }
    const d = parsed.data;
    if (d.slug) {
      const [dup] = await db
        .select({ id: projects.id })
        .from(projects)
        .where(and(eq(projects.slug, d.slug), sql`${projects.id} <> ${id}`))
        .limit(1);
      if (dup) return c.json({ error: { code: "DUPLICATE_SLUG", message: "Slug proyek sudah dipakai" } }, 409);
    }
    const descHtml = d.descriptionHtml !== undefined ? (d.descriptionHtml ? sanitizeHtml(d.descriptionHtml) : null) : undefined;

    const [updated] = await db
      .update(projects)
      .set({
        ...(d.categoryId !== undefined ? { categoryId: d.categoryId } : {}),
        ...(d.title !== undefined ? { title: d.title } : {}),
        ...(d.slug !== undefined ? { slug: d.slug } : {}),
        ...(descHtml !== undefined
          ? { descriptionHtml: descHtml, descriptionPlain: derivePlain(descHtml) }
          : {}),
        ...(d.location !== undefined ? { location: d.location } : {}),
        ...(d.year !== undefined ? { year: d.year } : {}),
        ...(d.scope !== undefined ? { scope: d.scope } : {}),
        ...(d.isFeatured !== undefined ? { isFeatured: d.isFeatured } : {}),
        ...(d.seoTitle !== undefined ? { seoTitle: d.seoTitle } : {}),
        ...(d.seoDescription !== undefined ? { seoDescription: d.seoDescription } : {}),
        updatedAt: new Date(),
      })
      .where(eq(projects.id, id))
      .returning();
    if (!updated) return c.json({ error: { code: "NOT_FOUND", message: "Proyek tidak ditemukan" } }, 404);
    return c.json({ data: updated });
  });

  // Status (publish tanpa gate foto / draft / restore)
  router.patch("/:id/status", async (c) => {
    const kind = parseKind(c.req.param("kind") ?? "");
    if (!kind) return c.json({ error: { code: "NOT_FOUND", message: "Resource tidak valid" } }, 404);
    const id = c.req.param("id");
    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      return c.json({ error: { code: "VALIDATION_ERROR", message: "Body JSON tidak valid" } }, 422);
    }
    const parsed = productStatusSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: { code: "VALIDATION_ERROR", message: "Aksi status tidak valid" } }, 422);
    }

    const db = dbPostgres();
    const table = kind === "products" ? products : kind === "articles" ? articles : projects;

    if ("action" in parsed.data && parsed.data.action === "restore") {
      const [restored] = await db
        .update(table)
        .set({ deletedAt: null, updatedAt: new Date() })
        .where(eq(table.id, id))
        .returning();
      if (!restored) return c.json({ error: { code: "NOT_FOUND", message: "Data tidak ditemukan" } }, 404);
      return c.json({ data: restored });
    }

    const nextStatus = (parsed.data as { status: "draft" | "published" }).status;
    if (nextStatus === "published") {
      if (kind === "products") {
        const [row] = await db.select().from(products).where(eq(products.id, id)).limit(1);
        if (!row) return c.json({ error: { code: "NOT_FOUND", message: "Produk tidak ditemukan" } }, 404);
        const [cat] = await db
          .select({ isActive: categories.isActive, deletedAt: categories.deletedAt })
          .from(categories)
          .where(eq(categories.id, row.categoryId))
          .limit(1);
        if (!row.name || !row.slug || !cat?.isActive || cat.deletedAt || !row.shortDescriptionPlain || !row.descriptionPlain) {
          return c.json(
            {
              error: {
                code: "VALIDATION_ERROR",
                message: "Produk belum memenuhi syarat terbit (kategori aktif, ringkasan, dan deskripsi wajib diisi).",
              },
            },
            422,
          );
        }
        const [updated] = await db
          .update(products)
          .set({ status: "published", publishedAt: row.publishedAt ?? new Date(), updatedAt: new Date() })
          .where(eq(products.id, id))
          .returning();
        return c.json({ data: updated });
      }
      if (kind === "articles") {
        const [row] = await db.select().from(articles).where(eq(articles.id, id)).limit(1);
        if (!row) return c.json({ error: { code: "NOT_FOUND", message: "Artikel tidak ditemukan" } }, 404);
        const [cat] = await db
          .select({ isActive: articleCategories.isActive, deletedAt: articleCategories.deletedAt })
          .from(articleCategories)
          .where(eq(articleCategories.id, row.categoryId))
          .limit(1);
        if (!row.title || !row.slug || !cat?.isActive || cat.deletedAt || !row.bodyPlain) {
          return c.json(
            {
              error: {
                code: "VALIDATION_ERROR",
                message: "Artikel belum memenuhi syarat terbit (kategori aktif dan isi artikel wajib diisi).",
              },
            },
            422,
          );
        }
        const [updated] = await db
          .update(articles)
          .set({ status: "published", publishedAt: row.publishedAt ?? new Date(), updatedAt: new Date() })
          .where(eq(articles.id, id))
          .returning();
        return c.json({ data: updated });
      }
      const [row] = await db.select().from(projects).where(eq(projects.id, id)).limit(1);
      if (!row) return c.json({ error: { code: "NOT_FOUND", message: "Proyek tidak ditemukan" } }, 404);
      const [cat] = await db
        .select({ isActive: portfolioCategories.isActive, deletedAt: portfolioCategories.deletedAt })
        .from(portfolioCategories)
        .where(eq(portfolioCategories.id, row.categoryId))
        .limit(1);
      if (!row.title || !row.slug || !cat?.isActive || cat.deletedAt || !row.descriptionPlain) {
        return c.json(
          {
            error: {
              code: "VALIDATION_ERROR",
              message: "Proyek belum memenuhi syarat terbit (kategori aktif dan deskripsi wajib diisi).",
            },
          },
          422,
        );
      }
      const [updated] = await db
        .update(projects)
        .set({ status: "published", publishedAt: row.publishedAt ?? new Date(), updatedAt: new Date() })
        .where(eq(projects.id, id))
        .returning();
      return c.json({ data: updated });
    }

    const [updated] = await db
      .update(table)
      .set({ status: "draft", updatedAt: new Date() })
      .where(eq(table.id, id))
      .returning();
    if (!updated) return c.json({ error: { code: "NOT_FOUND", message: "Data tidak ditemukan" } }, 404);
    return c.json({ data: updated });
  });

  // Delete (soft or force)
  router.delete("/:id", async (c) => {
    const kind = parseKind(c.req.param("kind") ?? "");
    if (!kind) return c.json({ error: { code: "NOT_FOUND", message: "Resource tidak valid" } }, 404);
    const id = c.req.param("id");
    const force = c.req.query("force") === "true";
    if (force) {
      const denied = requirePermission("content:purge", c.get("auth").role);
      if (denied) return denied;
    }
    const db = dbPostgres();
    const table = kind === "products" ? products : kind === "articles" ? articles : projects;

    if (force) {
      await db.transaction(async (tx) => {
        if (kind === "products") await tx.delete(productImages).where(eq(productImages.productId, id));
        if (kind === "projects") await tx.delete(projectImages).where(eq(projectImages.projectId, id));
        await tx.delete(table).where(eq(table.id, id));
      });
      return c.json({ data: { deleted: true } });
    }

    const [trashed] = await db
      .update(table)
      .set({ deletedAt: new Date(), updatedAt: new Date() })
      .where(eq(table.id, id))
      .returning();
    if (!trashed) return c.json({ error: { code: "NOT_FOUND", message: "Data tidak ditemukan" } }, 404);
    return c.json({ data: trashed });
  });

  // --- Gallery sub-routes (khusus products | projects) ---
  router.get("/:id/images", async (c) => {
    const kind = parseKind(c.req.param("kind") ?? "");
    if (kind !== "products" && kind !== "projects") {
      return c.json({ error: { code: "NOT_FOUND", message: "Galeri tidak tersedia untuk resource ini" } }, 404);
    }
    const id = c.req.param("id");
    const db = dbPostgres();

    const rows =
      kind === "products"
        ? await db
            .select({
              id: productImages.id,
              mediaId: productImages.mediaId,
              altText: productImages.altText,
              sortOrder: productImages.sortOrder,
              isPrimary: productImages.isPrimary,
              provider: media.provider,
              publicId: media.publicId,
              version: media.version,
              format: media.format,
            })
            .from(productImages)
            .innerJoin(media, eq(productImages.mediaId, media.id))
            .where(eq(productImages.productId, id))
            .orderBy(asc(productImages.sortOrder))
        : await db
            .select({
              id: projectImages.id,
              mediaId: projectImages.mediaId,
              altText: projectImages.altText,
              sortOrder: projectImages.sortOrder,
              isPrimary: projectImages.isPrimary,
              provider: media.provider,
              publicId: media.publicId,
              version: media.version,
              format: media.format,
            })
            .from(projectImages)
            .innerJoin(media, eq(projectImages.mediaId, media.id))
            .where(eq(projectImages.projectId, id))
            .orderBy(asc(projectImages.sortOrder));

    return c.json({
      data: rows.map((r) => ({
        id: r.id,
        mediaId: r.mediaId,
        altText: r.altText,
        sortOrder: r.sortOrder,
        isPrimary: r.isPrimary,
        thumbUrl: mediaUrl(r, 400),
        url: mediaUrl(r, 800),
      })),
    });
  });

  router.post("/:id/images", async (c) => {
    const kind = parseKind(c.req.param("kind") ?? "");
    if (kind !== "products" && kind !== "projects") {
      return c.json({ error: { code: "NOT_FOUND", message: "Galeri tidak tersedia" } }, 404);
    }
    const id = c.req.param("id");
    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      return c.json({ error: { code: "VALIDATION_ERROR", message: "Body JSON tidak valid" } }, 422);
    }
    const parsed = imageAttachSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { error: { code: "VALIDATION_ERROR", message: "Data gambar tidak valid", details: parsed.error.flatten().fieldErrors } },
        422,
      );
    }

    const db = dbPostgres();
    const imgTable = kind === "products" ? productImages : projectImages;
    const fkCol = kind === "products" ? productImages.productId : projectImages.projectId;

    const existing = await db.select({ id: imgTable.id }).from(imgTable).where(eq(fkCol, id));
    if (existing.length >= 10) {
      return c.json({ error: { code: "VALIDATION_ERROR", message: "Maksimal 10 foto per konten" } }, 422);
    }

    const shouldBePrimary = parsed.data.isPrimary || existing.length === 0;
    const created = await db.transaction(async (tx) => {
      if (shouldBePrimary) {
        await tx.update(imgTable).set({ isPrimary: false }).where(eq(fkCol, id));
      }
      if (kind === "products") {
        const [row] = await tx
          .insert(productImages)
          .values({
            productId: id,
            mediaId: parsed.data.mediaId,
            altText: parsed.data.altText,
            sortOrder: existing.length,
            isPrimary: shouldBePrimary,
          })
          .returning();
        return row;
      }
      const [row] = await tx
        .insert(projectImages)
        .values({
          projectId: id,
          mediaId: parsed.data.mediaId,
          altText: parsed.data.altText,
          sortOrder: existing.length,
          isPrimary: shouldBePrimary,
        })
        .returning();
      return row;
    });

    return c.json({ data: created }, 201);
  });

  // PENTING: /images/reorder HARUS didaftarkan SEBELUM /images/:imageId (04 §4)
  router.patch("/:id/images/reorder", async (c) => {
    const kind = parseKind(c.req.param("kind") ?? "");
    if (kind !== "products" && kind !== "projects") {
      return c.json({ error: { code: "NOT_FOUND", message: "Galeri tidak tersedia" } }, 404);
    }
    const id = c.req.param("id");
    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      return c.json({ error: { code: "VALIDATION_ERROR", message: "Body JSON tidak valid" } }, 422);
    }
    const parsed = imageReorderSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: { code: "VALIDATION_ERROR", message: "Urutan gambar tidak valid" } }, 422);
    }

    const db = dbPostgres();
    const imgTable = kind === "products" ? productImages : projectImages;
    const fkCol = kind === "products" ? productImages.productId : projectImages.projectId;

    await db.transaction(async (tx) => {
      for (let i = 0; i < parsed.data.ids.length; i++) {
        await tx
          .update(imgTable)
          .set({ sortOrder: i })
          .where(and(eq(imgTable.id, parsed.data.ids[i]), eq(fkCol, id)));
      }
    });
    return c.json({ data: { reordered: true } });
  });

  router.patch("/:id/images/:imageId", async (c) => {
    const kind = parseKind(c.req.param("kind") ?? "");
    if (kind !== "products" && kind !== "projects") {
      return c.json({ error: { code: "NOT_FOUND", message: "Galeri tidak tersedia" } }, 404);
    }
    const id = c.req.param("id");
    const imageId = c.req.param("imageId");
    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      return c.json({ error: { code: "VALIDATION_ERROR", message: "Body JSON tidak valid" } }, 422);
    }
    const parsed = imagePatchSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: { code: "VALIDATION_ERROR", message: "Data gambar tidak valid" } }, 422);
    }

    const db = dbPostgres();
    const imgTable = kind === "products" ? productImages : projectImages;
    const fkCol = kind === "products" ? productImages.productId : projectImages.projectId;

    const updated = await db.transaction(async (tx) => {
      if (parsed.data.isPrimary) {
        await tx.update(imgTable).set({ isPrimary: false }).where(eq(fkCol, id));
      }
      const [row] = await tx
        .update(imgTable)
        .set({
          ...(parsed.data.altText !== undefined ? { altText: parsed.data.altText } : {}),
          ...(parsed.data.isPrimary !== undefined ? { isPrimary: parsed.data.isPrimary } : {}),
        })
        .where(and(eq(imgTable.id, imageId), eq(fkCol, id)))
        .returning();
      return row;
    });

    if (!updated) return c.json({ error: { code: "NOT_FOUND", message: "Gambar tidak ditemukan" } }, 404);
    return c.json({ data: updated });
  });

  router.delete("/:id/images/:imageId", async (c) => {
    const kind = parseKind(c.req.param("kind") ?? "");
    if (kind !== "products" && kind !== "projects") {
      return c.json({ error: { code: "NOT_FOUND", message: "Galeri tidak tersedia" } }, 404);
    }
    const id = c.req.param("id");
    const imageId = c.req.param("imageId");
    const db = dbPostgres();
    const imgTable = kind === "products" ? productImages : projectImages;
    const fkCol = kind === "products" ? productImages.productId : projectImages.projectId;

    await db.delete(imgTable).where(and(eq(imgTable.id, imageId), eq(fkCol, id)));
    return c.json({ data: { deleted: true } });
  });

  router.post("/bulk", async (c) => {
    const kind = parseKind(c.req.param("kind") ?? "");
    if (!kind) return c.json({ error: { code: "NOT_FOUND", message: "Tipe konten tidak valid" } }, 404);

    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      return c.json({ error: { code: "VALIDATION_ERROR", message: "Body JSON tidak valid" } }, 422);
    }

    const bulkSchema = z.object({
      ids: z.array(z.string().min(1)).min(1).max(50),
      action: z.enum(["publish", "draft", "trash", "restore", "delete_permanent"]),
    });
    const parsed = bulkSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Payload batch tidak valid",
            details: parsed.error.flatten().fieldErrors,
          },
        },
        422,
      );
    }

    const { ids, action } = parsed.data;
    const db = dbPostgres();
    const table = kind === "products" ? products : kind === "articles" ? articles : projects;
    const now = new Date();

    const affected = await db.transaction(async (tx) => {
      if (action === "delete_permanent") {
        if (kind === "products") await tx.delete(productImages).where(inArray(productImages.productId, ids));
        if (kind === "projects") await tx.delete(projectImages).where(inArray(projectImages.projectId, ids));
        const deleted = await tx
          .delete(table)
          .where(inArray(table.id, ids))
          .returning({ id: table.id });
        return deleted.length;
      }

      if (action === "trash") {
        const updated = await tx
          .update(table)
          .set({ deletedAt: now, updatedAt: now })
          .where(and(inArray(table.id, ids), isNull(table.deletedAt)))
          .returning({ id: table.id });
        return updated.length;
      }

      if (action === "restore") {
        const updated = await tx
          .update(table)
          .set({ deletedAt: null, status: "draft", updatedAt: now })
          .where(and(inArray(table.id, ids), isNotNull(table.deletedAt)))
          .returning({ id: table.id });
        return updated.length;
      }

      const nextStatus = action === "publish" ? "published" : "draft";
      const updated = await tx
        .update(table)
        .set({
          status: nextStatus,
          ...(nextStatus === "published" ? { publishedAt: now } : {}),
          updatedAt: now,
        })
        .where(and(inArray(table.id, ids), isNull(table.deletedAt)))
        .returning({ id: table.id });
      return updated.length;
    });

    return c.json({ data: { affected, action } });
  });

  return router;
}
