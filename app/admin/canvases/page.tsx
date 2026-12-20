import { CanvasesModule } from "@/components/admin/admin-modules";
import { requireAdminPage } from "@/lib/admin/page-actor";

export default async function AdminCanvasesPage() {
  const { permissions } = await requireAdminPage();
  return <CanvasesModule permissions={permissions} />;
}
