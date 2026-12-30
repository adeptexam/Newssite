import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

type Ctx = { supabase: { rpc: (f: string, a: Record<string, unknown>) => PromiseLike<{ data: unknown }> }; userId: string };
async function assertAdmin(context: Ctx) {
  const [{ data: a }, { data: s }] = await Promise.all([
    context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" }),
    context.supabase.rpc("has_role", { _user_id: context.userId, _role: "superadmin" }),
  ]);
  if (!a && !s) throw new Error("Only admins can manage AI keys");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export const listAiKeys = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const db = await assertAdmin(context as unknown as Ctx);
  const { data, error } = await db.from("ai_provider_keys").select("id,label,provider,api_key,is_active,last_used_at,last_error,cooldown_until,created_at").order("created_at");
  if (error) throw new Error(error.message);
  return (data ?? []).map(({ api_key, ...r }) => ({ ...r, masked: `••••${api_key.slice(-4)}` }));
});

export const addAiKeys = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((i: { label: string; keys: string; provider?: string }) => {
    const keys = String(i?.keys ?? "").split(/[\s,]+/).map((k) => k.trim()).filter((k) => /^[A-Za-z0-9_\-]{20,200}$/.test(k));
    if (!keys.length) throw new Error("Paste at least one valid key");
    if (keys.length > 50) throw new Error("Add at most 50 keys at once");
    const provider = ["gemini", "openai", "openrouter"].includes(String(i?.provider)) ? String(i.provider) : "gemini";
    return { provider, label: String(i?.label ?? "").trim().slice(0, 80) || `${provider} key`, keys };
  })
  .handler(async ({ data, context }) => {
    const db = await assertAdmin(context as unknown as Ctx);
    const rows = data.keys.map((api_key, n) => ({ api_key, provider: data.provider, label: data.keys.length > 1 ? `${data.label} ${n + 1}` : data.label }));
    const { error } = await db.from("ai_provider_keys").insert(rows);
    if (error) throw new Error(error.message);
    return { added: rows.length };
  });

export const updateAiKey = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((i: { id: string; is_active?: boolean; remove?: boolean }) => ({ id: String(i.id), is_active: !!i.is_active, remove: !!i.remove }))
  .handler(async ({ data, context }) => {
    const db = await assertAdmin(context as unknown as Ctx);
    const q = data.remove ? db.from("ai_provider_keys").delete().eq("id", data.id)
      : db.from("ai_provider_keys").update({ is_active: data.is_active, cooldown_until: null, last_error: null }).eq("id", data.id);
    const { error } = await q;
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Today's AI usage (UTC day) for built-in engines and backup keys, with each engine's daily token limit. */
export const getAiUsage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const db = await assertAdmin(context as unknown as Ctx);
  const day = new Date().toISOString().slice(0, 10);
  const [{ data: used }, { data: limits }] = await Promise.all([
    db.from("ai_usage_daily").select("engine,requests,tokens").eq("day", day),
    db.from("ai_usage_limits").select("engine,daily_token_limit"),
  ]);
  const usage: Record<string, { requests: number; tokens: number; limit: number }> = {};
  for (const l of limits ?? []) usage[l.engine] = { requests: 0, tokens: 0, limit: Number(l.daily_token_limit) };
  for (const u of used ?? []) usage[u.engine] = { ...(usage[u.engine] ?? { limit: 1_000_000 }), requests: u.requests, tokens: Number(u.tokens) };
  return { day, usage };
});

export const setAiLimit = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((i: { engine: string; limit: number }) => {
    const engine = String(i?.engine ?? "");
    if (!/^(builtin:[a-z]+|key:[0-9a-f-]{36})$/.test(engine)) throw new Error("Unknown engine");
    const limit = Math.floor(Number(i?.limit));
    if (!Number.isFinite(limit) || limit < 1 || limit > 1e12) throw new Error("Enter a limit above 0");
    return { engine, limit };
  })
  .handler(async ({ data, context }) => {
    const db = await assertAdmin(context as unknown as Ctx);
    const { error } = await db.from("ai_usage_limits").upsert({ engine: data.engine, daily_token_limit: data.limit });
    if (error) throw new Error(error.message);
    return { ok: true };
  });
