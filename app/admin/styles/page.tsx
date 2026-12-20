import { StylesModule } from "@/components/admin/admin-modules";
import { requireAdminPage } from "@/lib/admin/page-actor";

export default async function AdminStylesPage() {
  const { permissions } = await requireAdminPage();
  return <StylesModule permissions={permissions} />;
}
