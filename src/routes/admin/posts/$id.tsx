import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import AdminPostEditor from "@/pages/admin/AdminPostEditor";

export const Route = createFileRoute("/admin/posts/$id")({
  head: () => routeHead("Edit Story", "Edit a RONB Update newsroom story."),
  component: AdminPostEditor,
});
