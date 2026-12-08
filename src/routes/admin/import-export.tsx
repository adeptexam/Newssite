import { createFileRoute } from "@tanstack/react-router";
import AdminImportExport from "@/pages/admin/AdminImportExport";

export const Route = createFileRoute("/admin/import-export")({
  component: AdminImportExport,
});
