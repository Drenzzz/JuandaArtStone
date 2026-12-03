import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { Hono } from "hono";
import { dbPostgres } from "../../../database/drizzle/db";
import * as authSchema from "../../../database/drizzle/schema/auth";
import { account, session, user } from "../../../database/drizzle/schema/auth";
import {
  articleCategories,
  articles,
  categories,
  inquiries,
  portfolioCategories,
  products,
  projects,
} from "../../../database/drizzle/schema/products";
import { userCreateSchema, userUpdateSchema } from "../../../lib/validations/users.schema";
import { getAuthConfig } from "../../better-auth";
import { getAuth } from "../../better-auth-handler";
import { sendMail } from "../../mailer";
import { getSiteUrl } from "../../../lib/seo";
import { requirePermission, type AuthSession } from "../../permissions";

export type AdminEnv = {
  Variables: {
    auth: AuthSession;
  };
};

export async function requireAdminHonoAuth(c: { req: { raw: Request }; set: (k: "auth", v: AuthSession) => void; json: (b: unknown, s?: number) => Response }, next: () => Promise<void>) {
  try {
    const auth = getAuth({} as never);
    const s = await auth.api.getSession({ headers: c.req.raw.headers });
    if (!s?.user?.id) {
      return c.json({ error: { code: "UNAUTHORIZED", message: "Unauthorized" } }, 401);
    }
    const rawRole = (s.user as { role?: string }).role;
    c.set("auth", {
      userId: s.user.id,
      role: rawRole === "ADMIN" ? "ADMIN" : "STAF",
    });
    return await next();
  } catch {
    return c.json({ error: { code: "UNAUTHORIZED", message: "Unauthorized" } }, 401);
  }
}

