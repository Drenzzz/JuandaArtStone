import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { dbPostgres } from "../../../database/drizzle/db";
import { user } from "../../../database/drizzle/schema/auth";
import { businessSettings } from "../../../database/drizzle/schema/products";
import { settingsUpdateSchema } from "../../../lib/validations/settings.schema";
import { isValidWhatsappNumber, normalizeWhatsappNumber } from "../../../lib/whatsapp";
import { sendMail } from "../../mailer";
import { requirePermission } from "../../permissions";
import type { AdminEnv } from "./core";

export function createAdminSettingsRouter(): Hono<AdminEnv> {
  const router = new Hono<AdminEnv>();

  router.get("/", async (c) => {
    const db = dbPostgres();
    const [row] = await db.select().from(businessSettings).where(eq(businessSettings.id, 1)).limit(1);
    return c.json({
      data: row ?? {
        id: 1,
        siteName: "Juanda Art Stone",
        businessName: "Juanda Art Stone",
        whatsappNumber: "",
        whatsappMessage: "",
        address: "",
        mapsUrl: "",
        openingHours: "",
        description: "",
        logoMediaId: null,
        faviconMediaId: null,
        socialLinks: {},
      },
    });
  });

  router.patch("/", async (c) => {
    const denied = requirePermission("settings:write", c.get("auth").role);
    if (denied) return denied;
    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      return c.json({ error: { code: "VALIDATION_ERROR", message: "Body JSON tidak valid" } }, 422);
    }
    const parsed = settingsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Pengaturan tidak valid",
            details: parsed.error.flatten().fieldErrors,
          },
        },
        422,
      );
    }

    const rawWa = (parsed.data.whatsappNumber ?? "").trim();
    const normalizedWa = rawWa ? normalizeWhatsappNumber(rawWa) : "";
    if (rawWa && !isValidWhatsappNumber(normalizedWa)) {
      return c.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Nomor WhatsApp tidak valid (gunakan format 08xx atau 628xx)",
            details: { whatsappNumber: ["Format nomor WhatsApp tidak valid"] },
          },
        },
        422,
      );
    }

    const db = dbPostgres();
    const values = {
      id: 1,
      siteName: parsed.data.siteName.trim(),
      businessName: parsed.data.businessName.trim(),
      whatsappNumber: normalizedWa,
      whatsappMessage: parsed.data.whatsappMessage?.trim() || null,
      address: parsed.data.address?.trim() || null,
      mapsUrl: parsed.data.mapsUrl?.trim() || null,
      openingHours: parsed.data.openingHours?.trim() || null,
      description: parsed.data.description?.trim() || null,
      logoMediaId: parsed.data.logoMediaId ?? null,
      faviconMediaId: parsed.data.faviconMediaId ?? null,
      socialLinks: parsed.data.socialLinks ?? {},
      updatedAt: new Date(),
    };

    const [updated] = await db
      .insert(businessSettings)
      .values(values)
      .onConflictDoUpdate({ target: businessSettings.id, set: values })
      .returning();

    return c.json({ data: updated });
  });

  router.post("/test-email", async (c) => {
    const auth = c.get("auth");
    const denied = requirePermission("settings:write", auth.role);
    if (denied) return denied;

    const db = dbPostgres();
    const [u] = await db
      .select({ email: user.email, name: user.name })
      .from(user)
      .where(eq(user.id, auth.userId))
      .limit(1);
    if (!u?.email) {
      return c.json({ error: { code: "NOT_FOUND", message: "Email admin tidak ditemukan" } }, 404);
    }

    try {
      await sendMail({
        to: u.email,
        subject: "Tes Pengiriman Email - Juanda Art Stone",
        text: `Halo ${u.name ?? "Admin"},\n\nKonfigurasi pengiriman email Juanda Art Stone berhasil dan siap digunakan.`,
      });
    } catch {
      return c.json({ error: { code: "INTERNAL_ERROR", message: "Gagal mengirim email uji" } }, 502);
    }

    return c.json({ data: { sentTo: u.email } });
  });

  return router;
}
