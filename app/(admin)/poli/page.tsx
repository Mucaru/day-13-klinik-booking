import { getAllPoliAdmin } from "@/features/poli/queries";
import { PoliTable } from "@/features/poli/components/poli-table";

export default async function PoliPage() {
  const poliList = await getAllPoliAdmin();

  return (
    <main className="p-6 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Kelola Poli</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {poliList.length} poli terdaftar
        </p>
      </div>

      <PoliTable poliList={poliList} />
    </main>
  );
}