import { createFileRoute } from "@tanstack/react-router";

/** Bounded scheduled import. The caller must send the private job token. */
export const Route = createFileRoute("/api/public/import-news")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const token = request.headers.get("x-job-token") ?? "";
        const { data: row } = await supabaseAdmin.from("job_tokens").select("token").eq("name", "news_import").maybeSingle();
        if (!row?.token || token.length !== row.token.length || token !== row.token) return new Response("Forbidden", { status: 403 });
        const { importFeeds } = await import("@/lib/edge/fetch-news.server");
        try {
          const result = await importFeeds(supabaseAdmin as never);
          // Keep this run dedicated to fresh stories; old-story upgrades are a separate owner action.
          return Response.json({ inserted: result.inserted, skipped: result.skipped, report: result.report, sources: result.report.length });
        } catch (e) {
          console.error("scheduled import failed", e instanceof Error ? e.message : e);
          return Response.json({ error: "Import failed" }, { status: 500 });
        }
      },
    },
  },
});
