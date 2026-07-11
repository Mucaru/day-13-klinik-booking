import { prisma } from "@/lib/prisma";
import {
  getAvailableSlots,
  isValidBookingDate,
  DAY_INDEX_TO_HARI_PRAKTIK,
} from "@/lib/slot-calculator";
import { HariPraktik, StatusBooking } from "@/lib/generated/prisma";

/**
 * Ambil semua poli aktif untuk ditampilkan di step 1 wizard.
 */
export async function getActivePoli() {
  return prisma.poli.findMany({
    where: { isActive: true },
    orderBy: { nama: "asc" },
  });
}

/**
 * Ambil semua booking untuk dashboard admin, terbaru duluan.
 */
export async function getAllBookings() {
  return prisma.booking.findMany({
    include: {
      poli: { select: { nama: true } },
      dokter: { select: { nama: true, gelar: true } },
    },
    orderBy: [{ tanggalPeriksa: "desc" }, { jamSlot: "asc" }],
  });
}

/**
 * Ambil satu booking lengkap by ID (untuk dialog detail/update di admin).
 */
export async function getBookingById(id: string) {
  return prisma.booking.findUnique({
    where: { id },
    include: {
      poli: { select: { nama: true } },
      dokter: { select: { nama: true, gelar: true } },
    },
  });
}

/**
 * Ambil satu poli berdasarkan ID (untuk halaman /booking/[poliId]).
 */
export async function getPoliById(poliId: string) {
  return prisma.poli.findUnique({ where: { id: poliId } });
}

/**
 * Ambil semua dokter aktif dalam satu poli, beserta jadwal praktiknya.
 */
export async function getDokterByPoli(poliId: string) {
  return prisma.dokter.findMany({
    where: { poliId, isActive: true },
    include: { jadwal: true },
    orderBy: { nama: "asc" },
  });
}

/**
 * Hitung slot tersedia untuk seorang dokter pada tanggal tertentu.
 * Return null kalau dokter tidak praktik di hari tsb, atau tanggal tidak valid.
 */
export async function getAvailableSlotsForDokter(
  dokterId: string,
  tanggal: Date
): Promise<string[] | null> {
  if (!isValidBookingDate(tanggal)) {
    return null;
  }

  const hariPraktik = DAY_INDEX_TO_HARI_PRAKTIK[
    tanggal.getDay()
  ] as HariPraktik;

  const jadwal = await prisma.jadwalDokter.findUnique({
    where: {
      dokterId_hari: {
        dokterId,
        hari: hariPraktik,
      },
    },
  });

  // Dokter tidak praktik di hari ini
  if (!jadwal) {
    return [];
  }

  // Ambil booking existing di tanggal ini, exclude yang sudah dibatalkan
  const startOfDay = new Date(tanggal);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(tanggal);
  endOfDay.setHours(23, 59, 59, 999);

  const bookings = await prisma.booking.groupBy({
    by: ["jamSlot"],
    where: {
      dokterId,
      tanggalPeriksa: { gte: startOfDay, lte: endOfDay },
      status: { not: StatusBooking.DIBATALKAN },
    },
    _count: { jamSlot: true },
  });

  const existingBookings = bookings.map((b) => ({
    jamSlot: b.jamSlot,
    jumlah: b._count.jamSlot,
  }));

  return getAvailableSlots(
    jadwal.jamMulai,
    jadwal.jamSelesai,
    jadwal.kuotaSlot,
    existingBookings
  );
}

/**
 * Cek status booking berdasarkan kode publik (untuk halaman "cek-booking").
 */
export async function getBookingByKode(kode: string) {
  return prisma.booking.findUnique({
    where: { kode },
    include: {
      poli: { select: { nama: true } },
      dokter: { select: { nama: true, gelar: true } },
    },
  });
}