// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Admin = any;

/**
 * Upgrades old teaser-only drafts: reads the full article from the original source, then publishes it
 * with starting views. Drafts whose full text cannot be found stay drafts (marked so they are not retried).
 * Bounded per run so it never slows the site; runs after each scheduled import.
 */
export async function upgradeDrafts(supabase: Admin, limit = 60): Promise<{ published: number; kept: number }> {
  const { data: pause } = await supabase.from("site_settings").select("value").eq("key", "news_import_ai_pause").maybeSingle();
  if (pause?.value) return { published: 0, kept: 0 };
  const { data: sources } = await supabase.from("news_sources").select("name,image_mode");
  const aiSources = new Set((sources ?? []).filter((s: { image_mode: string }) => s.image_mode === "ai").map((s: { name: string }) => s.name));
  const { readArticle } = await import("./news-rewrite.server");
  const { data } = await supabase.from("posts").select("id,title,content,source_url,source_name,created_at,image_url")
    .eq("status", "draft").eq("optimization_status", "ready").eq("is_sample", false).is("upgrade_attempted_at", null).not("source_url", "is", null)
    .order("created_at", { ascending: false }).limit(limit);
  const rows = (data ?? []) as Array<{ id: string; title: string; content: string | null; source_url: string; source_name: string | null; created_at: string; image_url: string | null }>;
  const ENT: Record<string, string> = { ndash: "–", mdash: "—", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", hellip: "…" };
  const esc = (s: string) => s.replace(/&(\w+);/g, (m, n: string) => ENT[n] ?? m).replace(/&#(\d+);/g, (_m, d: string) => String.fromCharCode(Number(d))).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  let published = 0, kept = 0;
  for (let i = 0; i < rows.length; i += 6) {
    await Promise.all(rows.slice(i, i + 6).map(async (p) => {
      if (aiSources.has(p.source_name ?? "") && !p.image_url?.includes("news-illustrations/")) { kept++; return; }
      const now = new Date().toISOString();
      const page = await readArticle(p.source_url);
      // Short news is fine when the page itself is short; require real Nepali article text, longer than the teaser.
      const teaser = (p.content ?? "").replace(/<[^>]*>/g, " ").trim().length;
      if (page.text.length < 250 || page.text.length <= teaser || !/[\u0900-\u097F]/.test(page.text)) {
        kept++;
        await supabase.from("posts").update({ upgrade_attempted_at: now } as never).eq("id", p.id);
        return;
      }
      const html = page.text.split(/\n\n+/).map((t) => `<p>${esc(t)}</p>`).join("\n");
      const seed = [...p.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
      const { error } = await supabase.from("posts").update({
        content: html, attachments: page.attachments, status: "published",
        published_at: p.created_at, manual_views: 750 + (seed % 4251), upgrade_attempted_at: now,
      } as never).eq("id", p.id);
      if (error) kept++; else published++;
    }));
  }
  return { published, kept };
}
