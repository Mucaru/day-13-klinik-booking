import Link from "next/link";
import type { Poli } from "@/lib/generated/prisma";
import { getPoliIcon } from "./poli-icons";

export function StepPoli({ poliList }: { poliList: Poli[] }) {
  if (poliList.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">
          Belum ada poli yang tersedia saat ini.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {poliList.map((poli, index) => {
        const Icon = getPoliIcon(poli.nama);
        return (
          <Link
            key={poli.id}
            href={`/booking/${poli.id}`}
            className="group relative flex items-start gap-4 rounded-2xl border bg-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md hover:shadow-primary/5 animate-in fade-in slide-in-from-bottom-2"
            style={{ animationDelay: `${index * 60}ms`, animationFillMode: "backwards" }}
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <Icon />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-medium leading-tight">{poli.nama}</h3>
              <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                {poli.deskripsi}
              </p>
            </div>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mt-1 h-4 w-4 shrink-0 text-muted-foreground/50 transition-all group-hover:translate-x-0.5 group-hover:text-primary"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </Link>
        );
      })}
    </div>
  );
}