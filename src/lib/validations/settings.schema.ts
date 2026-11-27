import { z } from "zod";

export const settingsUpdateSchema = z.object({
  siteName: z.string().min(1).max(120),
  businessName: z.string().min(1).max(120),
  whatsappNumber: z.string().min(6).max(30),
  whatsappMessage: z.string().optional(),
  address: z.string().optional(),
  mapsUrl: z.string().url().optional().or(z.literal("")),
  openingHours: z.string().optional(),
  description: z.string().optional(),
});
export type SettingsUpdate = z.infer<typeof settingsUpdateSchema>;
