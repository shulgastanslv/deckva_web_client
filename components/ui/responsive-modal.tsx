"use client";

import {
  createContext,
  useContext,
  type ComponentProps,
  type ReactNode,
} from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useIsPhone } from "@/hooks/use-is-phone";
import { cn } from "@/lib/utils";

type ModalSurface = "dialog" | "sheet";

const ModalSurfaceContext = createContext<ModalSurface>("dialog");

function useModalSurface() {
  return useContext(ModalSurfaceContext);
}

/**
 * Dialog on desktop, bottom Sheet (`rounded-2xl`) on phone.
 * Until hydration (`useIsPhone() === null`) renders Dialog to avoid mismatch.
 */
export function ResponsiveModal({
  open,
  onOpenChange,
  trigger,
  children,
  contentClassName,
  showCloseButton = true,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger?: ReactNode;
  children: ReactNode;
  contentClassName?: string;
  showCloseButton?: boolean;
}) {
  const isPhone = useIsPhone();
  const surface: ModalSurface = isPhone ? "sheet" : "dialog";

  if (surface === "sheet") {
    return (
      <ModalSurfaceContext.Provider value="sheet">
        <Sheet open={open} onOpenChange={onOpenChange}>
          {trigger ? <SheetTrigger asChild>{trigger}</SheetTrigger> : null}
          <SheetContent
            side="bottom"
            showCloseButton={showCloseButton}
            className={cn("rounded-2xl", contentClassName)}
          >
            {children}
          </SheetContent>
        </Sheet>
      </ModalSurfaceContext.Provider>
    );
  }

  return (
    <ModalSurfaceContext.Provider value="dialog">
      <Dialog open={open} onOpenChange={onOpenChange}>
        {trigger ? <DialogTrigger asChild>{trigger}</DialogTrigger> : null}
        <DialogContent
          showCloseButton={showCloseButton}
          className={contentClassName}
        >
          {children}
        </DialogContent>
      </Dialog>
    </ModalSurfaceContext.Provider>
  );
}

export function ResponsiveModalHeader({
  className,
  ...props
}: ComponentProps<"div">) {
  const surface = useModalSurface();
  if (surface === "sheet") return <SheetHeader className={className} {...props} />;
  return <DialogHeader className={className} {...props} />;
}

export function ResponsiveModalFooter({
  className,
  ...props
}: ComponentProps<"div">) {
  const surface = useModalSurface();
  if (surface === "sheet") return <SheetFooter className={className} {...props} />;
  return <DialogFooter className={className} {...props} />;
}

export function ResponsiveModalTitle({
  className,
  ...props
}: ComponentProps<typeof DialogTitle>) {
  const surface = useModalSurface();
  if (surface === "sheet") return <SheetTitle className={className} {...props} />;
  return <DialogTitle className={className} {...props} />;
}

export function ResponsiveModalDescription({
  className,
  ...props
}: ComponentProps<typeof DialogDescription>) {
  const surface = useModalSurface();
  if (surface === "sheet") {
    return <SheetDescription className={className} {...props} />;
  }
  return <DialogDescription className={className} {...props} />;
}
