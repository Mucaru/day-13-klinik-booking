import { notFound } from "next/navigation";
import Link from "next/link";
import { getPoliById, getDokterByPoli } from "@/features/booking/queries";
import { BookingWizard } from "@/features/booking/components/booking-wizard";
import { getPoliIcon } from "@/features/booking/components/poli-icons";

export const dynamic = "force-dynamic";

export default async function BookingPoliPage({
  params,
}: {
  params: Promise<{ poliId: string }>;
}) {
  const { poliId } = await params;
  const poli = await getPoliById(poliId);

  if (!poli) {
    notFound();
  }

  const dokterList = await getDokterByPoli(poliId);
  const Icon = getPoliIcon(poli.nama);

  return (
    <main className="min-h-screen bg-gradient-to-b from-primary/5 via-background to-background px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
          Pilih poli lain
        </Link>

        <div className="flex items-center gap-4 mb-8">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Icon />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {poli.nama}
            </h1>
            <p className="text-muted-foreground text-sm mt-0.5">
              {poli.deskripsi}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-5 sm:p-7">
          <BookingWizard poli={poli} dokterList={dokterList} />
        </div>
      </div>
    </main>
  );
}