# Hari 13 — KlinikKu (Sistem Booking Klinik/Puskesmas Mini)

Bagian dari **150 Days of Web Projects Challenge** — Hari ke-13, Fase 2: Medium.

Aplikasi booking jadwal periksa pasien secara online — pilih poli, pilih dokter,
pilih jadwal, dan dapatkan konfirmasi otomatis lewat email. Dilengkapi dashboard
admin untuk mengelola dokter, poli, dan status booking.

**Live demo**: https://day-13-klinik-booking.vercel.app

## Coba Sendiri

**Sebagai pasien** (tanpa perlu akun):
Buka link demo di atas, pilih poli, pilih dokter & jadwal, isi data diri
(boleh data fiktif), lalu submit. Kode booking akan langsung ditampilkan.

**Sebagai admin**:
Buka `/login`, gunakan kredensial demo berikut (juga ditampilkan langsung
di halaman login):
```
Email: admin@klinikku.id
Password: admin123
```
Dari dashboard admin kamu bisa lihat semua booking, update status, serta
menambah/edit dokter dan poli.

> **Catatan portofolio**: karena ini project demo, email konfirmasi booking
> hanya benar-benar terkirim ke alamat email pemilik project (limitasi
> testing mode Resend, belum verifikasi domain custom). Kode booking tetap
> bisa dilihat langsung di halaman konfirmasi tanpa perlu email.
>
> Data demo (booking, dokter, poli) di-reset otomatis tiap beberapa jam
> lewat cron job, supaya project ini tetap dalam kondisi bersih meskipun
> kredensial admin sengaja dibuka untuk keperluan demo.

## Fitur

**Untuk Pasien:**
- Booking jadwal periksa: pilih poli → pilih dokter & jadwal → isi data diri
- Kalkulasi slot tersedia otomatis (interval 30 menit, berdasarkan jadwal & kuota dokter)
- Kode booking unik untuk cek status kapan saja (`/cek-booking`)
- Email konfirmasi otomatis saat booking dibuat & saat status diupdate

**Untuk Admin:**
- Dashboard: lihat semua booking, update status (Dikonfirmasi/Selesai/Dibatalkan)
- Kelola Poli: tambah, edit, nonaktifkan poli
- Kelola Dokter: tambah, edit, atur jadwal praktik per hari, nonaktifkan dokter

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack)
- **Database**: Neon Postgres + Prisma ORM 7 (dengan driver adapter)
- **Auth**: NextAuth.js v5 (Credentials provider, JWT session)
- **Email**: Resend
- **UI**: shadcn/ui (Base UI, preset Maia) + Tailwind CSS
- **Validasi**: Zod + React Hook Form
- **Deploy**: Vercel (dengan Cron Jobs untuk reset data demo otomatis)

## Cara Menjalankan Lokal

1. Clone repo & install dependency:
   ```bash
   npm install
   ```

2. Copy `.env.example` ke `.env.local` dan isi semua variabel (lihat bagian
   Environment Variables di bawah).

3. Jalankan migration & seed database:
   ```bash
   npx prisma migrate dev
   npx prisma db seed
   ```

4. Jalankan development server:
   ```bash
   npm run dev
   ```

5. Buka `http://localhost:3000`

## Environment Variables

| Variable | Keterangan |
|---|---|
| `DATABASE_URL` | Pooled connection string dari Neon |
| `DIRECT_URL` | Direct connection string dari Neon (untuk migration) |
| `AUTH_SECRET` | Secret key NextAuth, generate dengan `npx auth secret` |
| `AUTH_URL` | URL aplikasi (dev: `http://localhost:3000`, prod: URL Vercel) |
| `NEXT_PUBLIC_APP_URL` | Sama seperti `AUTH_URL` |
| `RESEND_API_KEY` | API key dari Resend dashboard |
| `EMAIL_FROM` | Email pengirim (testing: `onboarding@resend.dev`) |
| `CRON_SECRET` | Secret untuk proteksi endpoint cron reset demo, generate dengan `openssl rand -hex 32` |

## Struktur Folder

Project ini pakai pola **feature-based / domain-driven**:

```
app/                    → routing & composition (App Router)
features/                → domain logic (booking, dokter, poli)
  └── [feature]/
      ├── actions.ts      → server actions (mutasi)
      ├── queries.ts       → read-only data fetching
      ├── schema.ts         → validasi Zod
      └── components/        → UI spesifik fitur ini
components/
  ├── ui/                 → shadcn/ui primitives
  └── shared/               → komponen lintas fitur (navbar, sidebar, stepper)
lib/                      → utilities, Prisma client, auth config, email
```

## Catatan Teknis

- **Prisma 7**: koneksi database dikonfigurasi lewat `prisma.config.ts`
  (bukan lagi di `schema.prisma`), dan `PrismaClient` menggunakan driver
  adapter (`@prisma/adapter-neon`). Pastikan ada script `postinstall`:
  `"prisma generate"` di `package.json` supaya Prisma Client ter-generate
  otomatis saat deploy.
- **UI Library**: project ini pakai **Base UI** (bukan Radix) sebagai
  primitive di balik shadcn/ui — pattern komposisi pakai `render` prop,
  bukan `asChild`, dan `<Select>` butuh prop `items` untuk resolusi label.
- **Slot booking**: dihitung on-the-fly dari jadwal dokter (bukan
  disimpan sebagai tabel terpisah), lihat `lib/slot-calculator.ts`.
- **Reset data demo**: `app/api/cron/reset-demo/route.ts` dipanggil
  otomatis oleh Vercel Cron (`vercel.json`) untuk mengembalikan data
  ke kondisi seed awal secara berkala.