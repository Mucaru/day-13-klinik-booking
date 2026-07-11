"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { dokterSchema, type DokterInput, type JadwalItemInput } from "../schema";
import { createDokter, updateDokter } from "../actions";
import type { Dokter, JadwalDokter, Poli, HariPraktik } from "@/lib/generated/prisma";

const HARI_LIST: HariPraktik[] = [
  "SENIN",
  "SELASA",
  "RABU",
  "KAMIS",
  "JUMAT",
  "SABTU",
  "MINGGU",
];

const HARI_LABEL: Record<HariPraktik, string> = {
  SENIN: "Senin",
  SELASA: "Selasa",
  RABU: "Rabu",
  KAMIS: "Kamis",
  JUMAT: "Jumat",
  SABTU: "Sabtu",
  MINGGU: "Minggu",
};

function buildDefaultJadwal(existing?: JadwalDokter[]): JadwalItemInput[] {
  return HARI_LIST.map((hari) => {
    const found = existing?.find((j) => j.hari === hari);
    return {
      hari,
      aktif: !!found,
      jamMulai: found?.jamMulai ?? "08:00",
      jamSelesai: found?.jamSelesai ?? "14:00",
      kuotaSlot: found?.kuotaSlot ?? 1,
    };
  });
}

interface DokterFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dokter?: (Dokter & { jadwal: JadwalDokter[] }) | null;
  poliList: Poli[];
}

export function DokterFormDialog({
  open,
  onOpenChange,
  dokter,
  poliList,
}: DokterFormDialogProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [jadwalList, setJadwalList] = useState<JadwalItemInput[]>(
    buildDefaultJadwal()
  );
  const isEdit = !!dokter;

  const form = useForm<DokterInput>({
    resolver: zodResolver(dokterSchema),
    defaultValues: { nama: "", gelar: "", poliId: "", isActive: true },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        nama: dokter?.nama ?? "",
        gelar: dokter?.gelar ?? "",
        poliId: dokter?.poliId ?? "",
        isActive: dokter?.isActive ?? true,
      });
      setJadwalList(buildDefaultJadwal(dokter?.jadwal));
    }
  }, [open, dokter, form]);

  function updateJadwalItem(index: number, patch: Partial<JadwalItemInput>) {
    setJadwalList((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  }

  async function onSubmit(data: DokterInput) {
    setIsSubmitting(true);
    const result = isEdit
      ? await updateDokter(dokter!.id, data, jadwalList)
      : await createDokter(data, jadwalList);
    setIsSubmitting(false);

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    toast.success(
      isEdit ? "Dokter berhasil diupdate" : "Dokter berhasil ditambahkan"
    );
    onOpenChange(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Dokter" : "Tambah Dokter Baru"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <div className="grid grid-cols-2 gap-3">
              <Controller
                name="gelar"
                control={form.control}
                render={({ field }) => (
                  <Field>
                    <FieldLabel htmlFor="gelar">Gelar</FieldLabel>
                    <Input {...field} id="gelar" placeholder="dr. / drg." />
                  </Field>
                )}
              />
              <Controller
                name="nama"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="nama">Nama</FieldLabel>
                    <Input
                      {...field}
                      id="nama"
                      placeholder="Nama dokter"
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>

            <Controller
              name="poliId"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Poli</FieldLabel>
                  <Select
                    items={poliList.map((poli) => ({
                      value: poli.id,
                      label: poli.nama,
                    }))}
                    value={field.value}
                    onValueChange={(value) => field.onChange(value ?? "")}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih poli" />
                    </SelectTrigger>
                    <SelectContent>
                      {poliList.map((poli) => (
                        <SelectItem key={poli.id} value={poli.id}>
                          {poli.nama}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <div>
              <FieldLabel className="mb-2 block">Jadwal Praktik</FieldLabel>
              <div className="space-y-2 border rounded-lg p-3">
                {jadwalList.map((item, index) => (
                  <div
                    key={item.hari}
                    className="flex items-center gap-2 text-sm"
                  >
                    <Checkbox
                      checked={item.aktif}
                      onCheckedChange={(checked) =>
                        updateJadwalItem(index, { aktif: !!checked })
                      }
                    />
                    <span className="w-16 shrink-0">
                      {HARI_LABEL[item.hari]}
                    </span>
                    <Input
                      type="time"
                      value={item.jamMulai}
                      disabled={!item.aktif}
                      onChange={(e) =>
                        updateJadwalItem(index, { jamMulai: e.target.value })
                      }
                      className="h-8"
                    />
                    <span className="text-muted-foreground">–</span>
                    <Input
                      type="time"
                      value={item.jamSelesai}
                      disabled={!item.aktif}
                      onChange={(e) =>
                        updateJadwalItem(index, {
                          jamSelesai: e.target.value,
                        })
                      }
                      className="h-8"
                    />
                  </div>
                ))}
              </div>
            </div>
          </FieldGroup>

          <DialogFooter className="mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Menyimpan..." : "Simpan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}