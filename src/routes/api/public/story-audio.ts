import { createFileRoute } from "@tanstack/react-router";

/**
 * Called by the database when a story is published. Makes its ElevenLabs MP3 if the monthly allowance has room;
 * otherwise readers keep the free newsreader. The caller must send the private job token.
 */
export const Route = createFileRoute("/api/public/story-audio")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const token = request.headers.get("x-job-token") ?? "";
        const { data: row } = await supabaseAdmin.from("job_tokens").select("token").eq("name", "story_audio").maybeSingle();
        if (!row?.token || token.length !== row.token.length || token !== row.token) return new Response("Forbidden", { status: 403 });
        const body = (await request.json().catch(() => ({}))) as { post_id?: unknown };
        const postId = typeof body.post_id === "string" && /^[0-9a-f-]{36}$/i.test(body.post_id) ? body.post_id : null;
        if (!postId) return Response.json({ error: "post_id required" }, { status: 400 });
        const { makeStoryAudio } = await import("@/lib/edge/elevenlabs-audio.server");
        const result = await makeStoryAudio(supabaseAdmin as never, postId);
        return Response.json({ status: result.status });
      },
    },
  },
});
