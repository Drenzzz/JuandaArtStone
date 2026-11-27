import { z } from "zod";

export const inquiryCreateSchema = z.object({
  name: z.string().min(1).max(120),
  phone: z.string().min(6).max(30),
  email: z.string().email().optional().or(z.literal("")),
  message: z.string().min(1).max(2000),
  productId: z.string().uuid().optional().nullable(),
  sourcePath: z.string().min(1),
  honeypot: z.string().optional(),
  formLoadedAt: z.number().int().positive().optional(),
});
export const inquiryStatusSchema = z.object({
  status: z.enum(["new", "read", "replied", "archived"]),
});
export type InquiryCreate = z.infer<typeof inquiryCreateSchema>;
