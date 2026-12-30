import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import AdminDashboard from "@/pages/admin/AdminDashboard";

export const Route = createFileRoute("/admin/")({
  head: () => routeHead("Dashboard", "RONB Update newsroom dashboard and story reports."),
  component: AdminDashboard,
});
