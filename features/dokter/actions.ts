"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { dokterSchema, type DokterInput, type JadwalItemInput } from "./schema";

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

async function requireAdmin() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Anda harus login sebagai admin.");
  }
}

function validateJadwal(jadwalList: JadwalItemInput[]): string | null {
  const activeJadwal = jadwalList.filter((j) => j.aktif);
  if (activeJadwal.length === 0) {
    return "Pilih minimal 1 hari praktik.";
  }
  for (const j of activeJadwal) {
    if (j.jamMulai >= j.jamSelesai) {
      return `Jam mulai harus sebelum jam selesai (hari ${j.hari}).`;
    }
  }
  return null;
}

export async function createDokter(
  data: DokterInput,
  jadwalList: JadwalItemInput[]
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();

    const parsed = dokterSchema.safeParse(data);
    if (!parsed.success) {
      return { success: false, error: "Data dokter tidak valid." };
    }

    const jadwalError = validateJadwal(jadwalList);
    if (jadwalError) {
      return { success: false, error: jadwalError };
    }

    const activeJadwal = jadwalList.filter((j) => j.aktif);

    const dokter = await prisma.dokter.create({
      data: {
        ...parsed.data,
        jadwal: {
          create: activeJadwal.map((j) => ({
            hari: j.hari,
            jamMulai: j.jamMulai,
            jamSelesai: j.jamSelesai,
            kuotaSlot: j.kuotaSlot,
          })),
        },
      },
    });

    revalidatePath("/dokter");
    return { success: true, data: { id: dokter.id } };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal membuat dokter.";
    return { success: false, error: message };
  }
}

export async function updateDokter(
  id: string,
  data: DokterInput,
  jadwalList: JadwalItemInput[]
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();

    const parsed = dokterSchema.safeParse(data);
    if (!parsed.success) {
      return { success: false, error: "Data dokter tidak valid." };
    }

    const jadwalError = validateJadwal(jadwalList);
    if (jadwalError) {
      return { success: false, error: jadwalError };
    }

    const activeJadwal = jadwalList.filter((j) => j.aktif);

    // Replace seluruh jadwal lama dengan yang baru dalam satu transaction,
    // supaya tidak ada state "setengah jalan" kalau salah satu operasi gagal.
    await prisma.$transaction([
      prisma.dokter.update({ where: { id }, data: parsed.data }),
      prisma.jadwalDokter.deleteMany({ where: { dokterId: id } }),
      prisma.jadwalDokter.createMany({
        data: activeJadwal.map((j) => ({
          dokterId: id,
          hari: j.hari,
          jamMulai: j.jamMulai,
          jamSelesai: j.jamSelesai,
          kuotaSlot: j.kuotaSlot,
        })),
      }),
    ]);

    revalidatePath("/dokter");
    return { success: true, data: { id } };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal update dokter.";
    return { success: false, error: message };
  }
}

/**
 * Dokter tidak dihapus permanen karena kemungkinan sudah punya riwayat
 * booking — cukup dinonaktifkan supaya tidak muncul di halaman booking publik.
 */
export async function toggleDokterActive(
  id: string,
  isActive: boolean
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();
    await prisma.dokter.update({ where: { id }, data: { isActive } });
    revalidatePath("/dokter");
    return { success: true, data: { id } };
  } catch {
    return { success: false, error: "Gagal update status dokter." };
  }
}