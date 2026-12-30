import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import LatestPage from "@/pages/LatestPage";
import { publishedPostsOptions } from "@/hooks/useNews";

export const Route = createFileRoute("/latest")({
  head: () => routeHead("ताजा समाचार", "नेपाल र विश्वका पछिल्ला समाचार।", "website", "/latest"),
  loader: ({ context }) => context.queryClient.prefetchQuery(publishedPostsOptions(100)),
  component: LatestPage,
});
