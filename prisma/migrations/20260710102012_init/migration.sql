-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'PETUGAS');

-- CreateEnum
CREATE TYPE "HariPraktik" AS ENUM ('SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU', 'MINGGU');

-- CreateEnum
CREATE TYPE "StatusBooking" AS ENUM ('PENDING', 'DIKONFIRMASI', 'SELESAI', 'DIBATALKAN');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'PETUGAS',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "poli" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "deskripsi" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "poli_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dokter" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "gelar" TEXT,
    "poli_id" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dokter_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "jadwal_dokter" (
    "id" TEXT NOT NULL,
    "dokter_id" TEXT NOT NULL,
    "hari" "HariPraktik" NOT NULL,
    "jam_mulai" TEXT NOT NULL,
    "jam_selesai" TEXT NOT NULL,
    "kuota_slot" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "jadwal_dokter_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "booking" (
    "id" TEXT NOT NULL,
    "kode" TEXT NOT NULL,
    "nama_pasien" TEXT NOT NULL,
    "tanggal_lahir" TIMESTAMP(3) NOT NULL,
    "no_hp" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "keluhan" TEXT,
    "poli_id" TEXT NOT NULL,
    "dokter_id" TEXT NOT NULL,
    "tanggal_periksa" TIMESTAMP(3) NOT NULL,
    "jam_slot" TEXT NOT NULL,
    "status" "StatusBooking" NOT NULL DEFAULT 'PENDING',
    "catatan_admin" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "booking_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "poli_nama_key" ON "poli"("nama");

-- CreateIndex
CREATE INDEX "dokter_poli_id_idx" ON "dokter"("poli_id");

-- CreateIndex
CREATE INDEX "jadwal_dokter_dokter_id_idx" ON "jadwal_dokter"("dokter_id");

-- CreateIndex
CREATE UNIQUE INDEX "jadwal_dokter_dokter_id_hari_key" ON "jadwal_dokter"("dokter_id", "hari");

-- CreateIndex
CREATE UNIQUE INDEX "booking_kode_key" ON "booking"("kode");

-- CreateIndex
CREATE INDEX "booking_dokter_id_tanggal_periksa_idx" ON "booking"("dokter_id", "tanggal_periksa");

-- CreateIndex
CREATE INDEX "booking_kode_idx" ON "booking"("kode");

-- AddForeignKey
ALTER TABLE "dokter" ADD CONSTRAINT "dokter_poli_id_fkey" FOREIGN KEY ("poli_id") REFERENCES "poli"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "jadwal_dokter" ADD CONSTRAINT "jadwal_dokter_dokter_id_fkey" FOREIGN KEY ("dokter_id") REFERENCES "dokter"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking" ADD CONSTRAINT "booking_poli_id_fkey" FOREIGN KEY ("poli_id") REFERENCES "poli"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking" ADD CONSTRAINT "booking_dokter_id_fkey" FOREIGN KEY ("dokter_id") REFERENCES "dokter"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
