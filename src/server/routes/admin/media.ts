import { eq, or, sql } from "drizzle-orm";
import { Hono } from "hono";
import { dbPostgres } from "../../../database/drizzle/db";
import {
  articleCategories,
  articles,
  businessSettings,
  categories,
  media,
  portfolioCategories,
  productImages,
  projectImages,
} from "../../../database/drizzle/schema/products";
import { mediaUrl } from "../../../lib/cdn";
import { mediaCreateSchema } from "../../../lib/validations/media.schema";
import { signCloudinaryParams } from "../../cloudinary-sign";
import { requirePermission } from "../../permissions";
import type { AdminEnv } from "./core";

function mediaWithUrls(row: typeof media.$inferSelect) {
  const asset = {
    provider: row.provider,
    publicId: row.publicId,
    version: row.version,
    format: row.format,
    width: row.width,
    height: row.height,
  };
  return {
    ...row,
    thumbUrl: mediaUrl(asset, 400),
    url: mediaUrl(asset, 800),
  };
}

export function createAdminUploadsRouter(): Hono<AdminEnv> {
  const router = new Hono<AdminEnv>();

  router.post("/sign", (c) => {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
    const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
    const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
    const folder = process.env.CLOUDINARY_UPLOAD_FOLDER?.trim() || "juanda";

    if (!cloudName || !apiKey || !apiSecret || cloudName === "your-cloud-name") {
      return c.json(
        {
          error: {
            code: "INTERNAL_ERROR",
            message: "Konfigurasi Cloudinary di .env belum diisi.",
          },
        },
        500,
      );
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const allowedFormats = "jpg,png,webp";
    const signature = signCloudinaryParams(
      { allowed_formats: allowedFormats, folder, timestamp },
      apiSecret,
    );

    return c.json({
      data: {
        cloudName,
        apiKey,
        timestamp,
        signature,
        folder,
        allowed_formats: allowedFormats,
        max_file_size: 8 * 1024 * 1024,
        uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      },
    });
  });

  return router;
}

export function createAdminMediaRouter(): Hono<AdminEnv> {
  const router = new Hono<AdminEnv>();

  router.get("/:id", async (c) => {
    const id = c.req.param("id");
    const db = dbPostgres();
    const [row] = await db.select().from(media).where(eq(media.id, id)).limit(1);
    if (!row) {
      return c.json({ error: { code: "NOT_FOUND", message: "Media tidak ditemukan" } }, 404);
    }
    return c.json({ data: mediaWithUrls(row) });
  });

  router.post("/", async (c) => {
    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      return c.json({ error: { code: "VALIDATION_ERROR", message: "Body JSON tidak valid" } }, 422);
    }

    const parsed = mediaCreateSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Metadata media tidak valid",
            details: parsed.error.flatten().fieldErrors,
          },
        },
        422,
      );
    }

    const db = dbPostgres();
    const [created] = await db
      .insert(media)
      .values({
        provider: "cloudinary",
        publicId: parsed.data.publicId,
        version: parsed.data.version,
        format: parsed.data.format,
        width: parsed.data.width,
        height: parsed.data.height,
        bytes: parsed.data.bytes,
      })
      .returning();

    return c.json({ data: mediaWithUrls(created) }, 201);
  });

  router.delete("/:id", async (c) => {
    const denied = requirePermission("media:delete", c.get("auth").role);
    if (denied) return denied;
    const id = c.req.param("id");
    const db = dbPostgres();

    const [row] = await db.select().from(media).where(eq(media.id, id)).limit(1);
    if (!row) {
      return c.json({ error: { code: "NOT_FOUND", message: "Media tidak ditemukan" } }, 404);
    }

    // Cek seluruh 7 referensi FK sebelum menghapus media (03 §8, 04 §6)
    const [
      [{ count: prodImgRef }],
      [{ count: projImgRef }],
      [{ count: artRef }],
      [{ count: catRef }],
      [{ count: artCatRef }],
      [{ count: portCatRef }],
      [{ count: settingsRef }],
    ] = await Promise.all([
      db.select({ count: sql<number>`count(*)::int` }).from(productImages).where(eq(productImages.mediaId, id)),
      db.select({ count: sql<number>`count(*)::int` }).from(projectImages).where(eq(projectImages.mediaId, id)),
      db.select({ count: sql<number>`count(*)::int` }).from(articles).where(eq(articles.coverMediaId, id)),
      db.select({ count: sql<number>`count(*)::int` }).from(categories).where(eq(categories.imageMediaId, id)),
      db.select({ count: sql<number>`count(*)::int` }).from(articleCategories).where(eq(articleCategories.imageMediaId, id)),
      db.select({ count: sql<number>`count(*)::int` }).from(portfolioCategories).where(eq(portfolioCategories.imageMediaId, id)),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(businessSettings)
        .where(or(eq(businessSettings.logoMediaId, id), eq(businessSettings.faviconMediaId, id))),
    ]);

    if (prodImgRef + projImgRef + artRef + catRef + artCatRef + portCatRef + settingsRef > 0) {
      return c.json(
        {
          error: {
            code: "CONFLICT",
            message: "Media masih direferensikan oleh konten atau pengaturan",
          },
        },
        409,
      );
    }

    if (row.provider === "cloudinary") {
      const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
      const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
      const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
      if (cloudName && apiKey && apiSecret && cloudName !== "your-cloud-name") {
        const timestamp = Math.floor(Date.now() / 1000);
        const signature = signCloudinaryParams({ public_id: row.publicId, timestamp }, apiSecret);
        const form = new URLSearchParams({
          public_id: row.publicId,
          api_key: apiKey,
          timestamp: String(timestamp),
          signature,
        });
        const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, {
          method: "POST",
          body: form,
        }).catch(() => null);
        if (!res || !res.ok) {
          return c.json(
            { error: { code: "INTERNAL_ERROR", message: "Gagal menghapus media di Cloudinary" } },
            502,
          );
        }
      }
    }

    await db.delete(media).where(eq(media.id, id));
    return c.json({ data: { deleted: true } });
  });

  return router;
}
