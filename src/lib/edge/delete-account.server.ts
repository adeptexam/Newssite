import { env } from "./env";
import { createClient } from "@supabase/supabase-js";
const corsHeaders: Record<string, string> = {};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

/** Lets a signed-in reader permanently delete their own account and personal data. */
export async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "अमान्य अनुरोध" }, 405);
  const admin = createClient(env("SUPABASE_URL")!, env("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  try {
    const token = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
    const { data: me } = await admin.auth.getUser(token);
    if (!me?.user) return json({ error: "साइन इन आवश्यक छ" }, 401);
    const id = me.user.id; // only ever the caller's own id — never taken from the request body

    const body = await req.json().catch(() => ({}));
    if (body?.confirm !== "DELETE") return json({ error: "पुष्टि आवश्यक छ" }, 400);

    const { data: roles } = await admin.from("user_roles").select("role").eq("user_id", id);
    if ((roles ?? []).some((r) => r.role === "superadmin")) return json({ error: "सुपर एडमिन खाता यहाँबाट मेटाउन मिल्दैन" }, 403);

    const { data: files } = await admin.storage.from("profile-photos").list(id, { limit: 1000 });
    if (files?.length) await admin.storage.from("profile-photos").remove(files.map((f) => `${id}/${f.name}`));

    // Keep comment text for thread integrity but strip identity.
    await admin.from("post_comments").update({ user_id: null, author_name: "हटाइएको प्रयोगकर्ता" }).eq("user_id", id);
    await admin.from("saved_searches").delete().eq("user_id", id);
    await admin.from("category_follows").delete().eq("user_id", id);
    await admin.from("user_custom_roles").delete().eq("user_id", id);
    await admin.from("user_roles").delete().eq("user_id", id);
    await admin.from("profiles").delete().eq("id", id);

    const { error } = await admin.auth.admin.deleteUser(id);
    if (error) throw error;
    return json({ ok: true });
  } catch (e) {
    const ref = crypto.randomUUID();
    console.error(ref, e instanceof Error ? e.message : "error");
    return json({ error: "खाता मेटाउन सकिएन", ref }, 500);
  }
}
