import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import AboutLike from "@/pages/StaticPage";
import { sitePageOptions } from "@/lib/sitePage";

export const Route = createFileRoute("/advertise")({
  head: () => routeHead("विज्ञापन", "RONB Update मा विज्ञापनका लागि सम्पर्क जानकारी।", "website", "/advertise"),
  loader: ({ context }) => context.queryClient.prefetchQuery(sitePageOptions("advertise")),
  component: () => <AboutLike slug="advertise" />,
});
