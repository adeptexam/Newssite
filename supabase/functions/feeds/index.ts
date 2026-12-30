// Public, read-only feeds: XML sitemap, Google News sitemap and RSS 2.0.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const SITE = "https://newsify-your-spot.lovable.app";
const NAME = "RONB Update";
const STATIC = ["/", "/latest", "/search", "/about", "/contact", "/advertise", "/press", "/privacy", "/terms"];

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const type = new URL(req.url).searchParams.get("type") ?? "sitemap";
  if (!["sitemap", "news", "rss"].includes(type)) {
    return new Response("unknown feed", { status: 400, headers: corsHeaders });
  }

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!);
  const since = new Date(Date.now() - 2 * 86400_000).toISOString();
  let q = db
    .from("posts")
    .select("title,slug,excerpt,image_url,published_at,updated_at,author_name,categories(name_np)")
    .eq("status", "published")
    .eq("is_sample", false)
    .order("published_at", { ascending: false });
  q = type === "news" ? q.gte("published_at", since).limit(1000) : q.limit(type === "rss" ? 50 : 5000);
  const { data: posts, error } = await q;
  if (error) return new Response("feed unavailable", { status: 500, headers: corsHeaders });

  let body = "";
  let ctype = "application/xml; charset=utf-8";

  if (type === "sitemap") {
    const { data: cats } = await db.from("categories").select("slug");
    const urls = [
      ...STATIC.map((p) => `<url><loc>${SITE}${p}</loc></url>`),
      ...(cats ?? []).map((c) => `<url><loc>${SITE}/category/${encodeURIComponent(c.slug)}</loc></url>`),
      ...(posts ?? []).map(
        (p) => `<url><loc>${SITE}/post/${encodeURIComponent(p.slug)}</loc><lastmod>${p.updated_at ?? p.published_at}</lastmod></url>`,
      ),
    ];
    body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`;
  } else if (type === "news") {
    const urls = (posts ?? []).map(
      (p) =>
        `<url><loc>${SITE}/post/${encodeURIComponent(p.slug)}</loc><news:news><news:publication><news:name>${NAME}</news:name><news:language>ne</news:language></news:publication><news:publication_date>${p.published_at}</news:publication_date><news:title>${esc(p.title)}</news:title></news:news></url>`,
    );
    body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">${urls.join("")}</urlset>`;
  } else {
    ctype = "application/rss+xml; charset=utf-8";
    const items = (posts ?? []).map((p) => {
      const link = `${SITE}/post/${encodeURIComponent(p.slug)}`;
      const cat = (p.categories as { name_np?: string } | null)?.name_np;
      const published = p.published_at ? new Date(p.published_at).toUTCString() : "";
      return `<item><title>${esc(p.title)}</title><link>${link}</link><guid isPermaLink="true">${link}</guid>${published ? `<pubDate>${published}</pubDate>` : ""}${p.excerpt ? `<description>${esc(p.excerpt)}</description>` : ""}${cat ? `<category>${esc(cat)}</category>` : ""}</item>`;
    });
    body = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${NAME}</title><link>${SITE}</link><description>नेपालका ताजा समाचार</description><language>ne</language><lastBuildDate>${new Date().toUTCString()}</lastBuildDate>${items.join("")}</channel></rss>`;
  }

  return new Response(body, {
    headers: { ...corsHeaders, "Content-Type": ctype, "Cache-Control": "public, max-age=300, s-maxage=600" },
  });
});
