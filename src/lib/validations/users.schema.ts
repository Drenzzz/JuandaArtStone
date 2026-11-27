import { z } from "zod";

export const userCreateSchema = z.object({
  name: z.string().min(1, "Nama wajib diisi").max(120),
  email: z.string().email("Email tidak valid").toLowerCase(),
  password: z.string().min(12, "Kata sandi minimal 12 karakter").max(128),
  role: z.enum(["ADMIN", "STAF"]).default("STAF"),
});

export const userUpdateSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  role: z.enum(["ADMIN", "STAF"]).optional(),
});

export type UserCreate = z.infer<typeof userCreateSchema>;
export type UserUpdate = z.infer<typeof userUpdateSchema>;
