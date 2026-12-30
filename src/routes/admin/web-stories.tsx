import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import AdminWebStories from "@/pages/admin/AdminWebStories";

export const Route = createFileRoute("/admin/web-stories")({
  head: () => routeHead("Web Stories", "Create and manage RONB Update web stories."),
  component: AdminWebStories,
});
