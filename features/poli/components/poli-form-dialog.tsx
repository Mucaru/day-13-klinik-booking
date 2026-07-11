"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { poliSchema, type PoliInput } from "../schema";
import { createPoli, updatePoli } from "../actions";
import type { Poli } from "@/lib/generated/prisma";

interface PoliFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  poli?: Poli | null;
}

export function PoliFormDialog({
  open,
  onOpenChange,
  poli,
}: PoliFormDialogProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEdit = !!poli;

  const form = useForm<PoliInput>({
    resolver: zodResolver(poliSchema),
    defaultValues: { nama: "", deskripsi: "", isActive: true },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        nama: poli?.nama ?? "",
        deskripsi: poli?.deskripsi ?? "",
        isActive: poli?.isActive ?? true,
      });
    }
  }, [open, poli, form]);

  async function onSubmit(data: PoliInput) {
    setIsSubmitting(true);
    const result = isEdit
      ? await updatePoli(poli!.id, data)
      : await createPoli(data);
    setIsSubmitting(false);

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    toast.success(isEdit ? "Poli berhasil diupdate" : "Poli berhasil dibuat");
    onOpenChange(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Poli" : "Tambah Poli Baru"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              name="nama"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="nama">Nama Poli</FieldLabel>
                  <Input
                    {...field}
                    id="nama"
                    placeholder="Contoh: Poli Mata"
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="deskripsi"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="deskripsi">
                    Deskripsi (opsional)
                  </FieldLabel>
                  <Textarea
                    {...field}
                    id="deskripsi"
                    rows={3}
                    placeholder="Jelaskan singkat layanan poli ini"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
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