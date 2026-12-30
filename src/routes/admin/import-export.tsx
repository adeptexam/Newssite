import { routeHead } from "@/lib/routeHead";
import { createFileRoute } from "@tanstack/react-router";
import AdminImportExport from "@/pages/admin/AdminImportExport";

export const Route = createFileRoute("/admin/import-export")({
  head: () => routeHead("Import and Export", "Import and export RONB Update editorial stories."),
  component: AdminImportExport,
});
