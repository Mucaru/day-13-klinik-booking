import * as z from "zod";

export const createBookingSchema = z.object({
  namaPasien: z
    .string()
    .min(3, "Nama minimal 3 karakter")
    .max(100, "Nama maksimal 100 karakter"),
  tanggalLahir: z.coerce.date({
    message: "Tanggal lahir wajib diisi",
  }),
  noHp: z
    .string()
    .min(9, "Nomor HP tidak valid")
    .max(15, "Nomor HP tidak valid")
    .regex(/^[0-9+\s-]+$/, "Nomor HP hanya boleh berisi angka"),
  email: z.string().email("Format email tidak valid"),
  keluhan: z.string().max(500, "Keluhan maksimal 500 karakter").optional(),

  poliId: z.string().min(1, "Poli wajib dipilih"),
  dokterId: z.string().min(1, "Dokter wajib dipilih"),
  tanggalPeriksa: z.coerce.date({
    message: "Tanggal periksa wajib diisi",
  }),
  jamSlot: z.string().min(1, "Jam periksa wajib dipilih"),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;

// Schema per-step untuk validasi wizard (supaya user tidak bisa lanjut
// ke step berikutnya tanpa mengisi step sebelumnya dengan benar)
export const stepPoliSchema = createBookingSchema.pick({ poliId: true });
export const stepDokterJadwalSchema = createBookingSchema.pick({
  dokterId: true,
  tanggalPeriksa: true,
  jamSlot: true,
});
export const stepDataPasienSchema = createBookingSchema.pick({
  namaPasien: true,
  tanggalLahir: true,
  noHp: true,
  email: true,
  keluhan: true,
});