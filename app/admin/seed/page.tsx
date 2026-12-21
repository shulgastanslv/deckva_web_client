import { redirect } from "next/navigation";

import { AdminSeedModule } from "@/components/admin/admin-seed";
import { requireAdminPage } from "@/lib/admin/page-actor";

export default async function AdminSeedPage() {
  const { permissions } = await requireAdminPage();
  if (!permissions.includes("seed.write")) redirect("/admin");
  return <AdminSeedModule />;
}
