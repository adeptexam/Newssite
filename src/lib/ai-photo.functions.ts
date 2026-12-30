import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** One-click editorial photo for a headline (staff only). Returns a long-lived signed image URL. */
export const generateAiPhoto = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { title?: unknown }) => {
    const title = String(input?.title ?? "").trim();
    if (title.length < 3 || title.length > 300) throw new Error("Enter a headline first (3–300 characters).");
    return { title };
  })
  .handler(async ({ data, context }) => {
    const { data: staff } = await context.supabase.rpc("is_staff", { _user_id: context.userId });
    const { data: writer } = await context.supabase.rpc("is_writer", { _user_id: context.userId });
    const { data: reporter } = await context.supabase.rpc("is_reporter", { _user_id: context.userId });
    if (!staff && !writer && !reporter) return { error: "Only newsroom staff can generate photos." };
    const { illustrate, isHardStop } = await import("./edge/news-rewrite.server");
    let bytes: Uint8Array | null;
    try { bytes = await illustrate(data.title); }
    catch (e) { return { error: isHardStop(e) ? "AI credits are used up or AI is disabled for this workspace." : "AI is busy right now. Try again in a minute." }; }
    if (!bytes) return { error: "The AI did not return a photo. Try again." };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const path = `media/${context.userId}/ai-${crypto.randomUUID()}.jpg`;
    const up = await supabaseAdmin.storage.from("site-assets").upload(path, bytes, { contentType: "image/jpeg" });
    if (up.error) return { error: "Could not save the photo." };
    const signed = await supabaseAdmin.storage.from("site-assets").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
    if (!signed.data?.signedUrl) return { error: "Could not save the photo." };
    return { url: signed.data.signedUrl };
  });
