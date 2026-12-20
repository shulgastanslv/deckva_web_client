import { JobsModule } from "@/components/admin/admin-modules";
import { requireAdminPage } from "@/lib/admin/page-actor";

export default async function AdminJobsPage() {
  const { permissions } = await requireAdminPage();
  return <JobsModule permissions={permissions} />;
}
