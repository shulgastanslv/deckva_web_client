import { LibraryFillModule } from "@/components/admin/library-fill-module";
import { requireAdminPage } from "@/lib/admin/page-actor";

export default async function AdminLibraryPage() {
  const { permissions } = await requireAdminPage();
  return <LibraryFillModule permissions={permissions} />;
}
