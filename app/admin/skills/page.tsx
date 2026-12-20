import { SkillsModule } from "@/components/admin/admin-modules";
import { requireAdminPage } from "@/lib/admin/page-actor";

export default async function AdminSkillsPage() {
  const { permissions } = await requireAdminPage();
  return <SkillsModule permissions={permissions} />;
}