export function createAdminCoreRouter(): Hono<AdminEnv> {
  const router = new Hono<AdminEnv>();

  router.get("/ping", (c) => {
    const auth = c.get("auth");
    return c.json({ data: { ok: true, userId: auth.userId, role: auth.role } });
  });

  router.get("/me", async (c) => {
    const auth = c.get("auth");
    const db = dbPostgres();
    const [u] = await db
      .select({ id: user.id, name: user.name, email: user.email, role: user.role })
      .from(user)
      .where(eq(user.id, auth.userId))
      .limit(1);
    if (!u) {
      return c.json({ error: { code: "UNAUTHORIZED", message: "Unauthorized" } }, 401);
    }
    return c.json({ data: u });
  });

  router.get("/stats", async (c) => {
    const db = dbPostgres();
    const [
      [{ count: productCount }],
      [{ count: articleCount }],
      [{ count: projectCount }],
      [{ count: prodDrafts }],
      [{ count: artDrafts }],
      [{ count: projDrafts }],
      [{ count: newInquiries }],
      [{ count: prodCats }],
      [{ count: artCats }],
      [{ count: portCats }],
      recentProducts,
      recentArticles,
      recentProjects,
    ] = await Promise.all([
      db.select({ count: sql<number>`count(*)::int` }).from(products).where(isNull(products.deletedAt)),
      db.select({ count: sql<number>`count(*)::int` }).from(articles).where(isNull(articles.deletedAt)),
      db.select({ count: sql<number>`count(*)::int` }).from(projects).where(isNull(projects.deletedAt)),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(products)
        .where(and(eq(products.status, "draft"), isNull(products.deletedAt))),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(articles)
        .where(and(eq(articles.status, "draft"), isNull(articles.deletedAt))),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(projects)
        .where(and(eq(projects.status, "draft"), isNull(projects.deletedAt))),
      db.select({ count: sql<number>`count(*)::int` }).from(inquiries).where(eq(inquiries.status, "new")),
      db.select({ count: sql<number>`count(*)::int` }).from(categories).where(isNull(categories.deletedAt)),
      db.select({ count: sql<number>`count(*)::int` }).from(articleCategories).where(isNull(articleCategories.deletedAt)),
      db.select({ count: sql<number>`count(*)::int` }).from(portfolioCategories).where(isNull(portfolioCategories.deletedAt)),
      db
        .select({ id: products.id, title: products.name, status: products.status, updatedAt: products.updatedAt })
        .from(products)
        .where(isNull(products.deletedAt))
        .orderBy(desc(products.updatedAt))
        .limit(5),
      db
        .select({ id: articles.id, title: articles.title, status: articles.status, updatedAt: articles.updatedAt })
        .from(articles)
        .where(isNull(articles.deletedAt))
        .orderBy(desc(articles.updatedAt))
        .limit(5),
      db
        .select({ id: projects.id, title: projects.title, status: projects.status, updatedAt: projects.updatedAt })
        .from(projects)
        .where(isNull(projects.deletedAt))
        .orderBy(desc(projects.updatedAt))
        .limit(5),
    ]);

    const recent = [
      ...recentProducts.map((r) => ({ ...r, kind: "products" as const })),
      ...recentArticles.map((r) => ({ ...r, kind: "articles" as const })),
      ...recentProjects.map((r) => ({ ...r, kind: "portfolio" as const })),
    ]
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 5);

    return c.json({
      data: {
        products: productCount,
        articles: articleCount,
        projects: projectCount,
        drafts: prodDrafts + artDrafts + projDrafts,
        newInquiries,
        categories: prodCats + artCats + portCats,
        recent,
      },
    });
  });

  // Manajemen Pengguna (khusus ADMIN)
  router.get("/users", async (c) => {
    const auth = c.get("auth");
    const denied = requirePermission("user:manage", auth.role);
    if (denied) return denied;

    const db = dbPostgres();
    const rows = await db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      })
      .from(user)
      .orderBy(desc(user.createdAt));

    return c.json({ data: rows });
  });

  router.post("/users", async (c) => {
    const auth = c.get("auth");
    const denied = requirePermission("user:manage", auth.role);
    if (denied) return denied;

    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      return c.json({ error: { code: "VALIDATION_ERROR", message: "Body JSON tidak valid" } }, 422);
    }

    const parsed = userCreateSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Data pengguna tidak valid",
            details: parsed.error.flatten().fieldErrors,
          },
        },
        422,
      );
    }

    const db = dbPostgres();
    const [existing] = await db
      .select({ id: user.id })
      .from(user)
      .where(eq(user.email, parsed.data.email))
      .limit(1);
    if (existing) {
      return c.json({ error: { code: "CONFLICT", message: "Email sudah terdaftar" } }, 409);
    }

    const ba = betterAuth({
      ...getAuthConfig(),
      database: drizzleAdapter(db as never, { provider: "pg", schema: authSchema }),
    });
    const ctx = await ba.$context;
    const passwordHash = await ctx.password.hash(parsed.data.password);
    const now = new Date();
    const userId = crypto.randomUUID();

    const created = await db.transaction(async (tx) => {
      const [u] = await tx
        .insert(user)
        .values({
          id: userId,
          name: parsed.data.name,
          email: parsed.data.email,
          emailVerified: true,
          role: parsed.data.role,
          createdAt: now,
          updatedAt: now,
        })
        .returning({ id: user.id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt });

      await tx.insert(account).values({
        id: crypto.randomUUID(),
        accountId: userId,
        providerId: "credential",
        userId,
        password: passwordHash,
        createdAt: now,
        updatedAt: now,
      });
      return u;
    });

    void sendMail({
      to: created.email,
      subject: "Akun Staf Juanda Art Stone Aktif",
      text: `Halo ${created.name},\n\nAkun staf Anda telah dibuat untuk panel admin Juanda Art Stone.\nSilakan masuk melalui: ${getSiteUrl()}/admin/login\n\nGunakan kata sandi yang diberikan oleh Admin atau klik Lupa kata sandi untuk mengatur ulang.`,
    }).catch(() => {});

    return c.json({ data: created }, 201);
  });

  router.patch("/users/:id", async (c) => {
    const auth = c.get("auth");
    const denied = requirePermission("user:manage", auth.role);
    if (denied) return denied;

    const targetId = c.req.param("id");
    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      return c.json({ error: { code: "VALIDATION_ERROR", message: "Body JSON tidak valid" } }, 422);
    }

    const parsed = userUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Data tidak valid",
            details: parsed.error.flatten().fieldErrors,
          },
        },
        422,
      );
    }

    if (targetId === auth.userId && parsed.data.role && parsed.data.role !== "ADMIN") {
      return c.json({ error: { code: "CONFLICT", message: "Tidak dapat menurunkan peran akun sendiri" } }, 409);
    }

    const db = dbPostgres();
    const [updated] = await db
      .update(user)
      .set({
        ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
        ...(parsed.data.role !== undefined ? { role: parsed.data.role } : {}),
        updatedAt: new Date(),
      })
      .where(eq(user.id, targetId))
      .returning({ id: user.id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt });

    if (!updated) {
      return c.json({ error: { code: "NOT_FOUND", message: "Pengguna tidak ditemukan" } }, 404);
    }
    return c.json({ data: updated });
  });

  router.delete("/users/:id", async (c) => {
    const auth = c.get("auth");
    const denied = requirePermission("user:manage", auth.role);
    if (denied) return denied;

    const targetId = c.req.param("id");
    if (targetId === auth.userId) {
      return c.json({ error: { code: "CONFLICT", message: "Tidak dapat menghapus akun sendiri" } }, 409);
    }

    const db = dbPostgres();
    await db.transaction(async (tx) => {
      await tx.delete(session).where(eq(session.userId, targetId));
      await tx.delete(account).where(eq(account.userId, targetId));
      await tx.delete(user).where(eq(user.id, targetId));
    });
    return c.json({ data: { deleted: true } });
  });

  return router;
}
