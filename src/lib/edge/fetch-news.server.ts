import { safeFetch } from "../safe-fetch";
import { editorialPhoto } from "../editorialPhoto";
import { env } from "./env";
import { createClient } from "@supabase/supabase-js";
import { decodeNewsText } from "../decodeNewsText";
import { extractiveOptimization, optimizationColumns, topicSlug } from "../articleOptimization";
import { GatewayError } from "@lovable.dev/ai-gateway";
import { ProviderPoolError } from "./gemini-pool.server";
import { canPublishImportedStory, conditionalFeedHeaders, IMPORT_SOURCE_BUDGET, IMPORT_RUN_STORY_BUDGET, IMPORT_TIME_BUDGET_MS } from "../newsImportPolicy";

const SUPABASE_URL = () => env("SUPABASE_URL")!;
const SERVICE_KEY = () => env("SUPABASE_SERVICE_ROLE_KEY")!;

/** Nepali feed category labels mapped to our own category slugs. */
const CATEGORY_MAP: Array<[RegExp, string]> = [
  [/राजनीति|politics/i, "politics"],
  [/अर्थ|व्यापार|बजार|बैंक|business|economy/i, "business"],
  [/खेलकुद|खेल|sports/i, "sports"],
  [/मनोरञ्जन|फिल्म|entertainment/i, "entertainment"],
  [/विश्व|अन्तर्राष्ट्रिय|world/i, "world"],
  [/प्रविधि|विज्ञान|technology|tech/i, "technology"],
  [/स्वास्थ्य|health/i, "health"],
  [/जीवनशैली|lifestyle|फिचर/i, "lifestyle"],
  [/विचार|ब्लग|opinion/i, "opinion"],
  [/राष्ट्रिय|समाज|समाचार|national/i, "national"],
];

