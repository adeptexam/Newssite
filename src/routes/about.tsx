import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import AboutLike from "@/pages/StaticPage";
import { sitePageOptions } from "@/lib/sitePage";

export const Route = createFileRoute("/about")({
  head: () => routeHead("हाम्रो बारेमा", "RONB Update को परिचय र सम्पादकीय उद्देश्य।", "website", "/about"),
  loader: ({ context }) => context.queryClient.prefetchQuery(sitePageOptions("about")),
  component: () => <AboutLike slug="about" />,
});
