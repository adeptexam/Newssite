import type { SupabaseClient } from "@supabase/supabase-js";
import { trackAi, usageTokens } from "./ai-usage.server";

const ENDPOINTS: Record<string, { url: string; model: string }> = {
  gemini: { url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", model: "gemini-2.5-flash" },
  openai: { url: "https://api.openai.com/v1/chat/completions", model: "gpt-4o-mini" },
  openrouter: { url: "https://openrouter.ai/api/v1/chat/completions", model: "google/gemini-2.5-flash" },
};

/** Calls the backup AI pool (Gemini/OpenAI/OpenRouter) with the next available manually-added key; rate-limited keys cool down and the next one is tried. */
export async function geminiJson(supabase: SupabaseClient, system: string, user: string): Promise<string | null> {
  const now = new Date().toISOString();
  const { data } = await supabase.from("ai_provider_keys").select("id,api_key,cooldown_until,provider").eq("is_active", true).order("last_used_at", { ascending: true, nullsFirst: true });
  const keys = ((data ?? []) as Array<{ id: string; api_key: string; cooldown_until: string | null; provider: string | null }>).filter((k) => !k.cooldown_until || k.cooldown_until < now);
  for (const k of keys) {
    try {
      const ep = ENDPOINTS[k.provider ?? "gemini"] ?? ENDPOINTS["gemini"];
      if (!ep) throw new Error("Provider configuration missing");
      const res = await fetch(ep.url, {
        method: "POST",
        headers: { Authorization: `Bearer ${k.api_key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model: ep.model, response_format: { type: "json_object" }, messages: [{ role: "system", content: system }, { role: "user", content: user }] }),
        signal: AbortSignal.timeout(60000),
      });
      if (res.status === 429 || res.status >= 500) {
        const mins = res.status === 429 ? 10 : 2;
        await supabase.from("ai_provider_keys").update({ last_error: `HTTP ${res.status}`, cooldown_until: new Date(Date.now() + mins * 60000).toISOString() }).eq("id", k.id);
        continue;
      }
      if (!res.ok) {
        await supabase.from("ai_provider_keys").update({ last_error: `HTTP ${res.status}` }).eq("id", k.id);
        throw new ProviderPoolError(`Configured AI service returned HTTP ${res.status}; owner action required`, res.status);
      }
      const j = (await res.json()) as { choices?: Array<{ message?: { content?: string; refusal?: string }; finish_reason?: string }> };
      const choice = j.choices?.[0];
      if (choice?.message?.refusal || choice?.finish_reason === "content_filter" || !choice?.message?.content) throw new ProviderPoolError("Configured AI service declined or returned no content; review before resuming", 403);
      await trackAi(`key:${k.id}`, usageTokens(j));
      await supabase.from("ai_provider_keys").update({ last_used_at: new Date().toISOString(), last_error: null }).eq("id", k.id);
      return j.choices?.[0]?.message?.content ?? null;
    } catch (e) {
      if (e instanceof ProviderPoolError) throw e;
      await supabase.from("ai_provider_keys").update({ last_error: e instanceof Error ? e.message.slice(0, 200) : "error" }).eq("id", k.id);
    }
  }
  return null;
}

/** A terminal provider result stops the entire job; it must not rotate keys. */
export class ProviderPoolError extends Error {
  readonly code = "configured_provider_terminal";
  readonly retryAfter = undefined;
  constructor(message: string, readonly httpStatus: number) { super(message); }
}
