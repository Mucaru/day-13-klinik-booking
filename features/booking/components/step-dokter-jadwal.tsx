"use client";

import { useEffect, useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  isValidBookingDate,
  DAY_INDEX_TO_HARI_PRAKTIK,
} from "@/lib/slot-calculator";
import { getAvailableSlotsAction } from "../actions";
import type { DokterWithJadwal } from "../types";
import type { HariPraktik } from "@/lib/generated/prisma";

interface StepDokterJadwalProps {
  dokterList: DokterWithJadwal[];
  onNext: (dokter: DokterWithJadwal, tanggal: Date, jamSlot: string) => void;
}

export function StepDokterJadwal({
  dokterList,
  onNext,
}: StepDokterJadwalProps) {
  const [selectedDokter, setSelectedDokter] =
    useState<DokterWithJadwal | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);

  useEffect(() => {
    setSelectedDate(undefined);
    setSelectedSlot(null);
    setAvailableSlots([]);
  }, [selectedDokter]);

  useEffect(() => {
    if (!selectedDokter || !selectedDate) return;

    setIsLoadingSlots(true);
    setSelectedSlot(null);

    getAvailableSlotsAction(selectedDokter.id, selectedDate)
      .then((result) => {
        if (result.success) {
          setAvailableSlots(result.data);
        } else {
          setAvailableSlots([]);
        }
      })
      .finally(() => setIsLoadingSlots(false));
  }, [selectedDokter, selectedDate]);

  function isDayDisabled(date: Date) {
    if (!isValidBookingDate(date)) return true;
    if (!selectedDokter) return true;

    const hari = DAY_INDEX_TO_HARI_PRAKTIK[date.getDay()] as HariPraktik;
    const practicedDays = new Set(selectedDokter.jadwal.map((j) => j.hari));
    return !practicedDays.has(hari);
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-medium mb-3">Pilih Dokter</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {dokterList.map((dokter) => (
            <Card
              key={dokter.id}
              onClick={() => setSelectedDokter(dokter)}
              className={cn(
                "cursor-pointer transition-colors hover:border-primary",
                selectedDokter?.id === dokter.id &&
                  "border-primary bg-primary/5 ring-1 ring-primary"
              )}
            >
              <CardContent className="py-4">
                <p className="font-medium">
                  {dokter.gelar} {dokter.nama}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {dokter.jadwal.length} hari praktik / minggu
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {selectedDokter && (
        <div>
          <h3 className="text-sm font-medium mb-3">Pilih Tanggal</h3>
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={setSelectedDate}
            disabled={isDayDisabled}
            className="rounded-lg border w-fit"
          />
        </div>
      )}

      {selectedDokter && selectedDate && (
        <div>
          <h3 className="text-sm font-medium mb-3">Pilih Jam</h3>
          {isLoadingSlots ? (
            <div className="grid grid-cols-4 gap-2">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-10" />
              ))}
            </div>
          ) : availableSlots.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Tidak ada slot tersedia pada tanggal ini. Coba tanggal lain.
            </p>
          ) : (
            <div className="grid grid-cols-4 gap-2">
              {availableSlots.map((slot) => (
                <Button
                  key={slot}
                  type="button"
                  variant={selectedSlot === slot ? "default" : "outline"}
                  onClick={() => setSelectedSlot(slot)}
                  size="sm"
                >
                  {slot}
                </Button>
              ))}
            </div>
          )}
        </div>
      )}

      <Button
        type="button"
        className="w-full"
        disabled={!selectedDokter || !selectedDate || !selectedSlot}
        onClick={() => {
          if (selectedDokter && selectedDate && selectedSlot) {
            onNext(selectedDokter, selectedDate, selectedSlot);
          }
        }}
      >
        Lanjut ke Data Pasien
      </Button>
    </div>
  );
}