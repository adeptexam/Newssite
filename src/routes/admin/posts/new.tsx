import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import AdminPostEditor from "@/pages/admin/AdminPostEditor";

export const Route = createFileRoute("/admin/posts/new")({
  head: () => routeHead("New Story", "Write a new RONB Update newsroom story."),
  component: AdminPostEditor,
});
