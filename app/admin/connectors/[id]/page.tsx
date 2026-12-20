import { ConnectorDetail } from "@/components/admin/admin-modules";
import { requireAdminPage } from "@/lib/admin/page-actor";

export default async function AdminConnectorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { permissions } = await requireAdminPage();
  return <ConnectorDetail id={id} canWrite={permissions.includes("connectors.write")} />;
}
