"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DokterFormDialog } from "./dokter-form-dialog";
import { toggleDokterActive } from "../actions";
import type { Dokter, JadwalDokter, Poli } from "@/lib/generated/prisma";

const HARI_SHORT: Record<string, string> = {
  SENIN: "Sen",
  SELASA: "Sel",
  RABU: "Rab",
  KAMIS: "Kam",
  JUMAT: "Jum",
  SABTU: "Sab",
  MINGGU: "Min",
};

interface DokterRow extends Dokter {
  poli: { nama: string };
  jadwal: JadwalDokter[];
}

export function DokterTable({
  dokterList,
  poliList,
}: {
  dokterList: DokterRow[];
  poliList: Poli[];
}) {
  const router = useRouter();
  const [editingDokter, setEditingDokter] = useState<
    (Dokter & { jadwal: JadwalDokter[] }) | null
  >(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  function openCreate() {
    setEditingDokter(null);
    setIsDialogOpen(true);
  }

  function openEdit(dokter: DokterRow) {
    setEditingDokter(dokter);
    setIsDialogOpen(true);
  }

  async function handleToggle(dokter: DokterRow) {
    setTogglingId(dokter.id);
    const result = await toggleDokterActive(dokter.id, !dokter.isActive);
    setTogglingId(null);

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    toast.success(
      dokter.isActive ? "Dokter dinonaktifkan" : "Dokter diaktifkan kembali"
    );
    router.refresh();
  }

  return (
    <>
      <div className="flex justify-end mb-4">
        <Button onClick={openCreate} disabled={poliList.length === 0}>
          + Tambah Dokter
        </Button>
      </div>

      {poliList.length === 0 && (
        <p className="text-sm text-amber-700 bg-amber-50 rounded-lg p-3 mb-4">
          Belum ada poli aktif. Tambah poli dulu sebelum bisa menambah dokter.
        </p>
      )}

      <div className="border rounded-lg overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Dokter</TableHead>
              <TableHead>Poli</TableHead>
              <TableHead>Jadwal</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {dokterList.map((dokter) => (
              <TableRow key={dokter.id}>
                <TableCell className="font-medium">
                  {dokter.gelar} {dokter.nama}
                </TableCell>
                <TableCell>{dokter.poli.nama}</TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {dokter.jadwal.length === 0
                    ? "-"
                    : dokter.jadwal
                        .map((j) => HARI_SHORT[j.hari])
                        .join(", ")}
                </TableCell>
                <TableCell>
                  <Badge variant={dokter.isActive ? "default" : "secondary"}>
                    {dokter.isActive ? "Aktif" : "Nonaktif"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEdit(dokter)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant={dokter.isActive ? "destructive" : "default"}
                    disabled={togglingId === dokter.id}
                    onClick={() => handleToggle(dokter)}
                  >
                    {dokter.isActive ? "Nonaktifkan" : "Aktifkan"}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <DokterFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        dokter={editingDokter}
        poliList={poliList}
      />
    </>
  );
}