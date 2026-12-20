import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { getStaffActor } from "@/lib/admin/guard";
import { permissionsFor } from "@/lib/admin/roles";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const actor = await getStaffActor();
  if (!actor) redirect("/studio");
  return (
    <AdminShell
      me={{
        id: actor.id,
        email: actor.email,
        name: actor.name,
        role: actor.role,
        permissions: [...permissionsFor(actor.role)],
      }}
    >
      <Suspense fallback={null}>{children}</Suspense>
    </AdminShell>
  );
}
