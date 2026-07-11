"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Stepper } from "@/components/shared/stepper";
import { StepDokterJadwal } from "./step-dokter-jadwal";
import { StepDataPasien } from "./step-data-pasien";
import { createBooking } from "../actions";
import type { DokterWithJadwal, BookingStep } from "../types";
import type { Poli } from "@/lib/generated/prisma";

interface BookingWizardProps {
  poli: Poli;
  dokterList: DokterWithJadwal[];
}

interface JadwalSelection {
  dokter: DokterWithJadwal;
  tanggalPeriksa: Date;
  jamSlot: string;
}

const STEP_LABELS = ["Dokter & Jadwal", "Data Pasien"];

export function BookingWizard({ poli, dokterList }: BookingWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState<Extract<BookingStep, "dokter-jadwal" | "data-pasien">>(
    "dokter-jadwal"
  );
  const [jadwalSelection, setJadwalSelection] = useState<JadwalSelection | null>(
    null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (dokterList.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">
          Belum ada dokter tersedia untuk poli ini. Silakan pilih poli lain.
        </p>
      </div>
    );
  }

  const currentIndex = step === "dokter-jadwal" ? 0 : 1;

  return (
    <div>
      <Stepper steps={STEP_LABELS} currentIndex={currentIndex} />

      <div key={step} className="animate-in fade-in slide-in-from-right-3 duration-300">
        {step === "dokter-jadwal" && (
          <StepDokterJadwal
            dokterList={dokterList}
            onNext={(dokter, tanggalPeriksa, jamSlot) => {
              setJadwalSelection({ dokter, tanggalPeriksa, jamSlot });
              setStep("data-pasien");
            }}
          />
        )}

        {step === "data-pasien" && jadwalSelection && (
          <StepDataPasien
            isSubmitting={isSubmitting}
            onBack={() => setStep("dokter-jadwal")}
            onSubmit={async (dataPasien) => {
              setIsSubmitting(true);

              const result = await createBooking({
                ...dataPasien,
                poliId: poli.id,
                dokterId: jadwalSelection.dokter.id,
                tanggalPeriksa: jadwalSelection.tanggalPeriksa,
                jamSlot: jadwalSelection.jamSlot,
              });

              setIsSubmitting(false);

              if (!result.success) {
                toast.error(result.error);
                return;
              }

              toast.success("Booking berhasil dibuat!");
              router.push(`/booking/konfirmasi/${result.data.kode}`);
            }}
          />
        )}
      </div>
    </div>
  );
}