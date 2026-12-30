import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import AdminAudit from "@/pages/admin/AdminAudit";

export const Route = createFileRoute("/admin/audit")({
  head: () => routeHead("Audit Log", "RONB Update newsroom activity records."),
  component: AdminAudit,
});
