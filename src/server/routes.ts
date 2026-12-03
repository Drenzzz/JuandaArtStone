import { enhance, type RuntimeAdapter, type UniversalHandler } from "@universal-middleware/core";
import { and, eq, isNull } from "drizzle-orm";
import { dbPostgres } from "../database/drizzle/db";
import { inquiries, products } from "../database/drizzle/schema/products";
import { inquiryCreateSchema } from "../lib/validations/inquiries.schema";
import { csrfCookieHeader, csrfTokenFromRequest, newCsrfToken } from "./csrf";
import { checkRateLimit, ipHash } from "./rate-limit";
import { sendMail } from "./mailer";
import { getSiteUrl } from "../lib/seo";

const MIN_SUBMIT_MS = 3000;

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function err(code: string, message: string, status: number, details?: unknown): Response {
  return json({ error: { code, message, ...(details ? { details } : {}) } }, status);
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
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    };
    if (!token) {
      token = newCsrfToken();
      headers["Set-Cookie"] = csrfCookieHeader(token);
    }
    return new Response(JSON.stringify({ data: { token } }), { status: 200, headers });
  },
  { name: "juanda:csrf", path: "/api/v1/csrf", method: "GET", immutable: false },
);

export const createInquiryHandler: UniversalHandler = enhance(
  async (request, _context, _runtime) => {
    // Defense-in-depth CSRF check (selain middleware global csrfMiddleware)
    const cookieToken = csrfTokenFromRequest(request);
    const headerToken = request.headers.get("x-csrf-token");
    if (!cookieToken || !headerToken || cookieToken !== headerToken) {
      return err("CSRF_FAILED", "CSRF token tidak valid", 403);
    }

    // Rate limit 3 kiriman per 10 menit per ip_hash (05 §6)
    const salt = process.env.INQUIRY_SALT ?? "dev-salt";
    const hash = ipHash(request, salt);
    if (!checkRateLimit(hash)) {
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
      return err("VALIDATION_ERROR", "Data tidak valid", 422, parsed.error.flatten().fieldErrors);
    }
    const d = parsed.data;
    if (d.honeypot) {
      return err("VALIDATION_ERROR", "Spam terdeteksi", 422, { honeypot: ["Invalid"] });
    }
    if (typeof d.formLoadedAt === "number" && Date.now() - d.formLoadedAt < MIN_SUBMIT_MS) {
      return err("VALIDATION_ERROR", "Pengiriman terlalu cepat", 422, {
        formLoadedAt: ["Minimal 3 detik sejak form dimuat"],
      });
    }

    try {
      const db = dbPostgres();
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

      const notifyTo = process.env.INQUIRY_NOTIFY_EMAIL?.trim() || "info@juandaartstone.com";
      void sendMail({
        to: notifyTo,
        subject: `Pertanyaan Baru dari ${d.name} - Juanda Art Stone`,
        text: [
          `Nama: ${d.name}`,
          `Telepon/WA: ${d.phone}`,
          ...(d.email ? [`Email: ${d.email}`] : []),
          `Halaman asal: ${d.sourcePath}`,
          "",
          "Pesan:",
          d.message,
          "",
          `Buka panel admin: ${getSiteUrl()}/admin/inquiries`,
        ].join("\n"),
      }).catch(() => {});

      return json({ data: row }, 201);
    } catch {
      return err("INTERNAL_ERROR", "Gagal menyimpan pertanyaan", 500);
    }
  },
  { name: "juanda:create-inquiry", path: "/api/v1/inquiries", method: "POST", immutable: false },
);

export function envCheck(): boolean {
  return Boolean(dbPostgres());
}
export type { RuntimeAdapter };
