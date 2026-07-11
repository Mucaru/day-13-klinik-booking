import { getAllDokterAdmin } from "@/features/dokter/queries";
import { getActivePoli } from "@/features/booking/queries";
import { DokterTable } from "@/features/dokter/components/dokter-table";

export default async function DokterPage() {
  const [dokterList, poliList] = await Promise.all([
    getAllDokterAdmin(),
    getActivePoli(),
  ]);

  return (
    <main className="p-6 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">
          Kelola Dokter
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          {dokterList.length} dokter terdaftar
        </p>
      </div>

      <DokterTable dokterList={dokterList} poliList={poliList} />
    </main>
  );
}