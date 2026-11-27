import { z } from "zod";

const slug = z.string().min(1).regex(/^[a-z0-9-]+$/, "slug lowercase a-z 0-9 -");
const status = z.enum(["draft", "published"]);

export const productCreateSchema = z.object({
  categoryId: z.string().uuid(),
  name: z.string().min(1).max(200),
  slug,
  shortDescriptionHtml: z.string().min(1),
  descriptionHtml: z.string().min(1),
  materialType: z.string().optional().nullable(),
  color: z.string().optional().nullable(),
  size: z.string().optional().nullable(),
  thickness: z.string().optional().nullable(),
  finish: z.string().optional().nullable(),
  usageHtml: z.string().optional().nullable(),
  isFeatured: z.boolean().default(false),
  seoTitle: z.string().max(160).optional().nullable(),
  seoDescription: z.string().max(320).optional().nullable(),
});

export const productDraftSchema = z.object({
  categoryId: z.string().uuid(),
  name: z.string().min(1).max(200),
  slug,
  shortDescriptionHtml: z.string().optional().nullable(),
  descriptionHtml: z.string().optional().nullable(),
  materialType: z.string().optional().nullable(),
  color: z.string().optional().nullable(),
  size: z.string().optional().nullable(),
  thickness: z.string().optional().nullable(),
  finish: z.string().optional().nullable(),
  usageHtml: z.string().optional().nullable(),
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

export const productUpdateSchema = productDraftSchema.omit({ gallery: true }).partial();
export const productStatusSchema = z
  .object({ status })
  .or(z.object({ action: z.literal("restore") }));
export type ProductCreate = z.infer<typeof productCreateSchema>;
export type ProductUpdate = z.infer<typeof productUpdateSchema>;
