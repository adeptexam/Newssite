import { createFileRoute } from "@tanstack/react-router";
import SearchPage from "@/pages/SearchPage";

export const Route = createFileRoute("/search")({
  head: () => ({ meta: [
    { title: "समाचार खोज | RONB Update" },
    { name: "description", content: "RONB Update का समाचार श्रेणी, प्रदेश र मितिअनुसार खोज्नुहोस्।" },
    { property: "og:title", content: "समाचार खोज | RONB Update" },
    { property: "og:description", content: "RONB Update का समाचार श्रेणी, प्रदेश र मितिअनुसार खोज्नुहोस्।" },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: SearchPage,
});
