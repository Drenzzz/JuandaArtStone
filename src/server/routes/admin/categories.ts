import { and, asc, eq, isNotNull, isNull, sql } from "drizzle-orm";
import { Hono } from "hono";
import { dbPostgres } from "../../../database/drizzle/db";
import {
  articleCategories,
  articles,
  categories,
  portfolioCategories,
  products,
  projects,
} from "../../../database/drizzle/schema/products";
import { derivePlain, sanitizeHtml } from "../../../lib/html";
import {
  categoryCreateSchema,
  categoryKindSchema,
  categoryUpdateSchema,
} from "../../../lib/validations/categories.schema";
import { requirePermission } from "../../permissions";
import type { AdminEnv } from "./core";

function resolveCategoryTable(kind: "products" | "articles" | "portfolio") {
  if (kind === "products") return { table: categories, contentTable: products };
  if (kind === "articles") return { table: articleCategories, contentTable: articles };
  return { table: portfolioCategories, contentTable: projects };
}

export function createAdminCategoriesRouter(): Hono<AdminEnv> {
  const router = new Hono<AdminEnv>();

  router.get("/:kind", async (c) => {
    const parsedKind = categoryKindSchema.safeParse(c.req.param("kind"));
    if (!parsedKind.success) {
      return c.json({ error: { code: "NOT_FOUND", message: "Jenis kategori tidak valid" } }, 404);
    }
    const { table } = resolveCategoryTable(parsedKind.data);
    const trashed = c.req.query("trash") === "trashed";
    const db = dbPostgres();
    const rows = await db
      .select()
      .from(table)
      .where(trashed ? isNotNull(table.deletedAt) : isNull(table.deletedAt))
      .orderBy(asc(table.sortOrder), asc(table.name));
    return c.json({ data: rows });
  });

  router.post("/:kind", async (c) => {
    const parsedKind = categoryKindSchema.safeParse(c.req.param("kind"));
    if (!parsedKind.success) {
      return c.json({ error: { code: "NOT_FOUND", message: "Jenis kategori tidak valid" } }, 404);
    }
    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      return c.json({ error: { code: "VALIDATION_ERROR", message: "Body JSON tidak valid" } }, 422);
    }
    const parsed = categoryCreateSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Data kategori tidak valid",
            details: parsed.error.flatten().fieldErrors,
          },
        },
        422,
      );
    }

    const { table } = resolveCategoryTable(parsedKind.data);
    const db = dbPostgres();
    const [dup] = await db
      .select({ id: table.id })
      .from(table)
      .where(eq(table.slug, parsed.data.slug.toLowerCase()))
      .limit(1);
    if (dup) {
      return c.json({ error: { code: "DUPLICATE_SLUG", message: "Slug kategori sudah digunakan" } }, 409);
    }

    const descHtml = parsed.data.descriptionHtml ? sanitizeHtml(parsed.data.descriptionHtml) : null;
    const descPlain = derivePlain(descHtml);

    const [created] = await db
      .insert(table)
      .values({
        name: parsed.data.name,
        slug: parsed.data.slug.toLowerCase(),
        descriptionHtml: descHtml,
        descriptionPlain: descPlain,
        sortOrder: parsed.data.sortOrder,
        isActive: parsed.data.isActive,
      })
      .returning();

    return c.json({ data: created }, 201);
  });

  router.patch("/:kind/:id", async (c) => {
    const parsedKind = categoryKindSchema.safeParse(c.req.param("kind"));
    if (!parsedKind.success) {
      return c.json({ error: { code: "NOT_FOUND", message: "Jenis kategori tidak valid" } }, 404);
    }
    const id = c.req.param("id");
    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      return c.json({ error: { code: "VALIDATION_ERROR", message: "Body JSON tidak valid" } }, 422);
    }
    const parsed = categoryUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Data kategori tidak valid",
            details: parsed.error.flatten().fieldErrors,
          },
        },
        422,
      );
    }

    const { table } = resolveCategoryTable(parsedKind.data);
    const db = dbPostgres();
    if (parsed.data.slug) {
      const [dup] = await db
        .select({ id: table.id })
        .from(table)
        .where(and(eq(table.slug, parsed.data.slug.toLowerCase()), sql`${table.id} <> ${id}`))
        .limit(1);
      if (dup) {
        return c.json({ error: { code: "DUPLICATE_SLUG", message: "Slug kategori sudah digunakan" } }, 409);
      }
    }

    const descHtml =
      parsed.data.descriptionHtml !== undefined
        ? parsed.data.descriptionHtml
          ? sanitizeHtml(parsed.data.descriptionHtml)
          : null
        : undefined;

    const [updated] = await db
      .update(table)
      .set({
        ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
        ...(parsed.data.slug !== undefined ? { slug: parsed.data.slug.toLowerCase() } : {}),
        ...(descHtml !== undefined
          ? { descriptionHtml: descHtml, descriptionPlain: derivePlain(descHtml) }
          : {}),
        ...(parsed.data.sortOrder !== undefined ? { sortOrder: parsed.data.sortOrder } : {}),
        ...(parsed.data.isActive !== undefined ? { isActive: parsed.data.isActive } : {}),
        updatedAt: new Date(),
      })
      .where(eq(table.id, id))
      .returning();

    if (!updated) {
      return c.json({ error: { code: "NOT_FOUND", message: "Kategori tidak ditemukan" } }, 404);
    }
    return c.json({ data: updated });
  });

  router.patch("/:kind/:id/restore", async (c) => {
    const parsedKind = categoryKindSchema.safeParse(c.req.param("kind"));
    if (!parsedKind.success) {
      return c.json({ error: { code: "NOT_FOUND", message: "Jenis kategori tidak valid" } }, 404);
    }
    const id = c.req.param("id");
    const { table } = resolveCategoryTable(parsedKind.data);
    const db = dbPostgres();
    const [restored] = await db
      .update(table)
      .set({ deletedAt: null, updatedAt: new Date() })
      .where(eq(table.id, id))
      .returning();
    if (!restored) {
      return c.json({ error: { code: "NOT_FOUND", message: "Kategori tidak ditemukan" } }, 404);
    }
    return c.json({ data: restored });
  });

  router.delete("/:kind/:id", async (c) => {
    const parsedKind = categoryKindSchema.safeParse(c.req.param("kind"));
    if (!parsedKind.success) {
      return c.json({ error: { code: "NOT_FOUND", message: "Jenis kategori tidak valid" } }, 404);
    }
    const id = c.req.param("id");
    const force = c.req.query("force") === "true";
    if (force) {
      const denied = requirePermission("category:purge", c.get("auth").role);
      if (denied) return denied;
    }
    const { table, contentTable } = resolveCategoryTable(parsedKind.data);
    const db = dbPostgres();

    if (force) {
      const [{ refCount }] = await db
        .select({ refCount: sql<number>`count(*)::int` })
        .from(contentTable)
        .where(eq(contentTable.categoryId, id));
      if (refCount > 0) {
        return c.json(
          {
            error: {
              code: "CONFLICT",
              message: "Kategori masih digunakan oleh konten dan tidak dapat dihapus permanen",
            },
          },
          409,
        );
      }
      await db.delete(table).where(eq(table.id, id));
      return c.json({ data: { deleted: true } });
    }

    const [trashed] = await db
      .update(table)
      .set({ deletedAt: new Date(), updatedAt: new Date() })
      .where(eq(table.id, id))
      .returning();
    if (!trashed) {
      return c.json({ error: { code: "NOT_FOUND", message: "Kategori tidak ditemukan" } }, 404);
    }
    return c.json({ data: trashed });
  });

  return router;
}
