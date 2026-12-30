import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import AdminLayout from "@/pages/admin/AdminLayout";

export const Route = createFileRoute("/admin")({
  head: () => routeHead("Newsroom", "RONB Update newsroom and editorial administration."),
  component: () => <AdminLayout />,
});
