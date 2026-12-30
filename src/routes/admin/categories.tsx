import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import AdminCategories from "@/pages/admin/AdminCategories";

export const Route = createFileRoute("/admin/categories")({
  head: () => routeHead("Categories", "Manage RONB Update editorial categories."),
  component: AdminCategories,
});
