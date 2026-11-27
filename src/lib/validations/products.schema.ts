import { z } from "zod";

const slug = z.string().min(1).regex(/^[a-z0-9-]+$/, "slug lowercase a-z 0-9 -");
const status = z.enum(["draft", "published"]);

export const productCreateSchema = z.object({
  categoryId: z.string().uuid(),
  name: z.string().min(1).max(200),
  slug,
  shortDescriptionHtml: z.string().min(1),
  descriptionHtml: z.string().min(1),
  materialType: z.string().optional(),
  color: z.string().optional(),
  size: z.string().optional(),
  thickness: z.string().optional(),
  finish: z.string().optional(),
  usageHtml: z.string().optional(),
  isFeatured: z.boolean().default(false),
});
export const productUpdateSchema = productCreateSchema.partial();
export const productStatusSchema = z
  .object({ status })
  .or(z.object({ action: z.literal("restore") }));
export type ProductCreate = z.infer<typeof productCreateSchema>;
export type ProductUpdate = z.infer<typeof productUpdateSchema>;
