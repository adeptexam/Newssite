import { createFileRoute } from "@tanstack/react-router";
import AdminCommentHistory from "@/pages/admin/AdminCommentHistory";

export const Route = createFileRoute("/admin/comments/history")({
  component: AdminCommentHistory,
});
