"use client";

import { useCallback, useEffect, useState } from "react";
import { ExternalLinkIcon as ExternalLink } from "@/components/icons/external-link";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { SearchIcon as Search } from "@/components/icons/search";
import Link from "next/link";

import {
  adminRemoveCommunityProject,
  listCommunityProjects,
  setCommunityReviewStatus,
  type CommunityProjectListItem,
  type CommunityReviewStatus,
} from "@/actions/community";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { controlH } from "@/components/ui/control";

export function AdminCommunity() {
  const [projects, setProjects] = useState<CommunityProjectListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<CommunityReviewStatus | "all">("PENDING");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setMessage(null);
    try {
      const res = await listCommunityProjects({
        search: search.trim() || undefined,
        status,
      });
      if (!res.success) {
        setProjects([]);
        setMessage("Failed to load community projects");
        return;
      }
      setProjects(res.projects);
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      void load();
    }, search ? 220 : 0);
    return () => window.clearTimeout(t);
  }, [load, search]);

  const review = async (
    id: string,
    next: Exclude<CommunityReviewStatus, "DRAFT">,
  ) => {
    setBusyId(id);
    setMessage(null);
    try {
      const res = await setCommunityReviewStatus(id, next);
      if (!res.success) {
        setMessage("Failed to update status");
        return;
      }
      setMessage(next === "APPROVED" ? "Approved" : "Updated");
      await load();
    } finally {
      setBusyId(null);
    }
  };

  const removeFromCommunity = async (item: CommunityProjectListItem) => {
    if (
      !window.confirm(
        `Remove “${item.title}” from Community? The owner keeps the project.`,
      )
    ) {
      return;
    }
    setBusyId(item.id);
    setMessage(null);
    try {
      const res = await adminRemoveCommunityProject(item.id);
      if (!res.success) {
        setMessage("Failed to remove from Community");
        return;
      }
      setMessage("Removed from Community");
      await load();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="flex w-full max-w-[720px] flex-col gap-4 px-0 py-8">
      <div>
        <h2 className="text-[18px] font-semibold tracking-tight text-foreground">
          Community moderation
        </h2>
        <p className="mt-1 text-[13px] text-muted-foreground">
          Approve, reject, or remove public carousel submissions.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search community"
            className="rounded-md border-none bg-muted/40 pl-10 shadow-none"
          />
        </div>
        <Select
          value={status}
          onValueChange={(v) => setStatus(v as CommunityReviewStatus | "all")}
        >
 <SelectTrigger className="w-[140px] rounded-md border-none bg-muted/40 font-normal shadow-none hover:bg-muted/60">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="PENDING">Pending</SelectItem>
            <SelectItem value="APPROVED">Approved</SelectItem>
            <SelectItem value="REJECTED">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {message ? (
        <p className="text-[13px] text-muted-foreground">{message}</p>
      ) : null}

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="size-4 animate-spin text-muted-foreground" />
        </div>
      ) : projects.length === 0 ? (
        <p className="py-12 text-center text-[13px] text-muted-foreground">
          No submissions found.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {projects.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center gap-3 rounded-2xl bg-muted/30 px-4 py-3"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-medium text-foreground">
                  {item.title}
                </p>
                <p className="text-[12px] text-muted-foreground">
                  {item.authorName ?? "Unknown"} · {item.communityStatus}
                </p>
              </div>
              <Link
                href={`/view/${item.id}`}
                target="_blank"
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-3.5 text-[13px] font-normal text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  controlH,
                )}
              >
                <ExternalLink className="size-3.5" />
                View
              </Link>
              <div className="flex flex-wrap gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  className={cn(
                    "rounded-md",
                    item.communityStatus === "APPROVED" && "opacity-50",
                  )}
                  disabled={busyId === item.id}
                  onClick={() => void review(item.id, "APPROVED")}
                >
                  Approve
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="rounded-md"
                  disabled={busyId === item.id}
                  onClick={() => void review(item.id, "REJECTED")}
                >
                  Reject
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="rounded-md text-destructive hover:text-destructive"
                  disabled={busyId === item.id}
                  onClick={() => void removeFromCommunity(item)}
                >
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
