import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import AdminPages from "@/pages/admin/AdminPages";

export const Route = createFileRoute("/admin/pages")({
  head: () => routeHead("Pages", "Manage RONB Update public information pages."),
  component: AdminPages,
});
