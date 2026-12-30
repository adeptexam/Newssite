import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import AdminCommentHistory from "@/pages/admin/AdminCommentHistory";

export const Route = createFileRoute("/admin/comments/history")({
  head: () => routeHead("Comment History", "Review RONB Update comment moderation history."),
  component: AdminCommentHistory,
});
