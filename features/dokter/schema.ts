import * as z from "zod";

export const dokterSchema = z.object({
  nama: z
    .string()
    .min(3, "Nama dokter minimal 3 karakter")
    .max(100, "Nama dokter maksimal 100 karakter"),
  gelar: z.string().max(30, "Gelar maksimal 30 karakter").optional(),
  poliId: z.string().min(1, "Poli wajib dipilih"),
  isActive: z.boolean(),
});

export type DokterInput = z.infer<typeof dokterSchema>;

export const jadwalItemSchema = z
  .object({
    hari: z.enum([
      "SENIN",
      "SELASA",
      "RABU",
      "KAMIS",
      "JUMAT",
      "SABTU",
      "MINGGU",
    ]),
    aktif: z.boolean(),
    jamMulai: z.string(),
    jamSelesai: z.string(),
    kuotaSlot: z.number().int().min(1).max(20),
  })
  .refine(
    (data) => {
      if (!data.aktif) return true;
      return data.jamMulai < data.jamSelesai;
    },
    { message: "Jam mulai harus sebelum jam selesai", path: ["jamSelesai"] }
  );

export type JadwalItemInput = z.infer<typeof jadwalItemSchema>;