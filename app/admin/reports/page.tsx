import { ReportsModule } from "@/components/admin/admin-modules";
import { requireAdminPage } from "@/lib/admin/page-actor";

export default async function AdminReportsPage() {
  const { permissions } = await requireAdminPage();
  return <ReportsModule permissions={permissions} />;
}
