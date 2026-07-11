"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldDescription,
} from "@/components/ui/field";
import { stepDataPasienSchema } from "../schema";
import type { z } from "zod";

type StepDataPasienOutput = z.output<typeof stepDataPasienSchema>;
type StepDataPasienFormValues = z.input<typeof stepDataPasienSchema>;

interface StepDataPasienProps {
  onSubmit: (data: StepDataPasienOutput) => void;
  onBack: () => void;
  isSubmitting: boolean;
}

export function StepDataPasien({
  onSubmit,
  onBack,
  isSubmitting,
}: StepDataPasienProps) {
  const form = useForm<
    StepDataPasienFormValues,
    unknown,
    StepDataPasienOutput
  >({
    resolver: zodResolver(stepDataPasienSchema),
    defaultValues: {
      namaPasien: "",
      noHp: "",
      email: "",
      keluhan: "",
    },
  });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup>
        <Controller
          name="namaPasien"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="namaPasien">Nama Lengkap Pasien</FieldLabel>
              <Input
                {...field}
                id="namaPasien"
                placeholder="Contoh: Ahmad Fauzi"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="tanggalLahir"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="tanggalLahir">Tanggal Lahir</FieldLabel>
              <Input
                id="tanggalLahir"
                type="date"
                value={field.value ? format(field.value as Date, "yyyy-MM-dd") : ""}
                onChange={(e) =>
                  field.onChange(e.target.value ? new Date(e.target.value) : undefined)
                }
                max={format(new Date(), "yyyy-MM-dd")}
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="noHp"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="noHp">Nomor HP (WhatsApp)</FieldLabel>
              <Input
                {...field}
                id="noHp"
                placeholder="08xxxxxxxxxx"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                {...field}
                id="email"
                type="email"
                placeholder="nama@email.com"
                aria-invalid={fieldState.invalid}
              />
              <FieldDescription>
                Kode booking dikirim ke email ini — tapi karena ini project
                demo, email hanya benar-benar terkirim ke alamat email
                pemilik project. Kode booking kamu tetap bisa dilihat di
                halaman berikutnya.
              </FieldDescription>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="keluhan"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="keluhan">Keluhan (opsional)</FieldLabel>
              <Textarea
                {...field}
                id="keluhan"
                placeholder="Ceritakan keluhan kamu secara singkat"
                rows={3}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <div className="flex gap-3">
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={onBack}
            disabled={isSubmitting}
          >
            Kembali
          </Button>
          <Button type="submit" className="flex-1" disabled={isSubmitting}>
            {isSubmitting ? "Memproses..." : "Konfirmasi Booking"}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}