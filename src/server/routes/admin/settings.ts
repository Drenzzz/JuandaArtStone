import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { dbPostgres } from "../../../database/drizzle/db";
import { businessSettings } from "../../../database/drizzle/schema/products";
import { settingsUpdateSchema } from "../../../lib/validations/settings.schema";
import { isValidWhatsappNumber, normalizeWhatsappNumber } from "../../../lib/whatsapp";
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

  return router;
}
