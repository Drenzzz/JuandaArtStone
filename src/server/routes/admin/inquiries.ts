import { and, asc, desc, eq, gte, inArray, lte, or, sql } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { dbPostgres } from "../../../database/drizzle/db";
import { inquiries, media, productImages, products } from "../../../database/drizzle/schema/products";
import { mediaUrl } from "../../../lib/cdn";
import { inquiryReplyEmailSchema, inquiryStatusSchema } from "../../../lib/validations/inquiries.schema";
import { sendMail } from "../../mailer";
import type { AdminEnv } from "./core";

export function createAdminInquiriesRouter(): Hono<AdminEnv> {
  const router = new Hono<AdminEnv>();

  router.get("/", async (c) => {
    const status = c.req.query("status");
    const q = c.req.query("q")?.trim();
    const from = c.req.query("from");
    const to = c.req.query("to");
    const sort = c.req.query("sort") === "oldest" ? "oldest" : "newest";
    const page = Math.max(1, Number.parseInt(c.req.query("page") ?? "1", 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(c.req.query("limit") ?? "20", 10) || 20));
    const offset = (page - 1) * limit;

    const nonStatusConditions = [];
    if (q) {
      const pattern = `%${q}%`;
      nonStatusConditions.push(
        or(
          sql`${inquiries.name} ILIKE ${pattern}`,
          sql`${inquiries.phone} ILIKE ${pattern}`,
          sql`${inquiries.email} ILIKE ${pattern}`,
          sql`${inquiries.message} ILIKE ${pattern}`,
        )!,
      );
    }
    if (from) {
      const d = new Date(from);
      if (!Number.isNaN(d.getTime())) nonStatusConditions.push(gte(inquiries.createdAt, d));
    }
    if (to) {
      const d = new Date(to);
      if (!Number.isNaN(d.getTime())) nonStatusConditions.push(lte(inquiries.createdAt, d));
    }

    const conditions = [...nonStatusConditions];
    if (status && ["new", "read", "replied", "archived"].includes(status)) {
      conditions.push(eq(inquiries.status, status as "new" | "read" | "replied" | "archived"));
    }

    const whereExpr = conditions.length > 0 ? and(...conditions) : undefined;
    const countWhereExpr = nonStatusConditions.length > 0 ? and(...nonStatusConditions) : undefined;
    const db = dbPostgres();

    const [rows, [{ total }], groupedCounts] = await Promise.all([
      db
        .select({
          id: inquiries.id,
          name: inquiries.name,
          phone: inquiries.phone,
          email: inquiries.email,
          message: inquiries.message,
          productId: inquiries.productId,
          productName: products.name,
          productSlug: products.slug,
          sourcePath: inquiries.sourcePath,
          status: inquiries.status,
          createdAt: inquiries.createdAt,
        })
        .from(inquiries)
        .leftJoin(products, eq(inquiries.productId, products.id))
        .where(whereExpr)
        .orderBy(sort === "oldest" ? asc(inquiries.createdAt) : desc(inquiries.createdAt))
        .limit(limit)
        .offset(offset),
      db.select({ total: sql<number>`count(*)::int` }).from(inquiries).where(whereExpr),
      db
        .select({
          status: inquiries.status,
          count: sql<number>`count(*)::int`,
        })
        .from(inquiries)
        .where(countWhereExpr)
        .groupBy(inquiries.status),
    ]);

    const productIds = Array.from(
      new Set(rows.map((r) => r.productId).filter((id): id is string => Boolean(id))),
    );
    const thumbMap = new Map<string, string>();
    if (productIds.length > 0) {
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
        .where(inArray(productImages.productId, productIds))
        .orderBy(desc(productImages.isPrimary), asc(productImages.sortOrder));
      for (const im of imgs) {
        if (!thumbMap.has(im.productId)) {
          thumbMap.set(im.productId, mediaUrl(im, 400));
        }
      }
    }

    const counts: Record<"new" | "read" | "replied" | "archived" | "all", number> = {
      new: 0,
      read: 0,
      replied: 0,
      archived: 0,
      all: 0,
    };
    for (const row of groupedCounts) {
      counts[row.status] = row.count;
      counts.all += row.count;
    }

    return c.json({
      data: rows.map((r) => ({
        ...r,
        productThumbUrl: r.productId ? (thumbMap.get(r.productId) ?? null) : null,
      })),
      counts,
      meta: {
        page,
        limit,
        total,
        hasNext: offset + rows.length < total,
      },
    });
  });

  router.post("/bulk", async (c) => {
    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      return c.json({ error: { code: "VALIDATION_ERROR", message: "Body JSON tidak valid" } }, 422);
    }

    const bulkSchema = z.object({
      ids: z.array(z.string().min(1)).min(1).max(50),
      action: z.enum(["read", "replied", "archived", "delete"]),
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
    const affected = await db.transaction(async (tx) => {
      if (action === "delete") {
        const deleted = await tx
          .delete(inquiries)
          .where(inArray(inquiries.id, ids))
          .returning({ id: inquiries.id });
        return deleted.length;
      }
      const updated = await tx
        .update(inquiries)
        .set({ status: action })
        .where(inArray(inquiries.id, ids))
        .returning({ id: inquiries.id });
      return updated.length;
    });

    return c.json({ data: { affected, action } });
  });

  router.patch("/:id/status", async (c) => {
    const id = c.req.param("id");
    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      return c.json({ error: { code: "VALIDATION_ERROR", message: "Body JSON tidak valid" } }, 422);
    }
    const parsed = inquiryStatusSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Status inquiry tidak valid",
            details: parsed.error.flatten().fieldErrors,
          },
        },
        422,
      );
    }

    const db = dbPostgres();
    const [updated] = await db
      .update(inquiries)
      .set({ status: parsed.data.status })
      .where(eq(inquiries.id, id))
      .returning();

    if (!updated) {
      return c.json({ error: { code: "NOT_FOUND", message: "Inquiry tidak ditemukan" } }, 404);
    }
    return c.json({ data: updated });
  });

  router.post("/:id/reply-email", async (c) => {
    const id = c.req.param("id");
    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      return c.json({ error: { code: "VALIDATION_ERROR", message: "Body JSON tidak valid" } }, 422);
    }
    const parsed = inquiryReplyEmailSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Subjek dan pesan balasan tidak valid",
            details: parsed.error.flatten().fieldErrors,
          },
        },
        422,
      );
    }

    const db = dbPostgres();
    const [row] = await db.select().from(inquiries).where(eq(inquiries.id, id)).limit(1);
    if (!row) {
      return c.json({ error: { code: "NOT_FOUND", message: "Inquiry tidak ditemukan" } }, 404);
    }
    if (!row.email) {
      return c.json(
        { error: { code: "VALIDATION_ERROR", message: "Pengirim tidak mencantumkan alamat email" } },
        422,
      );
    }

    try {
      await sendMail({
        to: row.email,
        subject: parsed.data.subject,
        text: parsed.data.message,
      });
    } catch {
      return c.json({ error: { code: "INTERNAL_ERROR", message: "Gagal mengirim email balasan" } }, 502);
    }

    const [updated] = await db
      .update(inquiries)
      .set({ status: "replied" })
      .where(eq(inquiries.id, id))
      .returning();

    return c.json({ data: updated });
  });

  router.delete("/:id", async (c) => {
    const id = c.req.param("id");
    const db = dbPostgres();
    const [deleted] = await db.delete(inquiries).where(eq(inquiries.id, id)).returning({ id: inquiries.id });
    if (!deleted) {
      return c.json({ error: { code: "NOT_FOUND", message: "Inquiry tidak ditemukan" } }, 404);
    }
    return c.json({ data: { deleted: true } });
  });

  return router;
}
