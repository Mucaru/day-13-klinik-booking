"use client";

import { useEffect } from "react";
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
    <main className="p-8 flex items-center justify-center">
      <div className="max-w-sm text-center">
        <h2 className="text-lg font-semibold mb-2">Terjadi Kesalahan</h2>
        <p className="text-sm text-muted-foreground mb-6">
          Gagal memuat data. Coba muat ulang halaman ini.
        </p>
        <Button onClick={reset}>Coba Lagi</Button>
      </div>
    </main>
  );
}