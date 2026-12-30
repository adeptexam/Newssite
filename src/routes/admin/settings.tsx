import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import AdminSettings from "@/pages/admin/AdminSettings";

export const Route = createFileRoute("/admin/settings")({
  head: () => routeHead("Settings", "Manage RONB Update site, news sources, and header and footer links."),
  component: AdminSettings,
});
