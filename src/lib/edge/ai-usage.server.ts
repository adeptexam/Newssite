import { createClient } from "@supabase/supabase-js";
import { env } from "./env";

/** Adds one request (and its tokens) to today's per-engine AI usage counter. Never throws. */
export async function trackAi(engine: string, tokens: number) {
  try {
    const url = env("SUPABASE_URL"), key = env("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !key) return;
    const db = createClient(url, key, { auth: { persistSession: false } });
    await db.rpc("record_ai_usage", { _engine: engine, _tokens: Math.max(0, Math.round(tokens || 0)) });
  } catch { /* usage counting must never break AI work */ }
}

/** Reads total tokens from an OpenAI-style or Responses-style usage object. */
export function usageTokens(res: unknown): number {
  const u = (res as { usage?: Record<string, number> } | null)?.usage;
  if (!u) return 0;
  return u["total_tokens"] ?? ((u["input_tokens"] ?? u["prompt_tokens"] ?? 0) + (u["output_tokens"] ?? u["completion_tokens"] ?? 0));
}
