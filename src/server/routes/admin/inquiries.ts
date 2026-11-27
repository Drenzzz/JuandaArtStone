import { and, desc, eq, gte, lte, or, sql } from "drizzle-orm";
import { Hono } from "hono";
import { dbPostgres } from "../../../database/drizzle/db";
import { inquiries, products } from "../../../database/drizzle/schema/products";
import { inquiryStatusSchema } from "../../../lib/validations/inquiries.schema";
import type { AdminEnv } from "./core";

export function createAdminInquiriesRouter(): Hono<AdminEnv> {
  const router = new Hono<AdminEnv>();

  router.get("/", async (c) => {
    const status = c.req.query("status");
    const q = c.req.query("q")?.trim();
    const from = c.req.query("from");
    const to = c.req.query("to");
    const page = Math.max(1, Number.parseInt(c.req.query("page") ?? "1", 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(c.req.query("limit") ?? "20", 10) || 20));
    const offset = (page - 1) * limit;

    const conditions = [];
    if (status && ["new", "read", "replied", "archived"].includes(status)) {
      conditions.push(eq(inquiries.status, status as "new" | "read" | "replied" | "archived"));
    }
    if (q) {
      const pattern = `%${q}%`;
      conditions.push(or(sql`${inquiries.name} ILIKE ${pattern}`, sql`${inquiries.phone} ILIKE ${pattern}`)!);
    }
    if (from) {
      const d = new Date(from);
      if (!Number.isNaN(d.getTime())) conditions.push(gte(inquiries.createdAt, d));
    }
    if (to) {
      const d = new Date(to);
      if (!Number.isNaN(d.getTime())) conditions.push(lte(inquiries.createdAt, d));
    }

    const whereExpr = conditions.length > 0 ? and(...conditions) : undefined;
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
          sourcePath: inquiries.sourcePath,
          status: inquiries.status,
          createdAt: inquiries.createdAt,
        })
        .from(inquiries)
        .leftJoin(products, eq(inquiries.productId, products.id))
        .where(whereExpr)
        .orderBy(desc(inquiries.createdAt))
        .limit(limit)
        .offset(offset),
      db.select({ total: sql<number>`count(*)::int` }).from(inquiries).where(whereExpr),
      db
        .select({
          status: inquiries.status,
          count: sql<number>`count(*)::int`,
        })
        .from(inquiries)
        .groupBy(inquiries.status),
    ]);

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
      data: rows,
      counts,
      meta: {
        page,
        limit,
        total,
        hasNext: offset + rows.length < total,
      },
    });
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