function decode(raw: string | undefined): string {
  return decodeNewsText((raw ?? "").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")).trim();
}

function tag(block: string, name: string): string {
  const m = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"));
  return m ? decode(m[1]) : "";
}

function attr(block: string, name: string, key: string): string {
  const m = block.match(new RegExp(`<${name}[^>]*\\b${key}=["']([^"']+)["']`, "i"));
  return m ? decode(m[1]) : "";
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function sanitise(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/\son\w+=["'][^"']*["']/gi, "");
}

function slugFrom(link: string, title: string): string {
  const path = (link.split("?")[0] ?? "").replace(/\/+$/, "").split("/").pop() ?? "";
  const base = path
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  if (base && /[a-z]/.test(base)) return base;
  let hash = 0;
  for (const ch of title + link) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return `samachar-${hash.toString(36)}`;
}

function imageFrom(block: string): string | null {
  return editorialPhoto(
    tag(block, "image") ||
    attr(block, "media:content", "url") ||
    attr(block, "media:thumbnail", "url") ||
    attr(block, "enclosure", "url") ||
    (tag(block, "content:encoded").match(/<img[^>]+src=["']([^"']+)["']/i)?.[1] ?? null)
  );
}

function pickCategory(block: string, fallback: string | null, slugToId: Map<string, string>): string | null {
  const labels = [...block.matchAll(/<category(?:\s[^>]*)?>([\s\S]*?)<\/category>/gi)].map((m) =>
    decode(m[1]),
  );
  for (const label of labels) {
    for (const [re, slug] of CATEGORY_MAP) {
      if (re.test(label)) {
        const id = slugToId.get(slug);
        if (id) return id;
      }
    }
  }
  return fallback ?? slugToId.get("national") ?? null;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Admin = ReturnType<typeof createClient<any>>;
export type ImportReport = { inserted: number; skipped: number; report: Array<{ source: string; found: number; added: number; skipped: number; status: string }> };

/** Canonical link used for duplicate checks: no tracking query, no trailing slash, https. */
export function canonicalLink(link: string): string {
  try {
    const u = new URL(link.trim());
    u.hash = "";
    for (const k of [...u.searchParams.keys()]) if (/^utm_|^fbclid$|^gclid$/i.test(k)) u.searchParams.delete(k);
    u.protocol = "https:";
    return u.toString().replace(/\/+$/, "");
  } catch { return link.trim(); }
}

/**
 * Imports every active feed. Safe to run repeatedly: stories already stored (same link or slug) are skipped,
 * a unique index on source_url blocks races, and existing stories are never updated or deleted.
 */
export async function importFeeds(supabase: Admin): Promise<ImportReport> {
  const startedAt = Date.now();
  // AI pauses only stop rewriting; source-text stories still publish with extractive SEO.
  let aiPausedAtStart = false;
  const { data: pauseRow } = await supabase.from("site_settings").select("value").eq("key", "news_import_ai_pause").maybeSingle();
  if (pauseRow?.value) {
    const pause = JSON.parse(pauseRow.value) as { until?: number; reason?: string };
    if (!pause.until || pause.until > Date.now()) aiPausedAtStart = true;
  }
  const { data: sources, error: srcErr } = await supabase
    .from("news_sources").select("id,name,feed_url,category_id,is_active,image_mode").eq("is_active", true).order("last_fetched_at", { ascending: true, nullsFirst: true });
  if (srcErr) throw srcErr;
  const { data: cats } = await supabase.from("categories").select("id,slug");
  const slugToId = new Map(((cats ?? []) as Array<{ id: string; slug: string }>).map((c) => [c.slug, c.id]));
  // Imported stories belong to the publisher's master account (the first Super Admin).
  const { data: owner } = await supabase.from("user_roles").select("user_id").eq("role", "superadmin").order("created_at").limit(1).maybeSingle();
  const ownerId = (owner as { user_id?: string } | null)?.user_id ?? null;
  const { data: prof } = ownerId ? await supabase.from("profiles").select("full_name").eq("id", ownerId).maybeSingle() : { data: null };
  if (!ownerId) throw new Error("Publisher Super Admin account required");
  const ownerName = (prof as { full_name?: string } | null)?.full_name || "RONB Update";

  // Single-flight lease: a second run within 25 minutes exits instead of running in parallel.
  const { data: lock } = await supabase.from("job_tokens").select("token").eq("name", "news_import_lock").maybeSingle();
  const lockedAt = Number((lock as { token?: string } | null)?.token ?? 0);
  if (lockedAt && Date.now() - lockedAt < 25 * 60_000) return { inserted: 0, skipped: 0, report: [{ source: "lock", found: 0, added: 0, skipped: 0, status: "another import is running" }] };
  const leaseToken = String(Date.now());
  const { data: acquired, error: leaseError } = await supabase.from("job_tokens").update({ token: leaseToken } as never)
    .eq("name", "news_import_lock").eq("token", String(lockedAt)).select("name").maybeSingle();
  if (leaseError) throw leaseError;
  if (!acquired) return { inserted: 0, skipped: 0, report: [{ source: "lock", found: 0, added: 0, skipped: 0, status: "another import is running" }] };
  const { readArticle, rewriteNews, rewriteNewsGemini, titleSimilarity } = await import("./news-rewrite.server");
  const { data: setting } = await supabase.from("site_settings").select("value").eq("key", "brand_placeholder").maybeSingle();
  const placeholder = (setting as { value?: string } | null)?.value || null;
  // Throughput is bounded per invocation, not by an artificial daily/30-minute quota.
  const { data: configuredKeys } = await supabase.from("ai_provider_keys").select("id").eq("is_active", true).limit(1);
  const useConfiguredProvider = Boolean(configuredKeys?.length);
  let aiStopped = aiPausedAtStart;
  const pauseAi = async (error: unknown, sourceUrl?: string) => {
    if (!(error instanceof GatewayError) && !(error instanceof ProviderPoolError)) return;
    // Final inference failures must not be automatically replayed by the next scheduled run.
    aiStopped = true;
    const value = JSON.stringify({ reason: error.message, code: error.code, sourceUrl,
      ...(error.httpStatus === 429 ? { until: Date.now() + Math.max(5 * 60_000, (error.retryAfter ?? 300) * 1000) } : {}),
      updated: new Date().toISOString() });
    const { error: saveError } = await supabase.from("site_settings").upsert({ key: "news_import_ai_pause", value } as never);
    if (saveError) throw saveError;
  };
  let aiBudget = IMPORT_RUN_STORY_BUDGET;
  const since = new Date(Date.now() - 12 * 3600_000).toISOString();
  const { data: recentRows } = await supabase.from("posts").select("id,title,slug,content,source_name,optimization_data").eq("status", "published").gte("published_at", since).limit(400);
  const recent = (recentRows ?? []) as Array<{ id: string; title: string; slug: string; content: string | null; source_name: string | null; optimization_data?: { manual?: boolean } }>;
  const rewrite = async (title: string, srcs: Array<{ name: string; text: string }>) => {
    if (aiStopped || aiBudget <= 0) return null;
    aiBudget--;
    const candidates = recent.filter((p) => p.title !== title).slice(0, 20).map((p) => ({ title: p.title, slug: p.slug }));
    try {
      // Select before inference; never switch providers to evade a terminal failure.
      return useConfiguredProvider ? await rewriteNewsGemini(supabase as never, title, srcs, candidates) : await rewriteNews(title, srcs, candidates);
    } catch (e) {
      await pauseAi(e);
      console.error("rewrite failed", e instanceof Error ? e.message : e);
      return null;
    }
  };
  const paraHtml = (t: string) => t.split(/\n\n+/).map((x) => `<p>${x.replace(/</g, "&lt;")}</p>`).join("\n");

  let inserted = 0, skippedAll = 0;
  const report: ImportReport["report"] = [];
  try {
  for (const source of (sources ?? []) as Array<{ id: string; name: string; feed_url: string; category_id: string | null; image_mode: string }>) {
    if (Date.now() - startedAt >= IMPORT_TIME_BUDGET_MS) break;
    let found = 0, added = 0, skipped = 0, status = "ok";
    let sourceWork = 0;
    let backlog = false;
    try {
      const cacheKey = `news_feed_cache:${source.id}`;
      const { data: cacheRow } = await supabase.from("site_settings").select("value").eq("key", cacheKey).maybeSingle();
      const cache = cacheRow?.value ? JSON.parse(cacheRow.value) as { etag?: string; modified?: string } : {};
      const res = await safeFetch(source.feed_url, { headers: conditionalFeedHeaders(cache), signal: AbortSignal.timeout(10000) });
      if (res.status === 304) {
        await supabase.from("news_sources").update({ last_fetched_at: new Date().toISOString(), last_status: "unchanged" } as never).eq("id", source.id);
        report.push({ source: source.name, found: 0, added: 0, skipped: 0, status: "unchanged" });
        continue;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const xml = await res.text();
      const items = [...xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)].map((m) => m[1] ?? "");
      found = items.length;
      const rows = items.slice(0, 25).flatMap((block) => {
        const title = stripHtml(tag(block, "title"));
        const raw = tag(block, "link") || tag(block, "guid");
        if (!title || !raw) return [];
        const link = canonicalLink(raw);
        const contentHtml = sanitise(tag(block, "content:encoded") || tag(block, "description"));
        const excerpt = stripHtml(tag(block, "description") || contentHtml).slice(0, 280);
        const pub = tag(block, "pubDate");
        const publishedAt = pub && !isNaN(Date.parse(pub)) ? new Date(pub).toISOString() : new Date().toISOString();
        return [{
          title: title.slice(0, 300), slug: slugFrom(link, title), excerpt,
          content: contentHtml || `<p>${excerpt}</p>`, image_url: imageFrom(block),
          category_id: pickCategory(block, source.category_id, slugToId),
          author_id: ownerId, author_name: ownerName,
          status: "published", is_sample: false, published_at: publishedAt,
          source_name: source.name, source_url: link,
        }];
      });
      const seen = new Set<string>();
      const unique = rows.filter((r) => !seen.has(r.source_url) && !seen.has(r.slug) && seen.add(r.source_url) && seen.add(r.slug));
      skipped += rows.length - unique.length;
      if (unique.length) {
        const links = unique.flatMap((r) => [r.source_url, r.source_url + "/"]);
        const [{ data: byLink }, { data: bySlug }, { data: byMerged }] = await Promise.all([
          supabase.from("posts").select("id,source_url,status,rejection_note,title,content,image_url,optimization_status").in("source_url", links),
          supabase.from("posts").select("slug").in("slug", unique.map((r) => r.slug)),
          supabase.from("merged_sources").select("source_url").in("source_url", links),
        ]);
        const haveLink = new Set([...((byLink ?? []) as Array<{ source_url: string }>), ...((byMerged ?? []) as Array<{ source_url: string }>)].map((r) => r.source_url.replace(/\/+$/, "")));
        const haveSlug = new Set(((bySlug ?? []) as Array<{ slug: string }>).map((r) => r.slug));
        const waiting = new Map((byLink ?? []).filter((r: { status: string; rejection_note: string | null }) => r.status === "draft" && ["waiting_ai_photo", "waiting_ai_optimization"].includes(r.rejection_note ?? ""))
          .map((r: { id: string; source_url: string; title: string; content: string; image_url: string | null; optimization_status: string }) => [r.source_url.replace(/\/+$/, ""), r] as const));
        for (const row of unique) {
          const pending = waiting.get(row.source_url) as { id: string; title: string; content: string; image_url: string | null; optimization_status: string } | undefined;
          if (pending) {
            if (sourceWork >= IMPORT_SOURCE_BUDGET || Date.now() - startedAt >= IMPORT_TIME_BUDGET_MS) { backlog = true; continue; }
            sourceWork++;
            const pendingText = stripHtml(pending.content);
            const prepared = pending.optimization_status === "ready" ? null : (await rewrite(pending.title, [{ name: source.name, text: pendingText }])) ?? (pendingText.length > 600 ? { optimization: extractiveOptimization(pending.title, pendingText) } : null);
            if (pending.optimization_status !== "ready" && !prepared) { backlog = true; continue; }
            const image = editorialPhoto(pending.image_url);
            if (!canPublishImportedStory(true, source.image_mode, image)) { backlog = true; continue; }
            const { error } = await supabase.from("posts").update({ ...(prepared ? optimizationColumns(prepared.optimization, pending.title, pending.content) : {}), image_url: image, author_id: ownerId, author_name: ownerName, status: "published", rejection_note: null } as never).eq("id", pending.id).eq("status", "draft");
            if (error) { status = error.message; backlog = true; } else { added++; inserted++; }
            continue;
          }
          if (haveLink.has(row.source_url) || haveSlug.has(row.slug)) { skipped++; continue; }
          if (sourceWork >= IMPORT_SOURCE_BUDGET || Date.now() - startedAt >= IMPORT_TIME_BUDGET_MS) { status = "ok (more stories queued for next run)"; backlog = true; continue; }
          sourceWork++;
          const page = await readArticle(row.source_url);
          const fullText = page.text;
          const text = fullText.length > 300 ? fullText : stripHtml(row.content);
          // Same event already published by another outlet? Combine into that story.
          const twin = recent.find((p) => titleSimilarity(p.title, row.title) >= 0.6);
          if (twin) {
            const merged = twin.optimization_data?.manual ? null : await rewrite(twin.title, [{ name: twin.source_name ?? "RONB", text: stripHtml(twin.content ?? "") }, { name: source.name, text }]);
            const names = [...new Set([...(twin.source_name ?? "").split(" / ").filter(Boolean), source.name])].join(" / ");
            if (merged) {
              await supabase.from("posts").update({ ...optimizationColumns(merged.optimization, twin.title, merged.html, twin.optimization_data), content: merged.html, excerpt: merged.excerpt, source_name: names, rewritten_at: new Date().toISOString() } as never).eq("id", twin.id);
              twin.content = merged.html;
            } else {
              await supabase.from("posts").update({ source_name: names } as never).eq("id", twin.id);
            }
            twin.source_name = names;
            await supabase.from("merged_sources").insert({ source_url: row.source_url, post_id: twin.id, source_name: source.name } as never);
            skipped++; continue;
          }
          const ai = text.length > 200 ? await rewrite(row.title, [{ name: source.name, text }]) : null;
          const full = ai ? ai.html : fullText.length > 600 ? paraHtml(fullText) : null;
          const image = editorialPhoto(row.image_url) || (source.image_mode === "default" ? editorialPhoto(placeholder) : null);
          const needsPhoto = Boolean(full) && !canPublishImportedStory(true, source.image_mode, image);
          if (needsPhoto) { backlog = true; status = "waiting for AI photo; not published"; }
          const record = {
            ...row,
            ...(ai?.optimization.url_slug ? { slug: `${topicSlug(ai.optimization.url_slug)}-${row.slug.slice(-6)}` } : {}),
            title: ai?.title ?? row.title,
            excerpt: ai?.excerpt || row.excerpt,
            content: full ?? row.content,
            seo_keywords: ai?.keywords ?? [],
            ...(ai ? optimizationColumns(ai.optimization, ai.title, ai.html) : full ? optimizationColumns(extractiveOptimization(row.title, fullText), row.title, full) : {}),
            attachments: page.attachments,
            image_url: image,
            rewritten_at: ai ? new Date().toISOString() : null,
            // Never publish a teaser-only story: keep it as a draft for an editor.
            status: (ai || full) && canPublishImportedStory(Boolean(full), source.image_mode, image) ? "published" : "draft",
            rejection_note: needsPhoto ? "waiting_ai_photo" : !ai && !full ? "waiting_ai_optimization" : null,
          };
          const { data: ins, error } = await supabase.from("posts").insert(record as never).select("id").maybeSingle();
          if (error) { if (error.code === "23505") skipped++; else status = `partial: ${error.message}`; }
          else { added++; inserted++; if (record.status === "published" && ins) recent.push({ id: (ins as { id: string }).id, title: record.title, slug: record.slug, content: record.content, source_name: source.name }); }
        }
      }
      // Do not cache a partially drained feed: 304 must never strand waiting stories.
      await supabase.from("site_settings").upsert({ key: cacheKey, value: JSON.stringify(backlog ? {} : {
        etag: res.headers.get("etag") ?? undefined, modified: res.headers.get("last-modified") ?? undefined,
      }) } as never);
    } catch (e) {
      status = `error: ${e instanceof Error ? e.message : String(e)}`;
    }
    if (aiStopped) status += " · AI paused (credits/permission)";
    skippedAll += skipped;
    await supabase.from("news_sources").update({ last_fetched_at: new Date().toISOString(), last_status: status } as never).eq("id", source.id);
    report.push({ source: source.name, found, added, skipped, status });
  }

  } finally {
    await supabase.from("job_tokens").update({ token: "0" } as never).eq("name", "news_import_lock").eq("token", leaseToken);
  }
  return { inserted, skipped: skippedAll, report };
}

/** Manual "Refresh now" from the newsroom: staff only. */
export async function handle(req: Request): Promise<Response> {
  const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json" } });
  const supabase = createClient(SUPABASE_URL(), SERVICE_KEY(), { auth: { persistSession: false } });
  const token = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
  const { data: me } = await supabase.auth.getUser(token);
  if (!me?.user) return json({ error: "Sign in required." }, 401);
  const { data: staff } = await supabase.rpc("is_staff", { _user_id: me.user.id } as never);
  if (!staff) return json({ error: "You don't have permission to import news." }, 403);
  try {
    return json(await importFeeds(supabase));
  } catch (e) {
    const ref = crypto.randomUUID();
    console.error(ref, e instanceof Error ? e.message : "error");
    return json({ error: "News couldn't be imported.", ref }, 500);
  }
}
