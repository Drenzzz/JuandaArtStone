import { z } from "zod";

const slug = z.string().min(1).regex(/^[a-z0-9-]+$/, "slug lowercase a-z 0-9 -");

export const articleDraftSchema = z.object({
  categoryId: z.string().uuid(),
  coverMediaId: z.string().uuid().optional().nullable(),
  title: z.string().min(1).max(200),
  slug,
  excerptPlain: z.string().max(400).optional().nullable(),
  bodyHtml: z.string().optional().nullable(),
  isFeatured: z.boolean().default(false),
  seoTitle: z.string().max(160).optional().nullable(),
  seoDescription: z.string().max(320).optional().nullable(),
});

export const articleUpdateSchema = articleDraftSchema.partial();
export type ArticleDraft = z.infer<typeof articleDraftSchema>;
