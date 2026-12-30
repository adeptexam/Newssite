import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import AdminUsers from "@/pages/admin/AdminUsers";

export const Route = createFileRoute("/admin/users")({
  head: () => routeHead("Users", "Manage RONB Update newsroom accounts."),
  component: AdminUsers,
});
