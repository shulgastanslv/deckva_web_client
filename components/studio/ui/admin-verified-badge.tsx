import { cn } from "@/lib/utils";

/** Blue verified check shown next to platform admin names. */
export function AdminVerifiedBadge({
  className,
  label = "Admin",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <svg
      className={cn("size-3.5 shrink-0 text-[#0095f6]", className)}
      viewBox="0 0 12 12"
      fill="currentColor"
      aria-label={label}
      role="img"
    >
      <path d="M6 0a6 6 0 1 1 0 12A6 6 0 0 1 6 0Zm2.4 4.05L5.2 7.35 3.6 5.8l-.85.85 2.45 2.4 4-4.15-.8-.85Z" />
    </svg>
  );
}
