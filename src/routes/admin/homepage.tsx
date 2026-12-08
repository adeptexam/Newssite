import { createFileRoute } from "@tanstack/react-router";
import AdminHomepage from "@/pages/admin/AdminHomepage";

export const Route = createFileRoute("/admin/homepage")({
  component: AdminHomepage,
});
