const SLOT_INTERVAL_MINUTES = 30;

/**
 * Konversi string "HH:mm" jadi total menit sejak 00:00.
 * Contoh: "08:30" -> 510
 */
function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

/**
 * Konversi total menit jadi string "HH:mm".
 * Contoh: 510 -> "08:30"
 */
function minutesToTime(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60)
    .toString()
    .padStart(2, "0");
  const minutes = (totalMinutes % 60).toString().padStart(2, "0");
  return `${hours}:${minutes}`;
}

/**
 * Generate semua slot waktu dalam interval 30 menit dari jamMulai s.d. jamSelesai.
 * Slot terakhir yang di-generate adalah slot yang MASIH MUAT penuh 30 menit
 * sebelum jamSelesai (bukan yang mepet/kepotong).
 *
 * Contoh: jamMulai="08:00", jamSelesai="09:00"
 * -> ["08:00", "08:30"]  (bukan termasuk "09:00" karena itu waktu tutup)
 */
export function generateSlotsFromJadwal(
  jamMulai: string,
  jamSelesai: string
): string[] {
  const startMinutes = timeToMinutes(jamMulai);
  const endMinutes = timeToMinutes(jamSelesai);

  const slots: string[] = [];
  for (
    let current = startMinutes;
    current + SLOT_INTERVAL_MINUTES <= endMinutes;
    current += SLOT_INTERVAL_MINUTES
  ) {
    slots.push(minutesToTime(current));
  }

  return slots;
}

export interface BookingCountPerSlot {
  jamSlot: string;
  jumlah: number;
}

/**
 * Hitung slot mana saja yang MASIH TERSEDIA pada tanggal tertentu,
 * dengan mempertimbangkan kuota per slot dan booking yang sudah ada.
 *
 * @param jamMulai - jam mulai praktik, format "HH:mm"
 * @param jamSelesai - jam selesai praktik, format "HH:mm"
 * @param kuotaSlot - maksimal pasien per slot 30 menit
 * @param existingBookings - jumlah booking existing per slot pada tanggal tsb
 *   (booking dengan status DIBATALKAN tidak boleh ikut dihitung di sini —
 *   filter itu dilakukan di query sebelum data masuk ke function ini)
 */
export function getAvailableSlots(
  jamMulai: string,
  jamSelesai: string,
  kuotaSlot: number,
  existingBookings: BookingCountPerSlot[]
): string[] {
  const allSlots = generateSlotsFromJadwal(jamMulai, jamSelesai);

  const bookedCountMap = new Map<string, number>();
  for (const booking of existingBookings) {
    bookedCountMap.set(booking.jamSlot, booking.jumlah);
  }

  return allSlots.filter((slot) => {
    const bookedCount = bookedCountMap.get(slot) ?? 0;
    return bookedCount < kuotaSlot;
  });
}

/**
 * Mapping angka index hari JS (getDay()) ke enum HariPraktik di database.
 * JS: 0=Minggu, 1=Senin, ..., 6=Sabtu
 */
export const DAY_INDEX_TO_HARI_PRAKTIK = [
  "MINGGU",
  "SENIN",
  "SELASA",
  "RABU",
  "KAMIS",
  "JUMAT",
  "SABTU",
] as const;

/**
 * Cek apakah tanggal yang dipilih valid untuk dibooking:
 * tidak boleh di masa lalu, dan tidak boleh lebih dari 30 hari ke depan
 * (mencegah booking terlalu jauh yang datanya jadi tidak relevan).
 */
export function isValidBookingDate(tanggal: Date): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const maxDate = new Date(today);
  maxDate.setDate(maxDate.getDate() + 30);

  const target = new Date(tanggal);
  target.setHours(0, 0, 0, 0);

  return target >= today && target <= maxDate;
}