import { prisma } from "@/lib/prisma";

/**
 * Ambil semua poli (termasuk nonaktif) untuk halaman kelola admin.
 */
export async function getAllPoliAdmin() {
  return prisma.poli.findMany({
    include: { _count: { select: { dokter: true } } },
    orderBy: { nama: "asc" },
  });
}