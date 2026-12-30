import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

type Ctx = { supabase: { rpc: (f: string, a: Record<string, unknown>) => PromiseLike<{ data: unknown }> }; userId: string };
/** Story audio spends the ElevenLabs allowance, so only admins and superadmins may see or steer it. */
async function assertAdmin(context: Ctx) {
  const [{ data: a }, { data: s }] = await Promise.all([
    context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" }),
    context.supabase.rpc("has_role", { _user_id: context.userId, _role: "superadmin" }),
  ]);
  if (!a && !s) throw new Error("Only admins can manage story audio");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin as never;
}
const isId = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v);

export const getStoryAudioDashboard = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const db = await assertAdmin(context as unknown as Ctx);
  const { storyAudioDashboard } = await import("./edge/elevenlabs-audio.server");
  return storyAudioDashboard(db);
});

/** Adds stories to the queue (most visited, next of the week, or chosen ones) and starts the next few. */
export const queueStoryAudioFn = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((i: { mode?: string; ids?: string[] }) => {
    const ids = Array.isArray(i?.ids) ? i.ids.filter(isId).slice(0, 50) : [];
    const mode: "top" | "next" | "run" | null =
      i?.mode === "top" || i?.mode === "next" || i?.mode === "run" ? i.mode : null;
    if (!mode && !ids.length) throw new Error("Nothing to queue");
    return { mode, ids };
  })
  .handler(async ({ data, context }) => {
    const db = await assertAdmin(context as unknown as Ctx);
    const { queueStoryAudio, startStoryAudio } = await import("./edge/elevenlabs-audio.server");
    const added = data.mode === "run" ? 0
      : await queueStoryAudio(
          db,
          data.mode === "top" || data.mode === "next" ? { mode: data.mode } : { ids: data.ids },
          (context as unknown as Ctx).userId,
        );
    const started = await startStoryAudio(db, 3);
    return { added, started };
  });

export const unqueueStoryAudioFn = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((i: { ids?: string[]; all?: boolean }) => ({ all: !!i?.all, ids: Array.isArray(i?.ids) ? i.ids.filter(isId).slice(0, 200) : [] }))
  .handler(async ({ data, context }) => {
    const db = await assertAdmin(context as unknown as Ctx);
    const { unqueueStoryAudio } = await import("./edge/elevenlabs-audio.server");
    if (data.all || data.ids.length) await unqueueStoryAudio(db, data.all ? "all" : data.ids);
    return { ok: true };
  });
