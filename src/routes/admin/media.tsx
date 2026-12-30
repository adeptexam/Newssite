import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import AdminMedia from "@/pages/admin/AdminMedia";

export const Route = createFileRoute("/admin/media")({
  head: () => routeHead("Media Library", "Manage RONB Update editorial media assets."),
  component: AdminMedia,
});
