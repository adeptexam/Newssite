import { env } from "./env";
import { createClient } from "@supabase/supabase-js";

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
  return (raw ?? "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .trim();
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
  return (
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
  const { data: sources, error: srcErr } = await supabase
    .from("news_sources").select("id,name,feed_url,category_id,is_active").eq("is_active", true);
  if (srcErr) throw srcErr;
  const { data: cats } = await supabase.from("categories").select("id,slug");
  const slugToId = new Map(((cats ?? []) as Array<{ id: string; slug: string }>).map((c) => [c.slug, c.id]));
  // Imported stories belong to the publisher's master account (the first Super Admin).
  const { data: owner } = await supabase.from("user_roles").select("user_id").eq("role", "superadmin").order("created_at").limit(1).maybeSingle();
  const ownerId = (owner as { user_id?: string } | null)?.user_id ?? null;
  const { data: prof } = ownerId ? await supabase.from("profiles").select("full_name").eq("id", ownerId).maybeSingle() : { data: null };
  const ownerName = (prof as { full_name?: string } | null)?.full_name || "RONB Update";

  let inserted = 0, skippedAll = 0;
  const report: ImportReport["report"] = [];
  for (const source of (sources ?? []) as Array<{ id: string; name: string; feed_url: string; category_id: string | null }>) {
    let found = 0, added = 0, skipped = 0, status = "ok";
    try {
      const res = await fetch(source.feed_url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; RONBNewsBot/1.0)" }, signal: AbortSignal.timeout(20000) });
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
      // De-duplicate inside the feed itself, then against stored stories (both link variants and slug).
      const seen = new Set<string>();
      const unique = rows.filter((r) => !seen.has(r.source_url) && !seen.has(r.slug) && seen.add(r.source_url) && seen.add(r.slug));
      skipped += rows.length - unique.length;
      if (unique.length) {
        const links = unique.flatMap((r) => [r.source_url, r.source_url + "/"]);
        const [{ data: byLink }, { data: bySlug }] = await Promise.all([
          supabase.from("posts").select("source_url").in("source_url", links),
          supabase.from("posts").select("slug").in("slug", unique.map((r) => r.slug)),
        ]);
        const haveLink = new Set(((byLink ?? []) as Array<{ source_url: string }>).map((r) => r.source_url.replace(/\/+$/, "")));
        const haveSlug = new Set(((bySlug ?? []) as Array<{ slug: string }>).map((r) => r.slug));
        for (const row of unique) {
          if (haveLink.has(row.source_url) || haveSlug.has(row.slug)) { skipped++; continue; }
          const { error } = await supabase.from("posts").insert(row as never);
          if (error) { if (error.code === "23505") skipped++; else status = `partial: ${error.message}`; }
          else { added++; inserted++; }
        }
      }
    } catch (e) {
      status = `error: ${e instanceof Error ? e.message : String(e)}`;
    }
    skippedAll += skipped;
    await supabase.from("news_sources").update({ last_fetched_at: new Date().toISOString(), last_status: status } as never).eq("id", source.id);
    report.push({ source: source.name, found, added, skipped, status });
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
