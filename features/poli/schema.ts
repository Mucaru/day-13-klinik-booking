import * as z from "zod";

export const poliSchema = z.object({
  nama: z
    .string()
    .min(3, "Nama poli minimal 3 karakter")
    .max(100, "Nama poli maksimal 100 karakter"),
  deskripsi: z
    .string()
    .max(300, "Deskripsi maksimal 300 karakter")
    .optional(),
  isActive: z.boolean(),
});

export type PoliInput = z.infer<typeof poliSchema>;