import { z } from "zod";

export const settingsUpdateSchema = z.object({
  siteName: z.string().min(1).max(120),
  businessName: z.string().min(1).max(120),
  whatsappNumber: z.string().max(30).optional().default(""),
  whatsappMessage: z.string().max(1000).optional().nullable(),
  address: z.string().max(500).optional().nullable(),
  mapsUrl: z.string().url().optional().nullable().or(z.literal("")),
  openingHours: z.string().max(300).optional().nullable(),
  description: z.string().max(1000).optional().nullable(),
  logoMediaId: z.string().uuid().optional().nullable(),
  faviconMediaId: z.string().uuid().optional().nullable(),
  socialLinks: z.record(z.string(), z.string()).optional(),
});
export type SettingsUpdate = z.infer<typeof settingsUpdateSchema>;
