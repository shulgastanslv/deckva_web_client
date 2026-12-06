"use client";

import { SidebarTip } from "@/components/canvas/sidebar-tip";
import { cn } from "@/lib/utils";
import { controlH } from "@/components/ui/control";

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  className,
}: {
  value: T;
  options: ReadonlyArray<{ id: T; label?: string; icon?: React.ElementType; title?: string }>;
  onChange: (id: T) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex rounded-md bg-muted/40 p-0.5", controlH, className)}>
      {options.map((opt) => {
        const Icon = opt.icon;
        const active = value === opt.id;
        const label = opt.title ?? opt.label ?? opt.id;
        return (
          <SidebarTip key={opt.id} label={label} className="h-full min-w-0 flex-1">
            <button
              type="button"
              aria-label={label}
              onClick={() => onChange(opt.id)}
              className={cn(
                "flex h-full w-full items-center justify-center gap-1.5 rounded-md text-[13px] font-normal transition-colors",
                active
                  ? "bg-background text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {Icon ? <Icon className="size-5" /> : null}
              {opt.label ? <span>{opt.label}</span> : null}
            </button>
          </SidebarTip>
        );
      })}
    </div>
  );
}

export function ToolCluster({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-0.5 rounded-md bg-muted/40 p-0.5", controlH, className)}>
      {children}
    </div>
  );
}
