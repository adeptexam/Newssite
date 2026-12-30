import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import AdminSettings from "@/pages/admin/AdminSettings";

export const Route = createFileRoute("/admin/header-footer")({
  head: () => routeHead("Header & Footer", "Edit the RONB Update header menu, footer links, logo and contact details."),
  component: () => <AdminSettings only="layout" />,
});
