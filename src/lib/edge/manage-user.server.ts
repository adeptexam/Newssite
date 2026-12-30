import { env } from "./env";
import { createClient } from "@supabase/supabase-js";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

// Admins may manage only these accounts; superadmins may manage anyone except themselves.
const ADMIN_MANAGEABLE = ["editor", "writer", "reporter", "user"];

export async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  try {
    const url = env("SUPABASE_URL")!;
    const token = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
    const admin = createClient(url, env("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

    const { data: me } = await admin.auth.getUser(token);
    if (!me?.user) return json({ error: "Sign in required." }, 401);
    const { data: myRoles } = await admin.from("user_roles").select("role").eq("user_id", me.user.id);
    const mine = (myRoles ?? []).map((r) => r.role as string);
    const isSuper = mine.includes("superadmin");
    if (!isSuper && !mine.includes("admin")) return json({ error: "You don't have permission to manage users." }, 403);

    const { action, user_id, full_name, phone, reassign_to } = await req.json();
    if (typeof user_id !== "string" || !/^[0-9a-f-]{36}$/i.test(user_id)) return json({ error: "Invalid user." }, 400);
    if (user_id === me.user.id) return json({ error: "You can't change your own account here. Use your profile page." }, 400);

    const { data: theirRoles } = await admin.from("user_roles").select("role").eq("user_id", user_id);
    const theirs = (theirRoles ?? []).map((r) => r.role as string);
    if (!isSuper && theirs.some((r) => !ADMIN_MANAGEABLE.includes(r))) {
      return json({ error: "Only a Super Admin can manage this account." }, 403);
    }

    const setStatus = (status: string) =>
      admin.from("user_account_status").upsert({ user_id, status, updated_by: me.user.id, updated_at: new Date().toISOString() });

    switch (action) {
      case "update": {
        const patch: Record<string, string | null> = {};
        if (typeof full_name === "string") patch["full_name"] = full_name.trim().slice(0, 100) || null;
        if (typeof phone === "string") {
          const p = phone.trim().slice(0, 30);
          if (p && !/^[+0-9 ()-]{6,30}$/.test(p)) return json({ error: "Enter a valid contact number." }, 400);
          patch["phone"] = p || null;
        }
        const { error } = await admin.from("profiles").update(patch).eq("id", user_id);
        if (error) throw error;
        return json({ ok: true });
      }
      case "trash": {
        // Trashed accounts can't sign in until restored.
        const { error } = await admin.auth.admin.updateUserById(user_id, { ban_duration: "876000h" });
        if (error) throw error;
        await setStatus("trash");
        return json({ ok: true });
      }
      case "restore": {
        const { error } = await admin.auth.admin.updateUserById(user_id, { ban_duration: "none" });
        if (error) throw error;
        await setStatus("active");
        return json({ ok: true });
      }
      case "delete": {
        const { data: st } = await admin.from("user_account_status").select("status").eq("user_id", user_id).maybeSingle();
        if (st?.status !== "trash") return json({ error: "Move the user to Trash before deleting permanently." }, 400);
        // WordPress-style: attribute all content to another staff account before deleting.
        if (typeof reassign_to !== "string" || !/^[0-9a-f-]{36}$/i.test(reassign_to) || reassign_to === user_id) {
          return json({ error: "Choose who should own this user's posts." }, 400);
        }
        const { data: toRoles } = await admin.from("user_roles").select("role").eq("user_id", reassign_to);
        if (!(toRoles ?? []).some((r) => ["superadmin", "admin", "editor", "writer", "reporter"].includes(r.role as string))) {
          return json({ error: "Posts can only be given to an Admin, Editor, Writer or Reporter." }, 400);
        }
        const { data: toStatus } = await admin.from("user_account_status").select("status").eq("user_id", reassign_to).maybeSingle();
        if (toStatus?.status === "trash") return json({ error: "Posts can't be given to a trashed account." }, 400);
        const { data: toProfile } = await admin.from("profiles").select("full_name, email").eq("id", reassign_to).maybeSingle();
        const name = toProfile?.full_name || toProfile?.email?.split("@")[0] || null;
        // Posts and media move in one transaction: any failure rolls both back and the account is kept.
        const { error: moveErr } = await admin.rpc("reassign_user_content", { _from: user_id, _to: reassign_to, _name: name });
        if (moveErr) {
          const ref = crypto.randomUUID();
          console.error(ref, "reassign failed", moveErr.message);
          return json({ error: "Content couldn't be transferred, so the account was not deleted. Nothing was changed — please try again.", ref }, 409);
        }
        const { error } = await admin.auth.admin.deleteUser(user_id);
        if (error) throw error;
        await admin.from("user_account_status").delete().eq("user_id", user_id);
        return json({ ok: true });
      }
      default:
        return json({ error: "Unknown action." }, 400);
    }
  } catch (e) {
    const ref = crypto.randomUUID();
    console.error(ref, e instanceof Error ? e.message : "error");
    return json({ error: "The account couldn't be updated.", ref }, 500);
  }
}
