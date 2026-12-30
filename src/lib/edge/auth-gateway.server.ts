import { env } from "./env";
import { createClient } from "@supabase/supabase-js";
const corsHeaders: Record<string, string> = {};
import { LIMITS } from "./auth-gateway-limits";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

type Action = keyof typeof LIMITS;

const sha = async (v: string) =>
  Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v))))
    .map((b) => b.toString(16).padStart(2, "0")).join("");

/** Have I Been Pwned k-anonymity check: only the first 5 SHA-1 hex chars leave the server. */
const isPwned = async (password: string) => {
  const h = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-1", new TextEncoder().encode(password))))
    .map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
  try {
    const r = await fetch(`https://api.pwnedpasswords.com/range/${h.slice(0, 5)}`, { headers: { "Add-Padding": "true" } });
    if (!r.ok) return false;
    const text = await r.text();
    return text.split("\n").some((l) => { const [s, c] = l.trim().split(":"); return s === h.slice(5) && Number(c) > 0; });
  } catch { return false; }
};

/** Rate-limited front door for password sign-in, sign-up and password reset. */
export async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "अमान्य अनुरोध" }, 405);
  const url = env("SUPABASE_URL");
  const serviceKey = env("SUPABASE_SERVICE_ROLE_KEY");
  const anonKey = env("SUPABASE_ANON_KEY");
  if (!url || !serviceKey || !anonKey) return json({ error: "अहिले सेवा उपलब्ध छैन" }, 503);
  const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
  try {
    const body = await req.json().catch(() => ({}));
    const action = body?.action as Action;
    const email = String(body?.email ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");
    if (!Object.prototype.hasOwnProperty.call(LIMITS, action)) return json({ error: "अमान्य अनुरोध" }, 400);
    if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 255) return json({ error: "सही इमेल राख्नुहोस्" }, 400);
    if (action !== "reset" && (password.length < 6 || password.length > 72)) return json({ error: "पासवर्ड ६–७२ अक्षरको हुनुपर्छ" }, 400);

    const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0]?.trim() || "unknown";
    const lim = LIMITS[action];
    for (const [kind, value, [max, win]] of [["ip", ip, lim.ip], ["email", email, lim.email]] as const) {
      const { data: ok, error } = await admin.rpc("hit_rate_limit", {
        _bucket: `${action}:${kind}:${await sha(value)}`, _max: max, _window_seconds: win,
      });
      if (error) throw error;
      if (!ok) return json({ error: "धेरै प्रयास भयो। केही समयपछि फेरि प्रयास गर्नुहोस्।" }, 429);
    }

    const anon = createClient(url, anonKey, { auth: { persistSession: false } });
    if (action === "signin") {
      const { data, error } = await anon.auth.signInWithPassword({ email, password });
      if (error || !data.session) return json({ error: "इमेल वा पासवर्ड मिलेन" }, 401);
      return json({ access_token: data.session.access_token, refresh_token: data.session.refresh_token });
    }
    if (action === "signup") {
      // Sign-up still passes through here so per-IP/email limits and the leaked-password check apply.
      if (await isPwned(password)) return json({ error: "यो पासवर्ड चुहिएको सूचीमा छ। अर्को बलियो पासवर्ड राख्नुहोस्।", code: "pwned" }, 400);
      const origin = req.headers.get("origin") ?? undefined;
      const full_name = String(body?.full_name ?? "").trim().slice(0, 100) || email.split("@")[0];
      // Reader sign-ups are open with email confirmation: the Auth service sends the confirmation link.
      const { error: sErr } = await anon.auth.signUp({ email, password, options: { data: { full_name }, ...(origin ? { emailRedirectTo: origin } : {}) } });
      if (sErr && sErr.status && sErr.status >= 500) throw sErr;
      return json({ ok: true }); // same answer for existing emails (no enumeration)
    }
    const origin = req.headers.get("origin");
    await anon.auth.resetPasswordForEmail(email, origin ? { redirectTo: `${origin}/reset-password` } : undefined);
    return json({ ok: true }); // same answer whether or not the email exists
  } catch (e) {
    const ref = crypto.randomUUID();
    console.error(ref, e instanceof Error ? e.message : "error");
    return json({ error: "अहिले सेवा उपलब्ध छैन", ref }, 500);
  }
}
