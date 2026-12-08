import { createFileRoute } from "@tanstack/react-router";
import AdminAudit from "@/pages/admin/AdminAudit";

export const Route = createFileRoute("/admin/audit")({
  component: AdminAudit,
});
