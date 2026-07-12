import { getActivePoli } from "@/features/booking/queries";
import { StepPoli } from "@/features/booking/components/step-poli";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const poliList = await getActivePoli();

  return (
    <main className="min-h-screen bg-gradient-to-b from-primary/5 via-background to-background">
      <div className="max-w-2xl mx-auto px-4 py-16 sm:py-20">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground mb-5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Booking online, tanpa antre
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-balance">
            Booking jadwal periksa,
            <br />
            <span className="text-primary">dalam hitungan menit</span>
          </h1>
          <p className="text-muted-foreground mt-4 text-base max-w-md mx-auto text-balance">
            Pilih poli, pilih dokter dan jadwal yang sesuai, lalu selesai —
            konfirmasi langsung dikirim ke email kamu.
          </p>
        </div>

        <StepPoli poliList={poliList} />

        <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-center">
          <p className="text-amber-900">
            <span className="font-medium">Catatan portofolio:</span> ini
            project demo. Email konfirmasi booking hanya bisa terkirim ke
            alamat email pemilik project (limitasi testing mode Resend).
          </p>
        </div>

        <div className="mt-6 flex items-center justify-center">
          <Link
            href="/cek-booking"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.3-4.3" />
            </svg>
            Sudah booking sebelumnya? Cek status di sini
          </Link>
        </div>
      </div>
    </main>
  );
}