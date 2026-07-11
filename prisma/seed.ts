import "dotenv/config";
import { PrismaClient, HariPraktik } from "../lib/generated/prisma";
import { PrismaNeon } from "@prisma/adapter-neon";
import bcrypt from "bcryptjs";

// Seed script jalan lewat direct connection (DIRECT_URL), sama seperti
// prisma.config.ts, karena dijalankan via CLI bukan runtime aplikasi.
const adapter = new PrismaNeon({
  connectionString: process.env.DIRECT_URL!,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Mulai seeding...");

  // ---------- 1. Admin ----------
  const passwordHash = await bcrypt.hash("admin123", 10);
  await prisma.user.upsert({
    where: { email: "admin@klinikku.id" },
    update: {},
    create: {
      name: "Admin KlinikKu",
      email: "admin@klinikku.id",
      passwordHash,
      role: "ADMIN",
    },
  });
  console.log("✅ Admin dibuat — email: admin@klinikku.id | password: admin123");

  // ---------- 2. Poli ----------
  const poliData = [
    { nama: "Poli Umum", deskripsi: "Pemeriksaan kesehatan umum dan keluhan ringan" },
    { nama: "Poli Gigi", deskripsi: "Perawatan dan pemeriksaan kesehatan gigi & mulut" },
    { nama: "Poli Anak", deskripsi: "Pemeriksaan kesehatan dan tumbuh kembang anak" },
    { nama: "Poli KIA", deskripsi: "Kesehatan Ibu dan Anak, termasuk pemeriksaan kehamilan" },
    { nama: "Poli Gizi", deskripsi: "Konsultasi gizi dan pola makan sehat" },
  ];

  const poliRecords = [];
  for (const p of poliData) {
    const poli = await prisma.poli.upsert({
      where: { nama: p.nama },
      update: {},
      create: p,
    });
    poliRecords.push(poli);
  }
  console.log(`✅ ${poliRecords.length} poli dibuat`);

  // ---------- 3. Dokter + Jadwal ----------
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
    const dokter = await prisma.dokter.create({
      data: {
        nama: d.nama,
        gelar: d.gelar,
        poliId: d.poliId,
        jadwal: {
          create: d.jadwal.map((j) => ({
            hari: j.hari,
            jamMulai: j.jamMulai,
            jamSelesai: j.jamSelesai,
            kuotaSlot: 1,
          })),
        },
      },
    });
    console.log(`✅ Dokter ${dokter.nama} dibuat dengan ${d.jadwal.length} jadwal`);
  }

  console.log("🌱 Seeding selesai!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding gagal:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });