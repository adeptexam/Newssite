import { createServerFn } from "@tanstack/react-start";
import { getCookie, setCookie, getRequest, setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";

const input = z.object({ postId: z.string().uuid(), feeling: z.enum(["happy", "sad", "surprised", "excited", "angry"]).optional() });
export const guestReaction = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => input.parse(data))
  .handler(async ({ data }) => {
    const request = getRequest();
    setResponseHeader("cache-control", "no-store");
    let visitor = getCookie("ronb_reader");
    if (!visitor || !/^[0-9a-f-]{36}$/i.test(visitor)) {
      visitor = crypto.randomUUID();
      setCookie("ronb_reader", visitor, { httpOnly: true, sameSite: "lax", secure: new URL(request.url).protocol === "https:", path: "/", maxAge: 31536000 });
    }
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(visitor));
    const hash = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (data.feeling) {
      const result = await supabaseAdmin.rpc("react_guest_to_post", { _post_id: data.postId, _visitor_hash: hash, _feeling: data.feeling });
      if (result.error) throw new Error("Reaction could not be saved");
    }
    const { data: row, error } = await supabaseAdmin.from("guest_post_feelings").select("feeling").eq("post_id", data.postId).eq("visitor_hash", hash).maybeSingle();
    if (error) throw new Error("Reaction could not be loaded");
    return { feeling: row?.feeling ?? null };
  });