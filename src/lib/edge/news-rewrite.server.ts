import type { SupabaseClient } from "@supabase/supabase-js";
import { geminiJson } from "./gemini-pool.server";
import { generateResponse, generateImage, GatewayError } from "@lovable.dev/ai-gateway";
import { trackAi, usageTokens } from "./ai-usage.server";
import { decodeNewsText } from "../decodeNewsText";
import { anchorOptimization, OPTIMIZATION_INSTRUCTIONS, optimizationProperties, type ArticleOptimization } from "../articleOptimization";

export type Attachment = { name: string; url: string; type: string };

/** Pulls the readable article body (paragraphs) and document links from a news web page. */
export async function readArticle(url: string): Promise<{ text: string; attachments: Attachment[] }> {
  try {
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; RONBNewsBot/1.0)" }, signal: AbortSignal.timeout(15000) });
    if (!res.ok) return { text: "", attachments: [] };
    let html = await res.text();
    html = html.replace(/<(script|style|noscript|svg|nav|header|footer|form)[\s\S]*?<\/\1>/gi, " ");
    const scope = html.match(/<article[\s\S]*?<\/article>/i)?.[0] ?? html;
    const clean = (t: string) => decodeNewsText(t.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
    const paras = [...scope.matchAll(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/gi)].map((m) => clean(m[1] ?? ""))
      .filter((t) => t.length > 40 && !/copyright|सर्वाधिकार|subscribe|फलो गर्नुहोस्|यो पनि पढ्नुहोस्/i.test(t));
    const attachments: Attachment[] = [];
    for (const m of scope.matchAll(/<a[^>]+href=["']([^"']+\.(pdf|docx?|xlsx?))(?:\?[^"']*)?["'][^>]*>([\s\S]*?)<\/a>/gi)) {
      let abs: string; try { abs = new URL(m[1] ?? "", url).toString(); } catch { continue; }
      if (!/^https?:/.test(abs) || attachments.some((x) => x.url === abs)) continue;
      const type = (m[2] ?? "pdf").toLowerCase().replace(/x$/, "");
      attachments.push({ url: abs, type, name: clean(m[3] ?? "").slice(0, 120) || decodeURIComponent(abs.split("/").pop() ?? "document") });
      if (attachments.length >= 10) break;
    }
    // Documents embedded in the page (e.g. a PDF list shown in an iframe).
    for (const m of scope.matchAll(/<(?:iframe|embed|object)[^>]+(?:src|data)=["']([^"']+\.(pdf|docx?|xlsx?))(?:[?#][^"']*)?["']/gi)) {
      let abs: string; try { abs = new URL(m[1] ?? "", url).toString(); } catch { continue; }
      if (!/^https?:/.test(abs) || attachments.some((x) => x.url === abs) || attachments.length >= 10) continue;
      attachments.push({ url: abs, type: (m[2] ?? "pdf").toLowerCase().replace(/x$/, ""), name: "संलग्न कागजात" });
    }
    return { text: [...new Set(paras)].join("\n\n").slice(0, 14000), attachments };
  } catch { return { text: "", attachments: [] }; }
}
export const scrapeArticle = async (url: string) => (await readArticle(url)).text;

/** Creates a new, watermark-free editorial illustration for a headline; returns PNG bytes. */
export async function illustrate(title: string): Promise<Uint8Array | null> {
  const res = await generateImage({
    model: "openai/gpt-image-2.5-sunburst",
    prompt: `Realistic editorial news photo illustration for a Nepali news story: "${title}". Nepal setting, natural light, no text, no letters, no logos, no watermark.`,
    size: "1536x1024", quality: "low", output_format: "jpeg",
  });
  await trackAi("builtin:image", usageTokens(res));
  const b64 = (res as { data?: Array<{ b64_json?: string | null }> }).data?.[0]?.b64_json;
  if (!b64) return null;
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}

/** True when the AI service refused for credits/policy: the whole run should pause. */
export const isHardStop = (e: unknown) => e instanceof GatewayError && [402, 403].includes(e.httpStatus ?? 0);

export type Rewritten = { title: string; excerpt: string; html: string; keywords: string[]; optimization: ArticleOptimization };

/** Rewrites one story (from one or more source texts) as a complete Nepali article, keeping every fact. */
const REWRITE_INSTRUCTIONS = "You are a senior Nepali news editor. Rewrite the news below as one complete, original Unicode Nepali news article in professional newspaper style. " +
  "Keep every fact exactly: names, places, numbers, dates, quotes and claims. Never invent, guess or add facts or opinions. " +
  "If several sources are given they describe the same event: combine all their facts into one article without repeating. " +
  "Write 5 or more paragraphs when the sources allow. Return a short headline (max 120 chars), a 1-2 sentence excerpt and paragraphs. " + OPTIMIZATION_INSTRUCTIONS;

export function parseRewrite(out: string, title: string, candidates: string[] = []): Rewritten | null {
  const j = JSON.parse(out) as { title?: string; excerpt?: string; paragraphs?: string[]; keywords?: string[] };
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const paras = (j.paragraphs ?? []).map((p) => String(p).trim()).filter(Boolean);
  if (paras.length < 2) return null;
  const headline = decodeNewsText(String(j.title ?? "").trim() || title).slice(0, 300);
  const html = paras.map((p) => `<p>${esc(p)}</p>`).join("\n");
  const optimization = anchorOptimization(j, `${headline} ${paras.join(" ")}`, candidates);
  return { title: headline, excerpt: String(j.excerpt ?? "").trim().slice(0, 300), html, keywords: optimization.keywords, optimization };
}

/** Same rewrite through the manually added Gemini key pool (fallback when built-in AI is unavailable). */
export async function rewriteNewsGemini(supabase: SupabaseClient, title: string, sources: Array<{ name: string; text: string }>, candidates: Array<{ slug: string; title: string }> = []): Promise<Rewritten | null> {
  const input = `मूल शीर्षक: ${title}\nPublished link candidates: ${JSON.stringify(candidates)}\n\n` + sources.map((s, i) => `--- स्रोत ${i + 1} (${s.name}) ---\n${s.text}`).join("\n\n");
  const out = await geminiJson(supabase, REWRITE_INSTRUCTIONS + ' Reply only with JSON containing title, excerpt, paragraphs and these optimization fields: ' + Object.keys(optimizationProperties).join(", ") + '. faq items have question/answer; facts have fact/evidence.', input.slice(0, 24000));
  return out ? parseRewrite(out, title, candidates.map((c) => c.slug)) : null;
}

export async function rewriteNews(title: string, sources: Array<{ name: string; text: string }>, candidates: Array<{ slug: string; title: string }> = []): Promise<Rewritten | null> {
  const input = `मूल शीर्षक: ${title}\nPublished link candidates: ${JSON.stringify(candidates)}\n\n` + sources.map((s, i) => `--- स्रोत ${i + 1} (${s.name}) ---\n${s.text}`).join("\n\n");
  const res = await generateResponse({
    model: "openai/gpt-6.1-sol",
    reasoning: { effort: "low" },
    instructions: REWRITE_INSTRUCTIONS,
    input: input.slice(0, 24000),
    text: { format: { type: "json_schema", name: "article", strict: true, schema: {
      type: "object", additionalProperties: false, required: ["title", "excerpt", "paragraphs", ...Object.keys(optimizationProperties)],
      properties: {
        title: { type: "string" }, excerpt: { type: "string" },
        paragraphs: { type: "array", items: { type: "string" } },
        ...optimizationProperties,
      },
    } } },
  });
  await trackAi("builtin:rewrite", usageTokens(res));
  const out = (res as { output?: Array<{ content?: Array<{ type: string; text?: string }> }> }).output
    ?.flatMap((o) => o.content ?? []).find((c) => c.type === "output_text")?.text;
  if (!out) return null;
  return parseRewrite(out, title, candidates.map((c) => c.slug));
}

/** Word-set similarity of two headlines (0..1), used to detect the same event across outlets. */
export function titleSimilarity(a: string, b: string): number {
  const words = (s: string) => new Set(s.replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((w) => w.length > 1));
  const A = words(a), B = words(b);
  if (!A.size || !B.size) return 0;
  let inter = 0; for (const w of A) if (B.has(w)) inter++;
  return inter / Math.min(A.size, B.size);
}
