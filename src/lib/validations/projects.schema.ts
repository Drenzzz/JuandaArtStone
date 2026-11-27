import { z } from "zod";

const slug = z.string().min(1).regex(/^[a-z0-9-]+$/, "slug lowercase a-z 0-9 -");

export const projectDraftSchema = z.object({
  categoryId: z.string().uuid(),
  title: z.string().min(1).max(200),
  slug,
  descriptionHtml: z.string().optional().nullable(),
  location: z.string().max(200).optional().nullable(),
  year: z.number().int().min(1980).max(2100).optional().nullable(),
  scope: z.enum(["facade", "floor", "pool", "other"]).default("other"),
  isFeatured: z.boolean().default(false),
  seoTitle: z.string().max(160).optional().nullable(),
  seoDescription: z.string().max(320).optional().nullable(),
  gallery: z
    .array(
      z.object({
        mediaId: z.string().uuid(),
        altText: z.string().min(1),
        isPrimary: z.boolean().default(false),
      }),
    )
    .max(10)
    .optional(),
});

export const projectUpdateSchema = projectDraftSchema.omit({ gallery: true }).partial();
export type ProjectDraft = z.infer<typeof projectDraftSchema>;
