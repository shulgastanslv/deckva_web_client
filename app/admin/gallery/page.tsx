import { GalleryModule } from "@/components/admin/admin-modules";
import { requireAdminPage } from "@/lib/admin/page-actor";

export default async function AdminGalleryPage() {
  const { permissions } = await requireAdminPage();
  return <GalleryModule permissions={permissions} />;
}
