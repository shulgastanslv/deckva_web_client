import type { ReactNode } from "react";

import { studioSectionTitleClass } from "@/components/studio/ui/studio-content";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export function StudioSectionHeader({
  title,
  hint,
  action,
  trailing,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
  trailing?: ReactNode;
}) {
  const heading = (
    <h2 className={studioSectionTitleClass}>{title}</h2>
  );

  return (
    <div className="mb-4 flex items-center justify-between gap-4">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        {hint ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <h2
                className={cn(studioSectionTitleClass, "cursor-default")}
              >
                {title}
              </h2>
            </TooltipTrigger>
            <TooltipContent side="bottom" sideOffset={6} className="max-w-64">
              {hint}
            </TooltipContent>
          </Tooltip>
        ) : (
          heading
        )}
        {action}
      </div>
      {trailing}
    </div>
  );
}
