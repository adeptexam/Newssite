import { createFileRoute } from "@tanstack/react-router";
import StaticPage from "@/pages/StaticPage";

export const Route = createFileRoute("/page/$slug")({
  head: () => ({ meta: [{ title: "RONB Update" }, { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" }] }),
  component: PageRoute,
});

function PageRoute() {
  const { slug } = Route.useParams();
  return <StaticPage slug={slug} custom />;
}
