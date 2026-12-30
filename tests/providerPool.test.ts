import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("../src/lib/edge/ai-usage.server", () => ({ trackAi: vi.fn(), usageTokens: () => 1000001 }));
import { geminiJson, ProviderPoolError } from "../src/lib/edge/gemini-pool.server";
import type { SupabaseClient } from "@supabase/supabase-js";

function database() {
  const tables: string[] = [];
  const chain = {
    select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), update: vi.fn().mockReturnThis(),
    order: vi.fn().mockResolvedValue({ data: [
      { id: "first", api_key: "fixture-only", provider: "gemini", cooldown_until: null },
      { id: "second", api_key: "fixture-only", provider: "gemini", cooldown_until: null },
    ] }),
  };
  const db = { from: (table: string) => { tables.push(table); return chain; } };
  return { db: db as unknown as SupabaseClient, tables };
}
afterEach(() => vi.unstubAllGlobals());
describe("trusted AI provider operations", () => {
  it("does not apply an artificial daily token quota", async () => {
    const { db, tables } = database();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ choices: [{ message: { content: '{"title":"News"}' } }] }))));
    expect(await geminiJson(db, "JSON", "news")).toBe('{"title":"News"}');
    expect(tables).not.toContain("ai_usage_limits");
    expect(tables).not.toContain("ai_usage_daily");
  });
  it("does not rotate to another key after an access denial", async () => {
    const { db } = database();
    const fetcher = vi.fn().mockResolvedValue(new Response("Denied", { status: 403 }));
    vi.stubGlobal("fetch", fetcher);
    await expect(geminiJson(db, "JSON", "news")).rejects.toBeInstanceOf(ProviderPoolError);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it("does not replay a content refusal", async () => {
    const { db } = database();
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ choices: [{ message: { refusal: "declined" } }] })));
    vi.stubGlobal("fetch", fetcher);
    await expect(geminiJson(db, "JSON", "news")).rejects.toBeInstanceOf(ProviderPoolError);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});