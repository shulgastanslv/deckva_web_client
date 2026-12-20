import { BrandKitsModule } from "@/components/admin/admin-modules";
import { requireAdminPage } from "@/lib/admin/page-actor";

export default async function AdminBrandKitsPage() {
  const { permissions } = await requireAdminPage();
  return <BrandKitsModule permissions={permissions} />;
}
