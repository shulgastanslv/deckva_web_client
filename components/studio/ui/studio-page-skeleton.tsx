import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function StudioPageSkeleton({
  rows = 6,
  className,
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-2", className)} aria-hidden>
      {Array.from({ length: rows }, (_, index) => (
        <div
          key={index}
          className="flex items-center gap-3 rounded-md px-1 py-2.5"
        >
          <Skeleton className="size-10 shrink-0 rounded-md" />
          <div className="min-w-0 flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-[min(100%,14rem)]" />
            <Skeleton className="h-3 w-[min(100%,9rem)]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function StudioGridSkeleton({
  tiles = 8,
  className,
}: {
  tiles?: number;
  className?: string;
}) {
  return (
    <ul
      className={cn(
        "grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4",
        className,
      )}
      aria-hidden
    >
      {Array.from({ length: tiles }, (_, index) => (
        <li key={index}>
          <Skeleton className="aspect-[4/5] w-full rounded-md" />
        </li>
      ))}
    </ul>
  );
}
