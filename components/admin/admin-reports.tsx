"use client";

import { useEffect, useState } from "react";

import {
  listCommunityReports,
  setCommunityReportStatus,
  type CommunityReportItem,
} from "@/actions/reports";
import { Button } from "@/components/ui/button";

export function AdminReports() {
  const [items, setItems] = useState<CommunityReportItem[]>([]);

  const load = async () => {
    const res = await listCommunityReports();
    if (res.success) setItems(res.items);
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="pt-4">
      <h2 className="text-[18px] font-semibold tracking-tight">Reports</h2>
      <p className="mt-1 mb-4 text-[13px] text-muted-foreground">
        Templates flagged from the community preview.
      </p>
      {items.length === 0 ? (
        <p className="py-10 text-[13px] text-muted-foreground">Nothing here yet.</p>
      ) : (
        <ul className="flex max-w-[720px] flex-col gap-2">
          {items.map((item) => (
            <li key={item.id} className="rounded-md bg-muted/40 px-4 py-3">
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-[14px] font-medium">{item.projectTitle}</p>
                <span className="text-[11px] text-muted-foreground">{item.status}</span>
              </div>
              <p className="mt-1 text-[13px] text-foreground">{item.reason}</p>
              {item.details ? (
                <p className="mt-1 whitespace-pre-wrap text-[13px] text-muted-foreground">{item.details}</p>
              ) : null}
              <p className="mt-2 text-[11px] text-muted-foreground">
                {item.userName ?? item.userEmail} · {new Date(item.createdAt).toLocaleString()}
              </p>
              {item.status === "OPEN" ? (
                <div className="mt-2 flex gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    className="rounded-md text-[13px]"
                    onClick={() => void setCommunityReportStatus(item.id, "REVIEWED").then(load)}
                  >
                    Reviewed
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="rounded-md text-[13px]"
                    onClick={() => void setCommunityReportStatus(item.id, "DISMISSED").then(load)}
                  >
                    Dismiss
                  </Button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
