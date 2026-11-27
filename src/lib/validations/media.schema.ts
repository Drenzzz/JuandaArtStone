import { z } from "zod";

export const ALLOWED_MEDIA_FORMATS = ["jpg", "jpeg", "png", "webp"] as const;
export const MAX_MEDIA_BYTES = 8 * 1024 * 1024; // 8 MB

export const mediaCreateSchema = z.object({
  publicId: z.string().min(1).max(500),
  version: z.number().int().positive(),
  format: z.enum(ALLOWED_MEDIA_FORMATS),
  width: z.number().int().positive().max(12000),
  height: z.number().int().positive().max(12000),
  bytes: z.number().int().positive().max(MAX_MEDIA_BYTES),
});
