import { z } from "zod";

const slug = z.string().min(1).regex(/^[a-z0-9-]+$/, "slug lowercase");

export const categoryCreateSchema = z.object({
  name: z.string().min(1).max(120),
  slug,
  descriptionHtml: z.string().optional(),
  sortOrder: z.number().int().default(0),
  isActive: z.boolean().default(true),
});
export const categoryUpdateSchema = categoryCreateSchema.partial();
export const categoryKindSchema = z.enum(["products", "articles", "portfolio"]);
export type CategoryCreate = z.infer<typeof categoryCreateSchema>;
