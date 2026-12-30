import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import AdminRoles from "@/pages/admin/AdminRoles";

export const Route = createFileRoute("/admin/roles")({
  head: () => routeHead("Roles and Permissions", "Manage RONB Update staff access and permissions."),
  component: AdminRoles,
});
