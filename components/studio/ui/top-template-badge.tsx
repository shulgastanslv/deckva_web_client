import { CrownIcon as Crown } from "@/components/icons/crown";
import { cn } from "@/lib/utils";

/** Compact crown chip for community templates with >10 likes. */
export function TopTemplateBadge({
  label = "Top",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1 rounded-md bg-foreground/85 px-1.5 text-[11px] font-medium text-background",
        className,
      )}
      title={label}
    >
      <Crown
        className="size-3.5 text-amber-400"
        variant="solid"
        aria-hidden
      />
      <span className="pr-0.5">{label}</span>
    </span>
  );
}
