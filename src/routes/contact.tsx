import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import AboutLike from "@/pages/StaticPage";
import { sitePageOptions } from "@/lib/sitePage";

export const Route = createFileRoute("/contact")({
  head: () => routeHead("सम्पर्क", "RONB Update को सम्पर्क जानकारी।", "website", "/contact"),
  loader: ({ context }) => context.queryClient.prefetchQuery(sitePageOptions("contact")),
  component: () => <AboutLike slug="contact" />,
});
