"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { createBookingSchema, type CreateBookingInput } from "./schema";
import { getAvailableSlotsForDokter } from "./queries";
import {
  getAvailableSlots,
  isValidBookingDate,
  DAY_INDEX_TO_HARI_PRAKTIK,
} from "@/lib/slot-calculator";
import {
  HariPraktik,
  StatusBooking,
  type StatusBooking as StatusBookingType,
} from "@/lib/generated/prisma";
import {
  sendBookingDiterimaEmail,
  sendBookingStatusUpdateEmail,
} from "@/lib/email/resend";

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

/**
 * Generate kode booking publik yang unik, contoh: "BK-X7K2P9"
 */
function generateKodeBooking(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // exclude karakter ambigu (0,O,1,I)
  let kode = "";
  for (let i = 0; i < 6; i++) {
    kode += chars[Math.floor(Math.random() * chars.length)];
  }
  return `BK-${kode}`;
}

/**
 * Server action wrapper untuk fetch slot tersedia — dipanggil dari
 * client component wizard booking.
 */
export async function getAvailableSlotsAction(
  dokterId: string,
  tanggal: Date
): Promise<ActionResult<string[]>> {
  try {
    const slots = await getAvailableSlotsForDokter(dokterId, tanggal);
    if (slots === null) {
      return { success: false, error: "Tanggal tidak valid." };
    }
    return { success: true, data: slots };
  } catch {
    return { success: false, error: "Gagal mengambil data slot." };
  }
}

export async function createBooking(
  input: CreateBookingInput
): Promise<ActionResult<{ kode: string }>> {
  const parsed = createBookingSchema.safeParse(input);

  if (!parsed.success) {
    return { success: false, error: "Data yang dikirim tidak valid." };
  }

  const data = parsed.data;

  if (!isValidBookingDate(data.tanggalPeriksa)) {
    return {
      success: false,
      error: "Tanggal periksa tidak valid (sudah lewat atau terlalu jauh).",
    };
  }

  try {
    // Transaction: re-cek slot tersedia + insert booking secara atomik,
    // supaya kalau ada 2 request bersamaan untuk slot yang sama,
    // salah satunya pasti gagal (tidak overbook).
    const result = await prisma.$transaction(async (tx) => {
      const hariPraktik = DAY_INDEX_TO_HARI_PRAKTIK[
        data.tanggalPeriksa.getDay()
      ] as HariPraktik;

      const jadwal = await tx.jadwalDokter.findUnique({
        where: {
          dokterId_hari: { dokterId: data.dokterId, hari: hariPraktik },
        },
      });

      if (!jadwal) {
        throw new Error("Dokter tidak praktik pada tanggal yang dipilih.");
      }

      const startOfDay = new Date(data.tanggalPeriksa);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(data.tanggalPeriksa);
      endOfDay.setHours(23, 59, 59, 999);

      const existingBookingsRaw = await tx.booking.groupBy({
        by: ["jamSlot"],
        where: {
          dokterId: data.dokterId,
          tanggalPeriksa: { gte: startOfDay, lte: endOfDay },
          status: { not: StatusBooking.DIBATALKAN },
        },
        _count: { jamSlot: true },
      });

      const existingBookings = existingBookingsRaw.map((b) => ({
        jamSlot: b.jamSlot,
        jumlah: b._count.jamSlot,
      }));

      const availableSlots = getAvailableSlots(
        jadwal.jamMulai,
        jadwal.jamSelesai,
        jadwal.kuotaSlot,
        existingBookings
      );

      if (!availableSlots.includes(data.jamSlot)) {
        throw new Error(
          "Slot yang dipilih sudah penuh atau tidak tersedia. Silakan pilih jam lain."
        );
      }

      // Generate kode unik, retry kalau kebetulan collision (sangat jarang)
      let kode = generateKodeBooking();
      let attempts = 0;
      while (attempts < 5) {
        const exists = await tx.booking.findUnique({ where: { kode } });
        if (!exists) break;
        kode = generateKodeBooking();
        attempts++;
      }

      const booking = await tx.booking.create({
        data: {
          kode,
          namaPasien: data.namaPasien,
          tanggalLahir: data.tanggalLahir,
          noHp: data.noHp,
          email: data.email,
          keluhan: data.keluhan,
          poliId: data.poliId,
          dokterId: data.dokterId,
          tanggalPeriksa: data.tanggalPeriksa,
          jamSlot: data.jamSlot,
          status: StatusBooking.PENDING,
        },
        include: {
          poli: { select: { nama: true } },
          dokter: { select: { nama: true, gelar: true } },
        },
      });

      return booking;
    });

    // Kirim email di luar transaction — kalau email gagal, booking tetap
    // tersimpan (jangan sampai kegagalan email membatalkan booking yang sah).
    try {
      await sendBookingDiterimaEmail({
        to: result.email,
        namaPasien: result.namaPasien,
        kode: result.kode,
        tanggalPeriksa: result.tanggalPeriksa,
        jamSlot: result.jamSlot,
        namaPoli: result.poli.nama,
        namaDokter: `${result.dokter.gelar ?? ""} ${result.dokter.nama}`.trim(),
      });
    } catch (emailError) {
      console.error("Gagal mengirim email konfirmasi:", emailError);
      // Tidak return error ke user — booking tetap berhasil dari sisi mereka
    }

    return { success: true, data: { kode: result.kode } };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Terjadi kesalahan pada server.";
    return { success: false, error: message };
  }
}

/**
 * Server action untuk admin update status booking + kirim email notifikasi
 * ke pasien. Wajib login (dicek via session).
 */
export async function updateBookingStatus(
  bookingId: string,
  status: "DIKONFIRMASI" | "SELESAI" | "DIBATALKAN",
  catatanAdmin?: string
): Promise<ActionResult<{ id: string }>> {
  const session = await auth();

  if (!session?.user) {
    return { success: false, error: "Anda harus login sebagai admin." };
  }

  try {
    const booking = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: status as StatusBookingType,
        catatanAdmin: catatanAdmin || null,
      },
      include: {
        poli: { select: { nama: true } },
        dokter: { select: { nama: true, gelar: true } },
      },
    });

    try {
      await sendBookingStatusUpdateEmail({
        to: booking.email,
        namaPasien: booking.namaPasien,
        kode: booking.kode,
        tanggalPeriksa: booking.tanggalPeriksa,
        jamSlot: booking.jamSlot,
        namaPoli: booking.poli.nama,
        namaDokter: `${booking.dokter.gelar ?? ""} ${booking.dokter.nama}`.trim(),
        status,
        catatanAdmin: booking.catatanAdmin,
      });
    } catch (emailError) {
      console.error("Gagal mengirim email update status:", emailError);
    }

    return { success: true, data: { id: booking.id } };
  } catch {
    return { success: false, error: "Gagal update status booking." };
  }
}