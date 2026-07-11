import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main className="min-h-screen bg-muted/30 px-4 py-12 flex items-center justify-center">
      <div className="max-w-md w-full">
        <div className="text-center mb-6">
          <Skeleton className="h-6 w-32 mx-auto mb-3" />
          <Skeleton className="h-7 w-48 mx-auto" />
        </div>
        <Skeleton className="h-72 w-full rounded-lg" />
      </div>
    </main>
  );
}