import { UsersModule } from "@/components/admin/admin-modules";
import { requireAdminPage } from "@/lib/admin/page-actor";

export default async function AdminUsersPage() {
  const { permissions } = await requireAdminPage();
  return <UsersModule permissions={permissions} />;
}
