"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldLabel, FieldDescription } from "@/components/ui/field";

export default function CekBookingPage() {
  const router = useRouter();
  const [kode, setKode] = useState("");
  const [isChecking, setIsChecking] = useState(false);

  async function handleCheck(e: React.FormEvent) {
    e.preventDefault();

    const kodeTrimmed = kode.trim().toUpperCase();
    if (!kodeTrimmed) {
      toast.error("Masukkan kode booking terlebih dahulu");
      return;
    }

    setIsChecking(true);
    // Cek keberadaan booking lewat API route ringan sebelum redirect,
    // supaya user dapat feedback jelas kalau kode salah/tidak ditemukan
    // (bukan langsung lempar ke halaman 404).
    const res = await fetch(
      `/api/booking/cek?kode=${encodeURIComponent(kodeTrimmed)}`
    );
    const data = await res.json();
    setIsChecking(false);

    if (!data.found) {
      toast.error("Kode booking tidak ditemukan. Periksa kembali kode kamu.");
      return;
    }

    router.push(`/booking/konfirmasi/${kodeTrimmed}`);
  }

  return (
    <main className="min-h-screen bg-muted/30 px-4 py-12 flex items-center justify-center">
      <div className="max-w-sm w-full">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-semibold tracking-tight">
            Cek Status Booking
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Masukkan kode booking yang kamu terima lewat email
          </p>
        </div>

        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleCheck}>
              <Field>
                <FieldLabel htmlFor="kode">Kode Booking</FieldLabel>
                <Input
                  id="kode"
                  value={kode}
                  onChange={(e) => setKode(e.target.value)}
                  placeholder="BK-XXXXXX"
                  className="uppercase tracking-wider"
                  autoFocus
                />
                <FieldDescription>
                  Contoh: BK-8VX6ZL
                </FieldDescription>
              </Field>

              <Button
                type="submit"
                className="w-full mt-4"
                disabled={isChecking}
              >
                {isChecking ? "Mencari..." : "Cek Status"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-center mt-4">
          <Link
            href="/"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            ← Kembali ke beranda
          </Link>
        </p>
      </div>
    </main>
  );
}