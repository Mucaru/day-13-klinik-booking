import type { Poli, Dokter, JadwalDokter } from "@/lib/generated/prisma";

/**
 * Step aktif dalam wizard booking.
 */
export type BookingStep = "poli" | "dokter-jadwal" | "data-pasien" | "sukses";

/**
 * Dokter beserta jadwalnya — dipakai di step pemilihan dokter,
 * hasil query getDokterByPoli() di queries.ts
 */
export type DokterWithJadwal = Dokter & {
  jadwal: JadwalDokter[];
};

/**
 * State akumulasi seluruh wizard, terkumpul step demi step
 * sebelum akhirnya dikirim ke createBooking() action.
 * Semua field optional karena diisi bertahap per step.
 */
export interface BookingWizardState {
  poli?: Poli;
  dokter?: DokterWithJadwal;
  tanggalPeriksa?: Date;
  jamSlot?: string;
  namaPasien?: string;
  tanggalLahir?: Date;
  noHp?: string;
  email?: string;
  keluhan?: string;
}

/**
 * Hasil setelah booking berhasil dibuat — dipakai di step "sukses".
 */
export interface BookingSuccessResult {
  kode: string;
}