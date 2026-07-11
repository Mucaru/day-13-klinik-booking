import { prisma } from "@/lib/prisma";

/**
 * Ambil semua dokter (termasuk nonaktif) beserta poli dan jadwalnya
 * untuk halaman kelola admin.
 */
export async function getAllDokterAdmin() {
  return prisma.dokter.findMany({
    include: {
      poli: { select: { nama: true } },
      jadwal: true,
    },
    orderBy: { nama: "asc" },
  });
}