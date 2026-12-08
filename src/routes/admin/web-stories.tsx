import { createFileRoute } from "@tanstack/react-router";
import AdminWebStories from "@/pages/admin/AdminWebStories";

export const Route = createFileRoute("/admin/web-stories")({
  component: AdminWebStories,
});
