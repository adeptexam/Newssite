/** Read-aloud audio is synthesized by the local Python service (espeak-ng). No paid API key. */

import { localAdmin, localUser, type LocalClient } from "@/integrations/local/api";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const api = () => (process.env["LOCAL_API_URL"] || "http://127.0.0.1:8000").replace(/\/$/, "");

/** Writes a missing summary and the read-aloud audio for one post. Shared by the editor button and the scheduled-publish job. */
export async function generateArticleExtras(_admin: LocalClient, postId: string) {
  const response = await fetch(`${api()}/audio/article`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Local-Service": process.env["LOCAL_SERVICE_TOKEN"] || "local-dev-service",
    },
    body: JSON.stringify({ post_id: postId }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(String(payload?.error?.message ?? payload?.error ?? "अडियो बनाउन सकिएन"));
  return payload as { audio_url: string; summary: string; seconds: number };
}

export async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok");
  const admin = localAdmin();
  let postId = "";
  try {
    const sb = localUser(req.headers.get("Authorization") ?? "");
    const { data: u } = await sb.auth.getUser();
    if (!u.user) return json({ error: "लगइन आवश्यक छ" }, 401);
    const [{ data: staff }, { data: writer }] = await Promise.all([
      sb.rpc("is_staff", { _user_id: u.user.id }),
      sb.rpc("is_writer", { _user_id: u.user.id }),
    ]);
    if (!staff && !writer) return json({ error: "सम्पादकलाई मात्र अनुमति छ" }, 403);

    const body = await req.json().catch(() => ({}));
    postId = String(body?.post_id ?? "");
    if (!/^[0-9a-f-]{36}$/i.test(postId)) return json({ error: "post_id चाहिन्छ" }, 400);

    const { data: owner } = await admin.from("posts").select("author_id").eq("id", postId).maybeSingle();
    if (!owner) return json({ error: "समाचार भेटिएन" }, 404);
    if (owner.author_id !== u.user.id) {
      const [{ data: isAdm }, { data: isSup }] = await Promise.all([
        sb.rpc("has_role", { _user_id: u.user.id, _role: "admin" }),
        sb.rpc("has_role", { _user_id: u.user.id, _role: "superadmin" }),
      ]);
      if (!isAdm && !isSup) return json({ error: "You can only edit your own posts" }, 403);
    }

    const result = await generateArticleExtras(admin, postId);
    return json(result);
  } catch (e) {
    console.error(e instanceof Error ? e.message : "error");
    if (postId) await admin.from("posts").update({ audio_status: "failed" }).eq("id", postId);
    return json({ error: e instanceof Error ? e.message : "अडियो बनाउन सकिएन" }, 500);
  }
}
