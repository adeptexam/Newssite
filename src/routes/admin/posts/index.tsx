import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import AdminPosts from "@/pages/admin/AdminPosts";

export const Route = createFileRoute("/admin/posts/")({
  head: () => routeHead("All Posts", "Manage RONB Update published stories and drafts."),
  component: AdminPosts,
});
