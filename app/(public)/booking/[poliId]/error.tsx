"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="min-h-screen bg-muted/30 px-4 py-12 flex items-center justify-center">
      <div className="max-w-sm text-center">
        <h2 className="text-lg font-semibold mb-2">Terjadi Kesalahan</h2>
        <p className="text-sm text-muted-foreground mb-6">
          Maaf, terjadi masalah saat memuat halaman ini. Coba lagi atau kembali
          ke halaman utama.
        </p>
        <div className="flex gap-3 justify-center">
          <Button
            render={<Link href="/" />}
            variant="outline"
            nativeButton={false}
          >
            Ke Beranda
          </Button>
          <Button onClick={reset}>Coba Lagi</Button>
        </div>
      </div>
    </main>
  );
}