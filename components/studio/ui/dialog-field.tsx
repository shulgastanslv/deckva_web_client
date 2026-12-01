import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Shared dialog field label — sentence case, muted, no uppercase. */
export const studioDialogFieldLabelClass =
  "text-[12px] font-normal text-muted-foreground";

export const studioDialogFieldStackClass = "space-y-1.5";

export function StudioDialogFieldLabel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={cn(studioDialogFieldLabelClass, className)}>{children}</span>
  );
}

export function StudioDialogField({
  label,
  children,
  className,
  action,
}: {
  label: ReactNode;
  children: ReactNode;
  className?: string;
  action?: ReactNode;
}) {
  return (
    <div className={cn(studioDialogFieldStackClass, className)}>
      {action ? (
        <div className="flex items-center justify-between gap-2">
          <StudioDialogFieldLabel>{label}</StudioDialogFieldLabel>
          {action}
        </div>
      ) : (
        <StudioDialogFieldLabel>{label}</StudioDialogFieldLabel>
      )}
      {children}
    </div>
  );
}
