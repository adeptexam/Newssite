import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import AboutLike from "@/pages/StaticPage";
import { sitePageOptions } from "@/lib/sitePage";

export const Route = createFileRoute("/privacy")({
  head: () => routeHead("गोपनीयता नीति", "RONB Update को गोपनीयता र पाठक जानकारी सम्बन्धी नीति।", "website", "/privacy"),
  loader: ({ context }) => context.queryClient.prefetchQuery(sitePageOptions("privacy")),
  component: () => <AboutLike slug="privacy" />,
});
