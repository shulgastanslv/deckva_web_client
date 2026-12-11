import { AdminVerifiedBadge } from "@/components/studio/ui/admin-verified-badge";
import { StudioAvatar } from "@/components/studio/ui/studio-avatar";
import { cn } from "@/lib/utils";

export function StudioProjectOwner({
  name,
  image,
  verified = false,
  className,
  showName = true,
}: {
  name: string | null | undefined;
  image?: string | null;
  /** Platform admin — blue check next to the name. */
  verified?: boolean;
  className?: string;
  showName?: boolean;
}) {
  const label = name?.trim() || "You";

  return (
    <span className={cn("inline-flex min-w-0 items-center gap-2", className)}>
      <StudioAvatar
        name={label}
        src={image}
        className="size-5 shrink-0 text-[9px]"
      />
      {showName ? (
        <span className="inline-flex min-w-0 items-center gap-1">
          <span className="truncate text-[13px] leading-5 text-muted-foreground">
            {label}
          </span>
          {verified ? <AdminVerifiedBadge className="size-3" /> : null}
        </span>
      ) : null}
    </span>
  );
}
