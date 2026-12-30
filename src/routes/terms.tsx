import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import AboutLike from "@/pages/StaticPage";
import { sitePageOptions } from "@/lib/sitePage";

export const Route = createFileRoute("/terms")({
  head: () => routeHead("प्रयोगका सर्तहरू", "RONB Update वेबसाइट प्रयोगका नियम र सर्तहरू।", "website", "/terms"),
  loader: ({ context }) => context.queryClient.prefetchQuery(sitePageOptions("terms")),
  component: () => <AboutLike slug="terms" />,
});
