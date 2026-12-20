import { redirect } from "next/navigation";

import { getStaffActor } from "@/lib/admin/guard";
import { permissionsFor } from "@/lib/admin/roles";

export async function requireAdminPage() {
  const actor = await getStaffActor();
  if (!actor) redirect("/studio");
  return {
    actor,
    permissions: [...permissionsFor(actor.role)],
  };
}
