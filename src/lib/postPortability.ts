/**
 * WordPress (WXR 1.2) and Blogger (Atom) post import/export.
 * Builders are pure string functions; parsers take a DOM Document so they run in the browser.
 */
import { decodeNewsText } from "./decodeNewsText";

export type PortablePost = {
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  status: "published" | "draft";
  published_at: string | null;
  updated_at: string | null;
  author: string;
  categories: { name: string; slug: string }[];
  tags: string[];
  image_url: string | null;
  video_url?: string | null | undefined;
  audio_url?: string | null | undefined;
};

export type SiteInfo = { title: string; url: string; description: string };

const xmlEscape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
/** CDATA cannot contain "]]>", so split it across sections. */
export const cdata = (s: string) => `<![CDATA[${(s ?? "").replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;
// Strip characters that are illegal in XML 1.0.
// eslint-disable-next-line no-control-regex
const clean = (s: string | null | undefined) => (s ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");

const pad = (n: number) => String(n).padStart(2, "0");
/** WordPress uses "YYYY-MM-DD HH:MM:SS" in GMT. */
export const wpDate = (iso: string | null) => {
  if (!iso) return "0000-00-00 00:00:00";
  const d = new Date(iso);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
};

export const toWpStatus = (s: string) => (s === "published" ? "publish" : "draft");
export const fromWpStatus = (s: string | null | undefined): "published" | "draft" => (s === "publish" ? "published" : "draft");

const meta = (key: string, value: string | null | undefined) =>
  value ? `\n\t\t<wp:postmeta><wp:meta_key>${cdata(key)}</wp:meta_key><wp:meta_value>${cdata(value)}</wp:meta_value></wp:postmeta>` : "";

export function buildWordPressXml(posts: PortablePost[], site: SiteInfo): string {
  const base = site.url.replace(/\/$/, "");
  const cats = new Map<string, string>();
  const tags = new Set<string>();
  const authors = new Set<string>();
  posts.forEach((p) => { p.categories.forEach((c) => cats.set(c.slug, c.name)); p.tags.forEach((t) => tags.add(t)); authors.add(p.author); });

  let nextId = 1;
  const items: string[] = [];
  for (const p of posts) {
    const postId = nextId++;
    const thumbId = p.image_url ? nextId++ : 0;
    const link = `${base}/news/${encodeURIComponent(p.slug)}`;
    items.push(`\t<item>
\t\t<title>${cdata(clean(p.title))}</title>
\t\t<link>${xmlEscape(link)}</link>
\t\t<pubDate>${p.published_at ? new Date(p.published_at).toUTCString() : ""}</pubDate>
\t\t<dc:creator>${cdata(clean(p.author))}</dc:creator>
\t\t<guid isPermaLink="false">${xmlEscape(link)}</guid>
\t\t<description></description>
\t\t<content:encoded>${cdata(clean(p.content))}</content:encoded>
\t\t<excerpt:encoded>${cdata(clean(p.excerpt))}</excerpt:encoded>
\t\t<wp:post_id>${postId}</wp:post_id>
\t\t<wp:post_date>${cdata(wpDate(p.published_at))}</wp:post_date>
\t\t<wp:post_date_gmt>${cdata(wpDate(p.published_at))}</wp:post_date_gmt>
\t\t<wp:post_modified_gmt>${cdata(wpDate(p.updated_at))}</wp:post_modified_gmt>
\t\t<wp:comment_status>${cdata("open")}</wp:comment_status>
\t\t<wp:post_name>${cdata(p.slug)}</wp:post_name>
\t\t<wp:status>${cdata(toWpStatus(p.status))}</wp:status>
\t\t<wp:post_parent>0</wp:post_parent>
\t\t<wp:post_type>${cdata("post")}</wp:post_type>
${p.categories.map((c) => `\t\t<category domain="category" nicename="${xmlEscape(c.slug)}">${cdata(clean(c.name))}</category>`).join("\n")}
${p.tags.map((t) => `\t\t<category domain="post_tag" nicename="${xmlEscape(t)}">${cdata(clean(t))}</category>`).join("\n")}${thumbId ? meta("_thumbnail_id", String(thumbId)) : ""}${meta("_video_url", p.video_url)}${meta("_audio_url", p.audio_url)}
\t</item>`);
    if (thumbId && p.image_url) {
      items.push(`\t<item>
