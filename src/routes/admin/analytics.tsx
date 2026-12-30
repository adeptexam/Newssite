import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import AdminAnalytics from "@/pages/admin/AdminAnalytics";

export const Route = createFileRoute("/admin/analytics")({
  head: () => routeHead("Analytics", "RONB Update readership and story analytics."),
  component: AdminAnalytics,
});
