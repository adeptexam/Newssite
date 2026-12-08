import { createFileRoute } from "@tanstack/react-router";

/**
 * Called by the database when a scheduled story publishes itself. Adds the missing summary and read-aloud audio
 * to stories that published themselves on schedule. The caller must send the private job token.
 */
export const Route = createFileRoute("/api/public/scheduled-extras")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const token = request.headers.get("x-job-token") ?? "";
        const { data: row } = await supabaseAdmin.from("job_tokens").select("token").eq("name", "scheduled_extras").maybeSingle();
        if (!row?.token || token.length !== row.token.length || token !== row.token) return new Response("Forbidden", { status: 403 });

        const key = process.env["LOVABLE_API_KEY"];
        if (!key) return Response.json({ error: "AI not configured" }, { status: 500 });
        const body = (await request.json().catch(() => ({}))) as { post_id?: unknown };
        const postId = typeof body.post_id === "string" && /^[0-9a-f-]{36}$/i.test(body.post_id) ? body.post_id : null;
        const since = new Date(Date.now() - 2 * 86400000).toISOString();
        let query = supabaseAdmin
          .from("posts").select("id")
          .eq("status", "published").eq("audio_status", "none")
          .not("scheduled_at", "is", null).gte("published_at", since);
        if (postId) query = query.eq("id", postId);
        const { data: due } = await query.order("published_at", { ascending: true }).limit(1);

        const { generateArticleExtras } = await import("@/lib/edge/article-audio.server");
        const done: string[] = [];
        for (const p of due ?? []) {
          try { await generateArticleExtras(supabaseAdmin as never, key, p.id); done.push(p.id); }
          catch (e) { console.error("scheduled extras failed", e instanceof Error ? e.message : e); await supabaseAdmin.from("posts").update({ audio_status: "failed" }).eq("id", p.id); }
        }
        return Response.json({ processed: done.length });
      },
    },
  },
});
