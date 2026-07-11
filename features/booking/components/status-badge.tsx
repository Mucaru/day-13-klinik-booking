import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const statusStyles: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-800 hover:bg-amber-100",
  DIKONFIRMASI: "bg-emerald-100 text-emerald-800 hover:bg-emerald-100",
  SELESAI: "bg-indigo-100 text-indigo-800 hover:bg-indigo-100",
  DIBATALKAN: "bg-red-100 text-red-800 hover:bg-red-100",
};

const statusLabels: Record<string, string> = {
  PENDING: "Pending",
  DIKONFIRMASI: "Dikonfirmasi",
  SELESAI: "Selesai",
  DIBATALKAN: "Dibatalkan",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge className={cn("border-0", statusStyles[status])}>
      {statusLabels[status] ?? status}
    </Badge>
  );
}