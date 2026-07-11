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
import { PoliFormDialog } from "./poli-form-dialog";
import { togglePoliActive } from "../actions";
import type { Poli } from "@/lib/generated/prisma";

interface PoliRow extends Poli {
  _count: { dokter: number };
}

export function PoliTable({ poliList }: { poliList: PoliRow[] }) {
  const router = useRouter();
  const [editingPoli, setEditingPoli] = useState<Poli | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  function openCreate() {
    setEditingPoli(null);
    setIsDialogOpen(true);
  }

  function openEdit(poli: Poli) {
    setEditingPoli(poli);
    setIsDialogOpen(true);
  }

  async function handleToggle(poli: PoliRow) {
    setTogglingId(poli.id);
    const result = await togglePoliActive(poli.id, !poli.isActive);
    setTogglingId(null);

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    toast.success(
      poli.isActive ? "Poli dinonaktifkan" : "Poli diaktifkan kembali"
    );
    router.refresh();
  }

  return (
    <>
      <div className="flex justify-end mb-4">
        <Button onClick={openCreate}>+ Tambah Poli</Button>
      </div>

      <div className="border rounded-lg overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama Poli</TableHead>
              <TableHead>Deskripsi</TableHead>
              <TableHead>Jumlah Dokter</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {poliList.map((poli) => (
              <TableRow key={poli.id}>
                <TableCell className="font-medium">{poli.nama}</TableCell>
                <TableCell className="text-muted-foreground text-sm max-w-xs truncate">
                  {poli.deskripsi}
                </TableCell>
                <TableCell>{poli._count.dokter}</TableCell>
                <TableCell>
                  <Badge variant={poli.isActive ? "default" : "secondary"}>
                    {poli.isActive ? "Aktif" : "Nonaktif"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEdit(poli)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant={poli.isActive ? "destructive" : "default"}
                    disabled={togglingId === poli.id}
                    onClick={() => handleToggle(poli)}
                  >
                    {poli.isActive ? "Nonaktifkan" : "Aktifkan"}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <PoliFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        poli={editingPoli}
      />
    </>
  );
}