"use client";
import { DropdownMenu, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { User } from "lucide-react";

export function UserNav() {
  return (
    <DropdownMenu>
        <DropdownMenuTrigger asChild>   
            <Button variant="secondary" size="sm" className={cn(
                "gap-1.5 rounded-md border-none px-2.5 shadow-none transition-[background-color,opacity] duration-200 delay-75",
            )}>
                <User className="size-4 stroke-[1.5]" />
            </Button>
        </DropdownMenuTrigger>
    </DropdownMenu>
  );
}