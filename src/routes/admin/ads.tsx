import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import AdminAds from "@/pages/admin/AdminAds";

export const Route = createFileRoute("/admin/ads")({
  head: () => routeHead("Ads", "Manage RONB Update advertising placements and reports."),
  component: AdminAds,
});
