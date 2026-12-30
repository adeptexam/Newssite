import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import AdminHomepage from "@/pages/admin/AdminHomepage";

export const Route = createFileRoute("/admin/homepage")({
  head: () => routeHead("Homepage Sections", "Manage RONB Update homepage story sections."),
  component: AdminHomepage,
});
