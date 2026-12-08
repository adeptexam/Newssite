import { r as __toESM } from "../_runtime.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as supabase } from "./client-BqXUOM6H.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { i as useQueryClient, n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { Dt as LoaderCircle, bn as CircleCheck, m as Upload, tn as FileUp, un as Download, x as TriangleAlert } from "../_libs/lucide-react.mjs";
import { r as cn, t as Button } from "./button-WzBdf3Qo.mjs";
import { o as useAuth } from "./useAuth-B4q0NYSV.mjs";
import { d as useAllCategories, o as slugify } from "./useNews-PwtVzm2N.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as sanitizeHtml } from "./RichTextEditor-Bccju8a-.mjs";
import { r as useBrand } from "./useBrand-gppoHEeU.mjs";
import { t as Input } from "./input-twCowLGR.mjs";
import { i as TabsTrigger$1, n as TabsContent$1, r as TabsList$1, t as Tabs$1 } from "../_libs/radix-ui__react-tabs.mjs";
import { n as ProgressIndicator, t as Progress$1 } from "../_libs/radix-ui__react-progress.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/import-export-8lPmqpG0.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var xmlEscape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
/** CDATA cannot contain "]]>", so split it across sections. */
var cdata = (s) => `<![CDATA[${(s ?? "").replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;
var clean = (s) => (s ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
var pad = (n) => String(n).padStart(2, "0");
/** WordPress uses "YYYY-MM-DD HH:MM:SS" in GMT. */
var wpDate = (iso) => {
	if (!iso) return "0000-00-00 00:00:00";
	const d = new Date(iso);
	return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
};
var toWpStatus = (s) => s === "published" ? "publish" : "draft";
var fromWpStatus = (s) => s === "publish" ? "published" : "draft";
var meta = (key, value) => value ? `\n\t\t<wp:postmeta><wp:meta_key>${cdata(key)}</wp:meta_key><wp:meta_value>${cdata(value)}</wp:meta_value></wp:postmeta>` : "";
function buildWordPressXml(posts, site) {
	const base = site.url.replace(/\/$/, "");
	const cats = /* @__PURE__ */ new Map();
	const tags = /* @__PURE__ */ new Set();
	const authors = /* @__PURE__ */ new Set();
	posts.forEach((p) => {
		p.categories.forEach((c) => cats.set(c.slug, c.name));
		p.tags.forEach((t) => tags.add(t));
		authors.add(p.author);
	});
	let nextId = 1;
	const items = [];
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
		if (thumbId && p.image_url) items.push(`\t<item>
\t\t<title>${cdata(clean(p.title))}</title>
\t\t<wp:post_id>${thumbId}</wp:post_id>
\t\t<wp:post_parent>${postId}</wp:post_parent>
\t\t<wp:status>${cdata("inherit")}</wp:status>
\t\t<wp:post_type>${cdata("attachment")}</wp:post_type>
\t\t<wp:attachment_url>${cdata(p.image_url)}</wp:attachment_url>
\t</item>`);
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
function buildBloggerXml(posts, site) {
	const base = site.url.replace(/\/$/, "");
	const now = (/* @__PURE__ */ new Date()).toISOString();
	const entries = posts.map((p, i) => {
		const link = `${base}/news/${encodeURIComponent(p.slug)}`;
		const body = p.image_url && !p.content.includes(p.image_url) ? `<p><img src="${xmlEscape(p.image_url)}" alt="${xmlEscape(p.title)}" /></p>${p.content}` : p.content;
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
var byTag = (el, ns, local) => Array.from(el.getElementsByTagNameNS(ns, local));
var firstText = (el, ns, local) => byTag(el, ns, local)[0]?.textContent?.trim() ?? "";
var WP = "http://wordpress.org/export/1.2/";
var WP11 = "http://wordpress.org/export/1.1/";
var ATOM = "http://www.w3.org/2005/Atom";
var isoFromWp = (s) => !s || s.startsWith("0000") ? null : (/* @__PURE__ */ new Date(s.replace(" ", "T") + "Z")).toISOString();
function detectFormat(doc) {
	if (doc.documentElement.localName === "feed") return "blogger";
	if (doc.documentElement.localName === "rss" && (doc.documentElement.outerHTML.includes(WP) || doc.documentElement.outerHTML.includes(WP11))) return "wordpress";
	return null;
}
function parseImport(doc) {
	if (doc.getElementsByTagName("parsererror").length) throw new Error("This file is not valid XML.");
	const format = detectFormat(doc);
	if (!format) throw new Error("Unsupported file. Use a WordPress (WXR) or Blogger export .xml file.");
	return format === "wordpress" ? parseWordPress(doc) : parseBlogger(doc);
}
function parseWordPress(doc) {
	const ns = doc.documentElement.outerHTML.includes(WP) ? WP : WP11;
	const items = Array.from(doc.getElementsByTagName("item"));
	const attachments = /* @__PURE__ */ new Map();
	items.forEach((it) => {
		if (firstText(it, ns, "post_type") === "attachment") attachments.set(firstText(it, ns, "post_id"), firstText(it, ns, "attachment_url"));
	});
	const posts = [];
	let skipped = 0;
	for (const it of items) {
		if (firstText(it, ns, "post_type") !== "post") {
			skipped++;
			continue;
		}
		const status = firstText(it, ns, "status");
		if (status === "trash" || status === "auto-draft") {
			skipped++;
			continue;
		}
		const metas = {};
		byTag(it, ns, "postmeta").forEach((m) => {
			metas[firstText(m, ns, "meta_key")] = firstText(m, ns, "meta_value");
		});
		const cats = Array.from(it.getElementsByTagName("category"));
		const date = isoFromWp(firstText(it, ns, "post_date_gmt")) ?? isoFromWp(firstText(it, ns, "post_date"));
		posts.push({
			title: it.getElementsByTagName("title")[0]?.textContent?.trim() ?? "",
			slug: decodeURIComponent(firstText(it, ns, "post_name")),
			content: byTag(it, "http://purl.org/rss/1.0/modules/content/", "encoded")[0]?.textContent ?? "",
			excerpt: byTag(it, "http://wordpress.org/export/1.2/excerpt/", "encoded")[0]?.textContent?.trim() ?? byTag(it, "http://wordpress.org/export/1.1/excerpt/", "encoded")[0]?.textContent?.trim() ?? "",
			status: fromWpStatus(status),
			published_at: date,
			updated_at: isoFromWp(firstText(it, ns, "post_modified_gmt")),
			author: byTag(it, "http://purl.org/dc/elements/1.1/", "creator")[0]?.textContent?.trim() ?? "",
			categories: cats.filter((c) => c.getAttribute("domain") === "category").map((c) => ({
				name: c.textContent?.trim() ?? "",
				slug: c.getAttribute("nicename") ?? ""
			})),
			tags: cats.filter((c) => c.getAttribute("domain") === "post_tag").map((c) => c.textContent?.trim() ?? "").filter(Boolean),
			image_url: attachments.get(metas["_thumbnail_id"] ?? "") ?? null,
			video_url: metas["_video_url"] || null,
			audio_url: metas["_audio_url"] || null
		});
	}
	return {
		format: "wordpress",
		posts,
		skippedNonPosts: skipped
	};
}
function parseBlogger(doc) {
	const entries = byTag(doc, ATOM, "entry");
	const posts = [];
	let skipped = 0;
	for (const e of entries) {
		const cats = byTag(e, ATOM, "category");
		const kind = cats.find((c) => c.getAttribute("scheme") === "http://schemas.google.com/g/2005#kind")?.getAttribute("term") ?? "";
		const typeEl = byTag(e, "http://schemas.google.com/blogger/2018", "type")[0]?.textContent;
		if (!(kind ? kind.endsWith("#post") : typeEl ? typeEl === "POST" : true)) {
			skipped++;
			continue;
		}
		const draft = /yes/i.test(e.getElementsByTagNameNS("*", "draft")[0]?.textContent ?? "") || byTag(e, "http://schemas.google.com/blogger/2018", "status")[0]?.textContent === "DRAFT";
		const content = byTag(e, ATOM, "content")[0]?.textContent ?? "";
		const altSlug = (byTag(e, ATOM, "link").find((l) => l.getAttribute("rel") === "alternate")?.getAttribute("href") ?? "").split("/").pop()?.replace(/\.html?$/, "") ?? "";
		const img = content.match(/<img[^>]+src=["']([^"']+)["']/i)?.[1] ?? null;
		const labels = cats.filter((c) => c.getAttribute("scheme") === "http://www.blogger.com/atom/ns#").map((c) => c.getAttribute("term") ?? "").filter(Boolean);
		posts.push({
			title: firstText(e, ATOM, "title"),
			slug: altSlug ? decodeURIComponent(altSlug) : "",
			content,
			excerpt: firstText(e, ATOM, "summary"),
			status: draft ? "draft" : "published",
			published_at: firstText(e, ATOM, "published") || null,
			updated_at: firstText(e, ATOM, "updated") || null,
			author: byTag(byTag(e, ATOM, "author")[0] ?? e, ATOM, "name")[0]?.textContent?.trim() ?? "",
			categories: labels.slice(0, 1).map((l) => ({
				name: l,
				slug: ""
			})),
			tags: labels.slice(1),
			image_url: img
		});
	}
	return {
		format: "blogger",
		posts,
		skippedNonPosts: skipped
	};
}
/** Match an imported category by slug or English/Nepali name (case-insensitive). */
function matchCategory(cat, categories) {
	const n = cat.name.trim().toLowerCase();
	const s = cat.slug.trim().toLowerCase();
	return categories.find((c) => s && c.slug.toLowerCase() === s || c.name.toLowerCase() === n || c.name_np.trim().toLowerCase() === n);
}
/** Return a slug not in `taken`, appending -2, -3… and recording it. */
function uniqueSlug(base, taken) {
	let slug = base, i = 2;
	while (taken.has(slug)) slug = `${base}-${i++}`;
	taken.add(slug);
	return slug;
}
var Tabs = Tabs$1;
var TabsList = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsList$1, {
	ref,
	className: cn("inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground", className),
	...props
}));
TabsList.displayName = TabsList$1.displayName;
var TabsTrigger = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger$1, {
	ref,
	className: cn("inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-xs", className),
	...props
}));
TabsTrigger.displayName = TabsTrigger$1.displayName;
var TabsContent = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent$1, {
	ref,
	className: cn("mt-2 ring-offset-background focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", className),
	...props
}));
TabsContent.displayName = TabsContent$1.displayName;
var Progress = import_react.forwardRef(({ className, value, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress$1, {
	ref,
	className: cn("relative h-4 w-full overflow-hidden rounded-full bg-secondary", className),
	...props,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProgressIndicator, {
		className: "h-full w-full flex-1 bg-primary transition-all",
		style: { transform: `translateX(-${100 - (value || 0)}%)` }
	})
}));
Progress.displayName = Progress$1.displayName;
var STAFF_ROLES = [
	"superadmin",
	"admin",
	"editor",
	"writer",
	"reporter"
];
var field = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm";
var label = "mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground";
function useStaff() {
	return useQuery({
		queryKey: ["admin", "staff-list"],
		queryFn: async () => {
			const [{ data: roles }, { data: profiles }] = await Promise.all([supabase.from("user_roles").select("user_id, role"), supabase.from("profiles").select("id, full_name, email")]);
			const out = /* @__PURE__ */ new Map();
			(roles ?? []).filter((r) => STAFF_ROLES.includes(r.role)).forEach((r) => {
				const p = (profiles ?? []).find((x) => x.id === r.user_id);
				const prev = out.get(r.user_id);
				if (!prev || STAFF_ROLES.indexOf(r.role) < STAFF_ROLES.indexOf(prev.role)) out.set(r.user_id, {
					id: r.user_id,
					name: p?.full_name || p?.email?.split("@")[0] || "Staff",
					role: r.role
				});
			});
			return [...out.values()].sort((a, b) => a.name.localeCompare(b.name));
		}
	});
}
var download = (text, name) => {
	const url = URL.createObjectURL(new Blob([text], { type: "application/xml;charset=utf-8" }));
	const a = Object.assign(document.createElement("a"), {
		href: url,
		download: name
	});
	document.body.appendChild(a);
	a.click();
	a.remove();
	setTimeout(() => URL.revokeObjectURL(url), 1e3);
};
function ExportPanel({ staff }) {
	const { data: categories = [] } = useAllCategories();
	const brand = useBrand();
	const [format, setFormat] = (0, import_react.useState)("wordpress");
	const [categoryId, setCategoryId] = (0, import_react.useState)("");
	const [authorId, setAuthorId] = (0, import_react.useState)("");
	const [status, setStatus] = (0, import_react.useState)("published");
	const [from, setFrom] = (0, import_react.useState)("");
	const [to, setTo] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const applyFilters = (q) => {
		q = q.neq("is_sample", true);
		if (categoryId) q = q.eq("category_id", categoryId);
		if (authorId) q = q.eq("author_id", authorId);
		if (status !== "all") q = q.eq("status", status);
		if (from) q = q.gte("created_at", `${from}T00:00:00`);
		if (to) q = q.lte("created_at", `${to}T23:59:59.999`);
		return q;
	};
	const { data: count, isFetching } = useQuery({
		queryKey: [
			"export-count",
			categoryId,
			authorId,
			status,
			from,
			to
		],
		queryFn: async () => {
			const { count } = await applyFilters(supabase.from("posts").select("id", {
				count: "exact",
				head: true
			}));
			return count ?? 0;
		}
	});
	const run = async () => {
		setBusy(true);
		try {
			const rows = [];
			for (let page = 0;; page++) {
				const { data, error } = await applyFilters(supabase.from("posts").select("title, slug, content, excerpt, status, published_at, updated_at, author_name, image_url, video_url, audio_url, seo_keywords, categories(name, name_np, slug)")).order("published_at", {
					ascending: false,
					nullsFirst: false
				}).range(page * 500, page * 500 + 499);
				if (error) throw error;
				rows.push(...data ?? []);
				if (!data || data.length < 500) break;
			}
			const posts = rows.map((r) => {
				const c = r["categories"];
				return {
					title: String(r["title"] ?? ""),
					slug: String(r["slug"] ?? ""),
					content: String(r["content"] ?? ""),
					excerpt: String(r["excerpt"] ?? ""),
					status: r["status"] === "published" ? "published" : "draft",
					published_at: r["published_at"] ?? null,
					updated_at: r["updated_at"] ?? null,
					author: String(r["author_name"] || brand.name),
					categories: c ? [{
						name: c.name_np || c.name,
						slug: c.slug
					}] : [],
					tags: (r["seo_keywords"] ?? []).filter(Boolean),
					image_url: r["image_url"] ?? null,
					video_url: r["video_url"] ?? null,
					audio_url: r["audio_url"] ?? null
				};
			});
			if (!posts.length) {
				toast.error("No posts match these filters");
				return;
			}
			const site = {
				title: brand.name,
				url: window.location.origin,
				description: brand.description
			};
			const stamp = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
			download(format === "wordpress" ? buildWordPressXml(posts, site) : buildBloggerXml(posts, site), `${slugify(brand.name)}-${format}-${stamp}.xml`);
			toast.success(`Exported ${posts.length} posts`);
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Export failed");
		} finally {
			setBusy(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6 lg:grid-cols-[1fr_320px]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-5 rounded-lg border bg-card p-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: label,
				children: "File format"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: [[
					"wordpress",
					"WordPress (WXR .xml)",
					"Import in WordPress via Tools → Import → WordPress"
				], [
					"blogger",
					"Blogger (Atom .xml)",
					"Import in Blogger via Settings → Manage blog → Import content"
				]].map(([v, t, d]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setFormat(v),
					className: `rounded-md border p-3 text-left transition-colors ${format === v ? "border-primary bg-primary/5 ring-1 ring-primary" : "hover:border-primary/50"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-sm font-semibold",
						children: t
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-1 text-xs text-muted-foreground",
						children: d
					})]
				}, v))
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: label,
						children: "Category"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: field,
						value: categoryId,
						onChange: (e) => setCategoryId(e.target.value),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "All categories"
						}), categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
							value: c.id,
							children: [
								c.parent_id ? "— " : "",
								c.name,
								" (",
								c.name_np,
								")"
							]
						}, c.id))]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: label,
						children: "Author"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: field,
						value: authorId,
						onChange: (e) => setAuthorId(e.target.value),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "All authors"
						}), staff.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: s.id,
							children: s.name
						}, s.id))]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: label,
						children: "Status"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: field,
						value: status,
						onChange: (e) => setStatus(e.target.value),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "published",
								children: "Published"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "draft",
								children: "Drafts"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "all",
								children: "All statuses"
							})
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: label,
						children: "From"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "date",
						value: from,
						max: to || void 0,
						onChange: (e) => setFrom(e.target.value)
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: label,
						children: "To"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "date",
						value: to,
						min: from || void 0,
						onChange: (e) => setTo(e.target.value)
					})] })
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "h-fit space-y-4 rounded-lg border bg-card p-5 lg:sticky lg:top-20",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-sm text-muted-foreground",
					children: "Posts selected"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-3xl font-bold",
					children: isFetching ? "…" : (count ?? 0).toLocaleString()
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "Includes title, content, summary, slug, dates, status, author, category, tags, featured photo, video and audio links."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					className: "w-full",
					onClick: run,
					disabled: busy || !count,
					children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-4 w-4" }), " Download export file"]
				})
			]
		})]
	});
}
function ImportPanel({ staff }) {
	const { user } = useAuth();
	const { data: categories = [] } = useAllCategories();
	const qc = useQueryClient();
	const [fileName, setFileName] = (0, import_react.useState)("");
	const [parsed, setParsed] = (0, import_react.useState)(null);
	const [authorMap, setAuthorMap] = (0, import_react.useState)({});
	const [catMap, setCatMap] = (0, import_react.useState)({});
	const [dupes, setDupes] = (0, import_react.useState)("skip");
	const [asDraft, setAsDraft] = (0, import_react.useState)(true);
	const [progress, setProgress] = (0, import_react.useState)(null);
	const [result, setResult] = (0, import_react.useState)(null);
	const authors = (0, import_react.useMemo)(() => [...new Set((parsed?.posts ?? []).map((p) => p.author || "(no author)"))], [parsed]);
	const importCats = (0, import_react.useMemo)(() => {
		const m = /* @__PURE__ */ new Map();
		(parsed?.posts ?? []).forEach((p) => p.categories.forEach((c) => m.set(c.name, c)));
		return [...m.values()];
	}, [parsed]);
	const onFile = async (f) => {
		setResult(null);
		setParsed(null);
		if (!f) return;
		if (f.size > 52428800) {
			toast.error("File is larger than 50 MB. Split the export and try again.");
			return;
		}
		setFileName(f.name);
		try {
			const p = parseImport(new DOMParser().parseFromString(await f.text(), "application/xml"));
			if (!p.posts.length) {
				toast.error("No posts found in this file");
				return;
			}
			setParsed(p);
			const me = user?.id ?? staff[0]?.id ?? "";
			const am = {};
			p.posts.forEach((x) => {
				const name = x.author || "(no author)";
				am[name] = staff.find((s) => s.name.toLowerCase() === name.toLowerCase())?.id ?? me;
			});
			setAuthorMap(am);
			const cm = {};
			p.posts.forEach((x) => x.categories.forEach((c) => {
				cm[c.name] = matchCategory(c, categories)?.id ?? "__new";
			}));
			setCatMap(cm);
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Could not read this file");
		}
	};
	const run = async () => {
		if (!parsed) return;
		setProgress(0);
		const res = {
			created: 0,
			skipped: 0,
			failed: []
		};
		try {
			const finalCat = { ...catMap };
			for (const c of importCats) {
				if (finalCat[c.name] !== "__new") continue;
				const slug = slugify(c.slug || c.name);
				const existing = categories.find((x) => x.slug === slug);
				if (existing) {
					finalCat[c.name] = existing.id;
					continue;
				}
				const { data, error } = await supabase.from("categories").insert({
					name: c.name,
					name_np: c.name,
					slug,
					color: "blue",
					sort_order: categories.length + 1
				}).select("id").single();
				if (error) {
					res.failed.push(`Category “${c.name}”: ${error.message}`);
					finalCat[c.name] = null;
				} else finalCat[c.name] = data.id;
			}
			const slugs = parsed.posts.map((p) => slugify(p.slug || p.title));
			const taken = /* @__PURE__ */ new Set();
			for (let i = 0; i < slugs.length; i += 200) {
				const { data } = await supabase.from("posts").select("slug").in("slug", slugs.slice(i, i + 200));
				(data ?? []).forEach((r) => taken.add(r.slug));
			}
			const staffName = (id) => staff.find((s) => s.id === id)?.name ?? null;
			const rows = [];
			for (const p of parsed.posts) {
				const base = slugify(p.slug || p.title);
				if (taken.has(base) && dupes === "skip") {
					res.skipped++;
					continue;
				}
				const authorId = authorMap[p.author || "(no author)"] || user?.id || null;
				const published = !asDraft && p.status === "published";
				rows.push({
					title: p.title.slice(0, 300) || "(untitled)",
					slug: uniqueSlug(base, taken),
					content: sanitizeHtml(p.content),
					excerpt: p.excerpt.replace(/<[^>]*>/g, "").slice(0, 600) || null,
					image_url: p.image_url,
					video_url: p.video_url ?? null,
					audio_url: p.audio_url ?? null,
					category_id: p.categories[0] ? finalCat[p.categories[0].name] ?? null : null,
					author_id: authorId,
					author_name: authorId ? staffName(authorId) : null,
					status: published ? "published" : "draft",
					published_at: published ? p.published_at ?? (/* @__PURE__ */ new Date()).toISOString() : null,
					seo_keywords: p.tags.slice(0, 20),
					is_sample: false
				});
			}
			for (let i = 0; i < rows.length; i += 20) {
				const chunk = rows.slice(i, i + 20);
				const { error } = await supabase.from("posts").insert(chunk);
				if (error) for (const r of chunk) {
					const { error: e1 } = await supabase.from("posts").insert(r);
					if (e1) res.failed.push(`“${String(r["title"]).slice(0, 60)}”: ${e1.message}`);
					else res.created++;
				}
				else res.created += chunk.length;
				setProgress(Math.round((i + chunk.length) / rows.length * 100));
			}
			setProgress(100);
			setResult(res);
			qc.invalidateQueries({ queryKey: ["posts"] });
			qc.invalidateQueries({ queryKey: ["categories"] });
			toast.success(`Imported ${res.created} posts`);
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Import failed");
			setProgress(null);
		}
	};
	const running = progress !== null && !result;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed bg-card p-8 text-center hover:border-primary/60",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileUp, { className: "h-8 w-8 text-primary" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm font-semibold",
						children: fileName || "Choose a WordPress or Blogger export file (.xml)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-muted-foreground",
						children: "WordPress: Tools → Export → Posts. Blogger: Settings → Back up content."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "file",
						accept: ".xml,application/xml,text/xml,.atom",
						className: "sr-only",
						onChange: (e) => onFile(e.target.files?.[0]),
						disabled: running
					})
				]
			}),
			parsed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg border bg-card p-4 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [parsed.format === "wordpress" ? "WordPress" : "Blogger", " file"] }),
						" · ",
						parsed.posts.length,
						" posts ·",
						" ",
						parsed.posts.filter((p) => p.status === "published").length,
						" published · ",
						authors.length,
						" authors · ",
						importCats.length,
						" categories",
						parsed.skippedNonPosts > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							" · ",
							parsed.skippedNonPosts,
							" pages, comments or attachments ignored"
						] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-5 lg:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-lg border bg-card p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "mb-3 font-semibold",
							children: "1. Assign authors"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2",
							children: authors.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-[1fr_1fr] items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate text-sm",
									children: a
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									className: field,
									value: authorMap[a] ?? "",
									onChange: (e) => setAuthorMap({
										...authorMap,
										[a]: e.target.value
									}),
									children: staff.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
										value: s.id,
										children: [
											s.name,
											" (",
											s.role,
											")"
										]
									}, s.id))
								})]
							}, a))
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-lg border bg-card p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "mb-3 font-semibold",
								children: "2. Match categories"
							}),
							importCats.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "No categories in this file; posts import uncategorised."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-2",
								children: importCats.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-[1fr_1fr] items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate text-sm",
										children: c.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										className: field,
										value: catMap[c.name] ?? "",
										onChange: (e) => setCatMap({
											...catMap,
											[c.name]: e.target.value
										}),
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "__new",
												children: "+ Create new category"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "",
												children: "Uncategorised"
											}),
											categories.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
												value: x.id,
												children: [
													x.name,
													" (",
													x.name_np,
													")"
												]
											}, x.id))
										]
									})]
								}, c.name))
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-lg border bg-card p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "mb-3 font-semibold",
							children: "3. Options"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-4 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: label,
								children: "If a post link already exists"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: field,
								value: dupes,
								onChange: (e) => setDupes(e.target.value),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "skip",
									children: "Skip it"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "rename",
									children: "Import with a new link (-2, -3…)"
								})]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: label,
								children: "Status after import"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: field,
								value: asDraft ? "draft" : "keep",
								onChange: (e) => setAsDraft(e.target.value === "draft"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "draft",
									children: "Save everything as Draft for review"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "keep",
									children: "Keep original status"
								})]
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-xs text-muted-foreground",
							children: "Photos keep their original web addresses. Content is cleaned of unsafe code before saving."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex flex-wrap items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: run,
								disabled: running || !!result,
								children: [
									running ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "h-4 w-4" }),
									" Import ",
									parsed.posts.length,
									" posts"
								]
							}), progress !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "min-w-[200px] flex-1",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress, { value: progress })
							})]
						})
					]
				})
			] }),
			result && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border bg-card p-4 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 font-semibold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-primary" }), " Import finished"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1",
						children: [
							result.created,
							" imported · ",
							result.skipped,
							" skipped as duplicates · ",
							result.failed.length,
							" failed"
						]
					}),
					result.failed.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 max-h-48 space-y-1 overflow-auto text-xs text-destructive",
						children: result.failed.map((f, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-3 w-3 shrink-0" }), f]
						}, i))
					})
				]
			})
		]
	});
}
function AdminImportExport() {
	const { data: staff = [] } = useStaff();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "text-2xl font-bold",
			children: "Import & Export"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "Move posts to and from WordPress or Blogger using their standard XML files."
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
			defaultValue: "export",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
					value: "export",
					children: "Export"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
					value: "import",
					children: "Import"
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "export",
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExportPanel, { staff })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "import",
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImportPanel, { staff })
				})
			]
		})]
	});
}
var SplitComponent = AdminImportExport;
//#endregion
export { SplitComponent as component };
