import { SettingsModule } from "@/components/admin/admin-modules";
import { requireAdminPage } from "@/lib/admin/page-actor";

export default async function AdminSettingsPage() {
  const { permissions } = await requireAdminPage();
  return <SettingsModule permissions={permissions} />;
}
