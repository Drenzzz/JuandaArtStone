import { enhance, type RuntimeAdapter, type UniversalHandler } from "@universal-middleware/core";
import { and, eq, isNull } from "drizzle-orm";
import { dbPostgres } from "../database/drizzle/db";
import { products } from "../database/drizzle/schema/products";
import { inquiries, businessSettings } from "../database/drizzle/schema/products";
import { inquiryCreateSchema } from "../lib/validations/inquiries.schema";
import { csrfTokenFromRequest, newCsrfToken } from "./csrf";
import { ipHash } from "./rate-limit";

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
function err(code: string, message: string, status: number): Response {
  return json({ error: { code, message } }, status);
}

export const healthHandler: UniversalHandler = enhance(
  async (_request, _context, _runtime) => {
    try {
      const db = dbPostgres();
      await db
        .select({ slug: products.slug })
        .from(products)
        .where(and(eq(products.status, "published"), isNull(products.deletedAt)))
        .limit(1);
      return json({ status: "ok" });
    } catch {
      return err("INTERNAL_ERROR", "Database tidak dapat dijangkau", 500);
    }
  },
  { name: "juanda:health", path: "/api/v1/health", method: "GET", immutable: false },
);

export const csrfHandler: UniversalHandler = enhance(
  async (request, _context, _runtime) => {
    let token = csrfTokenFromRequest(request);
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (!token) {
      token = newCsrfToken();
      headers["Set-Cookie"] = `csrf_token=${encodeURIComponent(token)}; Path=/; SameSite=Lax`;
    }
    return new Response(JSON.stringify({ data: { token } }), { status: 200, headers });
  },
  { name: "juanda:csrf", path: "/api/v1/csrf", method: "GET", immutable: false },
);

export const createInquiryHandler: UniversalHandler = enhance(
  async (request, _context, _runtime) => {
    // CSRF check untuk form publik
    const cookieToken = csrfTokenFromRequest(request);
    const headerToken = request.headers.get("x-csrf-token");
    if (!cookieToken || !headerToken || cookieToken !== headerToken) {
      return err("CSRF_FAILED", "CSRF token tidak valid", 403);
    }
    // Rate limit
    const salt = process.env.INQUIRY_SALT ?? "dev-salt";
    const hash = ipHash(request, salt);
    const db = dbPostgres();
    const recent = await db
      .select({ id: inquiries.id })
      .from(inquiries)
      .where(eq(inquiries.ipHash, hash));
    if (recent.length >= 3) {
      return err("RATE_LIMITED", "Terlalu banyak pengiriman. Coba lagi nanti.", 429);
    }
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return err("VALIDATION_ERROR", "Body JSON tidak valid", 422);
    }
    const parsed = inquiryCreateSchema.safeParse(body);
    if (!parsed.success) {
      return json({ error: { code: "VALIDATION_ERROR", message: "Data tidak valid" } }, 422);
    }
    const d = parsed.data;
    if (d.honeypot) return err("VALIDATION_ERROR", "Spam terdeteksi", 422);
    const [row] = await db
      .insert(inquiries)
      .values({
        name: d.name,
        phone: d.phone,
        email: d.email || null,
        message: d.message,
        productId: d.productId ?? null,
        sourcePath: d.sourcePath,
        status: "new",
        ipHash: hash,
      })
      .returning();
    const [settings] = await db.select().from(businessSettings).limit(1);
    void settings;
    return json({ data: row }, 201);
  },
  { name: "juanda:create-inquiry", path: "/api/v1/inquiries", method: "POST", immutable: false },
);

export function envCheck(): boolean {
  return Boolean(dbPostgres());
}
export type { RuntimeAdapter };
