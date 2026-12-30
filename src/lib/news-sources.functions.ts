import { createServerFn } from "@tanstack/react-start";
import { assertPublicHttpUrl, safeFetch } from "./safe-fetch";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Admin-only: checks an RSS feed URL and reports how many stories it lists. */
export const testFeed = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { url: string }) => {
    const u = new URL(String(input?.url ?? ""));
    if (!/^https?:$/.test(u.protocol)) throw new Error("Use an http(s) link");
    return { url: assertPublicHttpUrl(u.toString()) };
  })
  .handler(async ({ data, context }) => {
    const [{ data: a }, { data: s }] = await Promise.all([
      context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" }),
      context.supabase.rpc("has_role", { _user_id: context.userId, _role: "superadmin" }),
    ]);
    if (!a && !s) throw new Error("Only admins can test feeds");
    try {
      const res = await safeFetch(data.url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; RONBNewsBot/1.0)" }, signal: AbortSignal.timeout(15000) });
      if (!res.ok) return { ok: false, count: 0, message: `The site answered ${res.status}` };
      const xml = await res.text();
      const titles = [...xml.matchAll(/<item(?:\s[^>]*)?>[\s\S]*?<title>([\s\S]*?)<\/title>/gi)].map((m) => (m[1] ?? "").replace(/<!\[CDATA\[|\]\]>/g, "").trim());
      if (!titles.length) return { ok: false, count: 0, message: "No stories found — this is not an RSS feed" };
      return { ok: true, count: titles.length, message: `Found ${titles.length} stories. Latest: ${titles[0]}` };
    } catch {
      return { ok: false, count: 0, message: "Could not reach this feed" };
    }
  });
