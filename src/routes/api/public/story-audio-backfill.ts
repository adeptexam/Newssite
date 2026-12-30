import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

/**
 * Hourly scheduled job: queues last week's newest stories that still lack the current ElevenLabs voice.
 * It returns at once; the database queue calls the story-audio route, which enforces the monthly allowance.
 */
export const Route = createFileRoute("/api/public/story-audio-backfill")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authFailure = await authenticateCronRequest(request);
        if (authFailure) return authFailure;
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { storyAudioBackfillIds } = await import("@/lib/edge/elevenlabs-audio.server");
        const ids = await storyAudioBackfillIds(supabaseAdmin as never);
        if (ids.length) {
          const { error } = await supabaseAdmin.rpc("queue_story_audio", { _ids: ids });
          if (error) {
            console.error("story audio queue failed", error.message);
            return Response.json({ error: "Queue failed" }, { status: 500 });
          }
        }
        return Response.json({ queued: ids.length });
      },
    },
  },
});
