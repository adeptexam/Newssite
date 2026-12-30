import { createFileRoute, redirect } from "@tanstack/react-router";

/** Old Drafts now lives in All Posts → Draft. */
export const Route = createFileRoute("/admin/old-drafts")({
  beforeLoad: () => { throw redirect({ to: "/admin/posts" }); },
});
