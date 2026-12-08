import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/earnings")({
  beforeLoad: () => {
    throw redirect({ to: "/admin/settings", replace: true });
  },
});
