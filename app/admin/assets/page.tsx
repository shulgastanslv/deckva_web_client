import { AssetsModule } from "@/components/admin/admin-modules";
import { requireAdminPage } from "@/lib/admin/page-actor";

export default async function AdminAssetsPage() {
  const { permissions } = await requireAdminPage();
  return <AssetsModule permissions={permissions} />;
}
