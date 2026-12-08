import { createFileRoute } from "@tanstack/react-router";
import AdminOldDrafts from "@/pages/admin/AdminOldDrafts";

export const Route = createFileRoute("/admin/old-drafts")({
  component: AdminOldDrafts,
});