\t\t<title>${cdata(clean(p.title))}</title>
\t\t<wp:post_id>${thumbId}</wp:post_id>
\t\t<wp:post_parent>${postId}</wp:post_parent>
\t\t<wp:status>${cdata("inherit")}</wp:status>
\t\t<wp:post_type>${cdata("attachment")}</wp:post_type>
\t\t<wp:attachment_url>${cdata(p.image_url)}</wp:attachment_url>
\t</item>`);
    }
  }

  return `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0"
\txmlns:excerpt="http://wordpress.org/export/1.2/excerpt/"
\txmlns:content="http://purl.org/rss/1.0/modules/content/"
\txmlns:wfw="http://wellformedweb.org/CommentAPI/"
\txmlns:dc="http://purl.org/dc/elements/1.1/"
\txmlns:wp="http://wordpress.org/export/1.2/">
<channel>
\t<title>${cdata(site.title)}</title>
\t<link>${xmlEscape(base)}</link>
\t<description>${cdata(site.description)}</description>
\t<language>ne</language>
\t<wp:wxr_version>1.2</wp:wxr_version>
\t<wp:base_site_url>${xmlEscape(base)}</wp:base_site_url>
\t<wp:base_blog_url>${xmlEscape(base)}</wp:base_blog_url>
${[...authors].map((a, i) => `\t<wp:author><wp:author_id>${i + 1}</wp:author_id><wp:author_login>${cdata(a)}</wp:author_login><wp:author_display_name>${cdata(a)}</wp:author_display_name></wp:author>`).join("\n")}
${[...cats].map(([slug, name]) => `\t<wp:category><wp:category_nicename>${cdata(slug)}</wp:category_nicename><wp:category_parent>${cdata("")}</wp:category_parent><wp:cat_name>${cdata(name)}</wp:cat_name></wp:category>`).join("\n")}
${[...tags].map((t) => `\t<wp:tag><wp:tag_slug>${cdata(t)}</wp:tag_slug><wp:tag_name>${cdata(t)}</wp:tag_name></wp:tag>`).join("\n")}
\t<generator>${xmlEscape(site.title)}</generator>
${items.join("\n")}
</channel>
</rss>
`;
}

export function buildBloggerXml(posts: PortablePost[], site: SiteInfo): string {
  const base = site.url.replace(/\/$/, "");
  const now = new Date().toISOString();
  const entries = posts.map((p, i) => {
    const link = `${base}/news/${encodeURIComponent(p.slug)}`;
    const body = p.image_url && !p.content.includes(p.image_url)
      ? `<p><img src="${xmlEscape(p.image_url)}" alt="${xmlEscape(p.title)}" /></p>${p.content}`
      : p.content;
    const labels = [...p.categories.map((c) => c.name), ...p.tags];
    return `<entry>
