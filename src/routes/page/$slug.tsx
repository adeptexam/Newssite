import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import StaticPage from "@/pages/StaticPage";

export const Route = createFileRoute("/page/$slug")({
  head: () => routeHead("जानकारी पृष्ठ", "RONB Update का प्रकाशित जानकारी पृष्ठहरू।", "article"),
  component: PageRoute,
});

function PageRoute() {
  const { slug } = Route.useParams();
  return <StaticPage slug={slug} custom />;
}
