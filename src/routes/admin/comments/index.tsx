import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import AdminComments from "@/pages/admin/AdminComments";

export const Route = createFileRoute("/admin/comments/")({
  head: () => routeHead("Comments", "Moderate RONB Update reader comments."),
  component: AdminComments,
});