<id>tag:blogger.com,1999:blog-export.post-${i + 1}</id>
<published>${p.published_at ?? p.updated_at ?? now}</published>
<updated>${p.updated_at ?? p.published_at ?? now}</updated>
<category scheme="http://schemas.google.com/g/2005#kind" term="http://schemas.google.com/blogger/2008/kind#post"/>
${labels.map((l) => `<category scheme="http://www.blogger.com/atom/ns#" term="${xmlEscape(clean(l))}"/>`).join("\n")}
<title type="text">${xmlEscape(clean(p.title))}</title>
<content type="html">${xmlEscape(clean(body))}</content>
<summary type="text">${xmlEscape(clean(p.excerpt))}</summary>
<link rel="alternate" type="text/html" href="${xmlEscape(link)}" title="${xmlEscape(clean(p.title))}"/>
<author><name>${xmlEscape(clean(p.author))}</name></author>${p.status === "draft" ? `\n<app:control xmlns:app="http://purl.org/atom/app#"><app:draft>yes</app:draft></app:control>` : ""}
</entry>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xmlns:app="http://purl.org/atom/app#">
<id>tag:blogger.com,1999:blog-export</id>
<updated>${now}</updated>
<title type="text">${xmlEscape(site.title)}</title>
<link rel="alternate" type="text/html" href="${xmlEscape(base)}"/>
<generator version="1.0" uri="${xmlEscape(base)}">${xmlEscape(site.title)}</generator>
${entries.join("\n")}
</feed>
`;
}

/* ---------------- Import ---------------- */

export type ImportFormat = "wordpress" | "blogger";
export type ParsedImport = { format: ImportFormat; posts: PortablePost[]; skippedNonPosts: number };

const byTag = (el: Element | Document, ns: string, local: string) => Array.from(el.getElementsByTagNameNS(ns, local));
const firstText = (el: Element, ns: string, local: string) => byTag(el, ns, local)[0]?.textContent?.trim() ?? "";
const WP = "http://wordpress.org/export/1.2/";
const WP11 = "http://wordpress.org/export/1.1/";
const ATOM = "http://www.w3.org/2005/Atom";

const isoFromWp = (s: string) => (!s || s.startsWith("0000") ? null : new Date(s.replace(" ", "T") + "Z").toISOString());

export function detectFormat(doc: Document): ImportFormat | null {
  if (doc.documentElement.localName === "feed") return "blogger";
  if (doc.documentElement.localName === "rss" && (doc.documentElement.outerHTML.includes(WP) || doc.documentElement.outerHTML.includes(WP11))) return "wordpress";
  return null;
}

export function parseImport(doc: Document): ParsedImport {
  if (doc.getElementsByTagName("parsererror").length) throw new Error("This file is not valid XML.");
  const format = detectFormat(doc);
  if (!format) throw new Error("Unsupported file. Use a WordPress (WXR) or Blogger export .xml file.");
  return format === "wordpress" ? parseWordPress(doc) : parseBlogger(doc);
}

function parseWordPress(doc: Document): ParsedImport {
  const ns = doc.documentElement.outerHTML.includes(WP) ? WP : WP11;
  const items = Array.from(doc.getElementsByTagName("item"));
  const attachments = new Map<string, string>();
  items.forEach((it) => {
    if (firstText(it, ns, "post_type") === "attachment") attachments.set(firstText(it, ns, "post_id"), firstText(it, ns, "attachment_url"));
  });
  const posts: PortablePost[] = [];
  let skipped = 0;
  for (const it of items) {
    if (firstText(it, ns, "post_type") !== "post") { skipped++; continue; }
    const status = firstText(it, ns, "status");
    if (status === "trash" || status === "auto-draft") { skipped++; continue; }
    const metas: Record<string, string> = {};
    byTag(it, ns, "postmeta").forEach((m) => { metas[firstText(m, ns, "meta_key")] = firstText(m, ns, "meta_value"); });
    const cats = Array.from(it.getElementsByTagName("category"));
    const date = isoFromWp(firstText(it, ns, "post_date_gmt")) ?? isoFromWp(firstText(it, ns, "post_date"));
    posts.push({
      title: decodeNewsText(it.getElementsByTagName("title")[0]?.textContent?.trim() ?? ""),
      slug: decodeURIComponent(firstText(it, ns, "post_name")),
      content: byTag(it, "http://purl.org/rss/1.0/modules/content/", "encoded")[0]?.textContent ?? "",
      excerpt: byTag(it, "http://wordpress.org/export/1.2/excerpt/", "encoded")[0]?.textContent?.trim()
        ?? byTag(it, "http://wordpress.org/export/1.1/excerpt/", "encoded")[0]?.textContent?.trim() ?? "",
      status: fromWpStatus(status),
      published_at: date,
      updated_at: isoFromWp(firstText(it, ns, "post_modified_gmt")),
      author: byTag(it, "http://purl.org/dc/elements/1.1/", "creator")[0]?.textContent?.trim() ?? "",
      categories: cats.filter((c) => c.getAttribute("domain") === "category")
        .map((c) => ({ name: c.textContent?.trim() ?? "", slug: c.getAttribute("nicename") ?? "" })),
      tags: cats.filter((c) => c.getAttribute("domain") === "post_tag").map((c) => c.textContent?.trim() ?? "").filter(Boolean),
      image_url: attachments.get(metas["_thumbnail_id"] ?? "") ?? null,
      video_url: metas["_video_url"] || null,
      audio_url: metas["_audio_url"] || null,
    });
  }
  return { format: "wordpress", posts, skippedNonPosts: skipped };
}

function parseBlogger(doc: Document): ParsedImport {
  const entries = byTag(doc, ATOM, "entry");
  const posts: PortablePost[] = [];
  let skipped = 0;
  for (const e of entries) {
    const cats = byTag(e, ATOM, "category");
    const kind = cats.find((c) => c.getAttribute("scheme") === "http://schemas.google.com/g/2005#kind")?.getAttribute("term") ?? "";
    const typeEl = byTag(e, "http://schemas.google.com/blogger/2018", "type")[0]?.textContent;
    const isPost = kind ? kind.endsWith("#post") : typeEl ? typeEl === "POST" : true;
    if (!isPost) { skipped++; continue; }
    const draft = /yes/i.test(e.getElementsByTagNameNS("*", "draft")[0]?.textContent ?? "")
      || byTag(e, "http://schemas.google.com/blogger/2018", "status")[0]?.textContent === "DRAFT";
    const content = byTag(e, ATOM, "content")[0]?.textContent ?? "";
    const alt = byTag(e, ATOM, "link").find((l) => l.getAttribute("rel") === "alternate")?.getAttribute("href") ?? "";
    const altSlug = alt.split("/").pop()?.replace(/\.html?$/, "") ?? "";
    const img = content.match(/<img[^>]+src=["']([^"']+)["']/i)?.[1] ?? null;
    const labels = cats.filter((c) => c.getAttribute("scheme") === "http://www.blogger.com/atom/ns#").map((c) => c.getAttribute("term") ?? "").filter(Boolean);
    posts.push({
      title: decodeNewsText(firstText(e, ATOM, "title")),
      slug: altSlug ? decodeURIComponent(altSlug) : "",
      content,
      excerpt: firstText(e, ATOM, "summary"),
      status: draft ? "draft" : "published",
      published_at: firstText(e, ATOM, "published") || null,
      updated_at: firstText(e, ATOM, "updated") || null,
      author: byTag(byTag(e, ATOM, "author")[0] ?? e, ATOM, "name")[0]?.textContent?.trim() ?? "",
      categories: labels.slice(0, 1).map((l) => ({ name: l, slug: "" })),
      tags: labels.slice(1),
      image_url: img,
    });
  }
  return { format: "blogger", posts, skippedNonPosts: skipped };
}

/** Match an imported category by slug or English/Nepali name (case-insensitive). */
export function matchCategory<T extends { id: string; name: string; name_np: string; slug: string }>(
  cat: { name: string; slug: string }, categories: T[],
): T | undefined {
  const n = cat.name.trim().toLowerCase();
  const s = cat.slug.trim().toLowerCase();
  return categories.find((c) => (s && c.slug.toLowerCase() === s) || c.name.toLowerCase() === n || c.name_np.trim().toLowerCase() === n);
}

/** Return a slug not in `taken`, appending -2, -3… and recording it. */
export function uniqueSlug(base: string, taken: Set<string>): string {
  let slug = base, i = 2;
  while (taken.has(slug)) slug = `${base}-${i++}`;
  taken.add(slug);
  return slug;
}
