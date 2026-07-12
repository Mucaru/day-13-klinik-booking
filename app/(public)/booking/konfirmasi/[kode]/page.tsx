import { notFound } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { getBookingByKode } from "@/features/booking/queries";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/features/booking/components/status-badge";

export const dynamic = "force-dynamic";

export default async function KonfirmasiBookingPage({
  params,
}: {
  params: Promise<{ kode: string }>;
}) {
  const { kode } = await params;
  const booking = await getBookingByKode(kode);

  if (!booking) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-primary/5 via-background to-background px-4 py-12 flex items-center justify-center">
      <div className="max-w-sm w-full">
        <div className="text-center mb-6 animate-in fade-in zoom-in-95 duration-500">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-7 w-7 text-emerald-600"
            >
              <path d="M20 6L9 17l-5-5" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold tracking-tight">
            Terima kasih, {booking.namaPasien.split(" ")[0]}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Booking kamu sudah kami terima
          </p>
        </div>

        {/* Kartu tiket */}
        <div className="relative animate-in fade-in slide-in-from-bottom-3 duration-500 delay-150 fill-mode-backwards">
          <div className="rounded-t-2xl border border-b-0 bg-card px-6 pt-6 pb-5 text-center">
            <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">
              Kode Booking
            </p>
            <p className="text-3xl font-bold text-primary tracking-[0.15em]">
              {booking.kode}
            </p>
            <div className="mt-3 flex justify-center">
              <StatusBadge status={booking.status} />
            </div>
          </div>

          {/* Perforasi / notch */}
          <div className="relative flex items-center">
            <div className="absolute -left-4 h-8 w-8 rounded-full bg-background border" />
            <div className="flex-1 border-t border-dashed mx-4" />
            <div className="absolute -right-4 h-8 w-8 rounded-full bg-background border" />
          </div>

          <div className="rounded-b-2xl border border-t-0 bg-card px-6 py-5">
            <dl className="text-sm space-y-2.5">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Poli</dt>
                <dd className="font-medium">{booking.poli.nama}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Dokter</dt>
                <dd className="font-medium">
                  {booking.dokter.gelar} {booking.dokter.nama}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Tanggal</dt>
                <dd className="font-medium">
                  {format(booking.tanggalPeriksa, "EEEE, d MMMM yyyy", {
                    locale: id,
                  })}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Jam</dt>
                <dd className="font-medium">{booking.jamSlot} WIB</dd>
              </div>
            </dl>
          </div>
        </div>

        <p className="text-xs text-center text-muted-foreground mt-5">
          Detail booking ini juga sudah kami kirim ke email kamu.
        </p>

        <Button
          render={<Link href="/" />}
          variant="outline"
          nativeButton={false}
          className="w-full mt-4"
        >
          Buat Booking Baru
        </Button>
      </div>
    </main>
  );
}