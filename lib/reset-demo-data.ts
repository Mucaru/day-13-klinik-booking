import { prisma } from "./prisma";
import { HariPraktik } from "./generated/prisma";

/**
 * Reset seluruh data demo (booking, dokter, jadwal, poli) kembali ke
 * kondisi seed awal. Dipanggil lewat cron job terjadwal supaya project
 * portofolio ini tetap "bersih" meskipun ada yang iseng ubah data lewat
 * kredensial demo yang sengaja dibuka di halaman login.
 *
 * Akun admin TIDAK direset — supaya kredensial demo tetap konsisten.
 */
export async function resetDemoData() {
  // Urutan delete penting karena foreign key constraint:
  // Booking -> JadwalDokter -> Dokter -> Poli
  await prisma.booking.deleteMany();
  await prisma.jadwalDokter.deleteMany();
  await prisma.dokter.deleteMany();
  await prisma.poli.deleteMany();

  const poliData = [
    { nama: "Poli Umum", deskripsi: "Pemeriksaan kesehatan umum dan keluhan ringan" },
    { nama: "Poli Gigi", deskripsi: "Perawatan dan pemeriksaan kesehatan gigi & mulut" },
    { nama: "Poli Anak", deskripsi: "Pemeriksaan kesehatan dan tumbuh kembang anak" },
    { nama: "Poli KIA", deskripsi: "Kesehatan Ibu dan Anak, termasuk pemeriksaan kehamilan" },
    { nama: "Poli Gizi", deskripsi: "Konsultasi gizi dan pola makan sehat" },
  ];

  const poliRecords = await Promise.all(
    poliData.map((p) => prisma.poli.create({ data: p }))
  );

  const [umum, gigi, anak, kia, gizi] = poliRecords;

  const dokterData = [
    {
      nama: "Siti Rahayu",
      gelar: "dr.",
      poliId: umum.id,
      jadwal: [
        { hari: HariPraktik.SENIN, jamMulai: "08:00", jamSelesai: "14:00" },
        { hari: HariPraktik.RABU, jamMulai: "08:00", jamSelesai: "14:00" },
        { hari: HariPraktik.JUMAT, jamMulai: "08:00", jamSelesai: "12:00" },
      ],
    },
    {
      nama: "Budi Santoso",
      gelar: "dr.",
      poliId: umum.id,
      jadwal: [
        { hari: HariPraktik.SELASA, jamMulai: "13:00", jamSelesai: "18:00" },
        { hari: HariPraktik.KAMIS, jamMulai: "13:00", jamSelesai: "18:00" },
      ],
    },
    {
      nama: "Andi Wijaya",
      gelar: "drg.",
      poliId: gigi.id,
      jadwal: [
        { hari: HariPraktik.SENIN, jamMulai: "09:00", jamSelesai: "15:00" },
        { hari: HariPraktik.KAMIS, jamMulai: "09:00", jamSelesai: "15:00" },
      ],
    },
    {
      nama: "Maya Putri",
      gelar: "dr. Sp.A",
      poliId: anak.id,
      jadwal: [
        { hari: HariPraktik.SELASA, jamMulai: "08:00", jamSelesai: "13:00" },
        { hari: HariPraktik.JUMAT, jamMulai: "08:00", jamSelesai: "13:00" },
      ],
    },
    {
      nama: "Rina Kartika",
      gelar: "Bidan",
      poliId: kia.id,
      jadwal: [
        { hari: HariPraktik.SENIN, jamMulai: "08:00", jamSelesai: "16:00" },
        { hari: HariPraktik.SELASA, jamMulai: "08:00", jamSelesai: "16:00" },
        { hari: HariPraktik.RABU, jamMulai: "08:00", jamSelesai: "16:00" },
      ],
    },
    {
      nama: "Dewi Anggraini",
      gelar: "dr. Sp.GK",
      poliId: gizi.id,
      jadwal: [{ hari: HariPraktik.RABU, jamMulai: "13:00", jamSelesai: "16:00" }],
    },
  ];

  for (const d of dokterData) {
    await prisma.dokter.create({
      data: {
        nama: d.nama,
        gelar: d.gelar,
        poliId: d.poliId,
        jadwal: { create: d.jadwal.map((j) => ({ ...j, kuotaSlot: 1 })) },
      },
    });
  }

  return {
    poliCount: poliRecords.length,
    dokterCount: dokterData.length,
  };
}