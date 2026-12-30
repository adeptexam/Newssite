import { useState } from "react";
import { Copy, Check, WandSparkles, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { articleHead, type ArticleHeadInput } from "@/lib/seo";
import { SCHEMA_TYPES, topicSlug, type ArticleOptimization, type TechnicalOverrides } from "@/lib/articleOptimization";

const field = "w-full min-w-0 rounded-md border border-input bg-background p-2 text-sm font-normal";
const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function CodePanel({ title, code }: { title: string; code: string }) {
  const [copied, setCopied] = useState(false);
  return <details className="border-t border-border py-3"><summary className="cursor-pointer font-semibold">{title}</summary>
    <div className="flex justify-end pt-2"><Button type="button" variant="ghost" size="icon" title={copied ? "Copied" : "Copy"} aria-label={`Copy ${title}`} onClick={() => {
      void navigator.clipboard.writeText(code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }).catch(() => setCopied(false));
    }}>{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}</Button></div>
    <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-all rounded-md bg-muted p-3 font-mono text-xs">{code}</pre>
  </details>;
}
export default function TechnicalOptimization({ post, value, busy, disabled, onChange, onSlug, status }: {
  post: ArticleHeadInput; value: ArticleOptimization | null; busy: boolean; disabled: boolean; onChange: (data: ArticleOptimization) => void;
  onSlug: (slug: string) => void; status: string;
}) {
  const head = articleHead({ ...post, optimization_data: value, meta_title: value?.meta_title, meta_description: value?.meta_description, seo_keywords: value?.keywords ?? post.seo_keywords });
  const url = head.links[0]?.href ?? "";
  const meta = (key: string) => head.meta.find((m) => ("property" in m && m.property === key) || ("name" in m && m.name === key))?.content ?? "";
  const title = head.meta.find((m) => "title" in m)?.title ?? "";
  const tags = head.meta.map((m) => "title" in m ? `<title>${escape(m.title ?? "")}</title>` : "property" in m ? `<meta property="${escape(m.property ?? "")}" content="${escape(m.content ?? "")}">` : `<meta name="${escape(m.name ?? "")}" content="${escape(m.content ?? "")}">`).join("\n") + `\n<link rel="canonical" href="${escape(url)}">`;
  const schema = JSON.stringify(JSON.parse(head.scripts[0]?.children ?? "[]"), null, 2);
  const t = value?.technical ?? {};
  const edit = (key: keyof TechnicalOverrides, label: string, fallback: string) => value && <label className="block space-y-1 text-sm font-semibold">{label}
    <input aria-label={label} className={field} value={t[key] ?? ""} placeholder={fallback} disabled={disabled || busy}
      onChange={(e) => onChange({ ...value, technical: { ...t, [key]: e.target.value } })} />
  </label>;
  const newsEligible = status === "published" && Boolean(post.published_at) && Date.now() - Date.parse(post.published_at ?? "") <= 48 * 60 * 60 * 1000 && Date.parse(post.published_at ?? "") <= Date.now();
  return <>
    <label className="block space-y-2 font-semibold">URL slug (canonical)
      <div className="flex flex-wrap gap-2"><input aria-label="URL slug" className={`${field} flex-1 font-mono text-xs`} value={post.slug} maxLength={120} disabled={disabled || busy}
        onChange={(e) => onSlug(e.target.value.toLowerCase().replace(/[^a-z0-9\p{L}\p{M}\p{N}-]+/gu, "-"))} onBlur={() => onSlug(post.slug.replace(/-+/g, "-").replace(/^-|-$/g, ""))} />
        {value?.url_slug && <Button type="button" variant="outline" size="sm" disabled={disabled || busy} onClick={() => onSlug(topicSlug(value.url_slug ?? ""))}><WandSparkles className="mr-2 h-4 w-4" />Use AI topic slug</Button>}</div>
      <span className="block text-xs font-normal text-muted-foreground">{post.slug ? url : "Assigned before publication"}{status === "published" && " · Old saved URLs redirect after a deliberate slug change."}</span>
    </label>
    {value && <>
      <label className="block space-y-1 font-semibold">Schema type<select aria-label="Schema type" className={field} value={value.schema_type ?? "NewsArticle"} disabled={disabled || busy}
        onChange={(e) => { const type = SCHEMA_TYPES.find((x) => x === e.target.value); if (type) onChange({ ...value, schema_type: type }); }}>{SCHEMA_TYPES.map((type) => <option key={type}>{type}</option>)}</select></label>
      <div className="grid gap-3 sm:grid-cols-2">
        {edit("headline", "Schema headline", post.title)}{edit("description", "Schema description", meta("description"))}
        {edit("author_name", "Schema author name", post.author_name ?? "")}{edit("publisher_name", "Schema publisher name", "RONB Update")}
        {edit("citation", "Source / citation URL", post.source_url ?? "")}
        <label className="block space-y-1 font-semibold">Article language<select aria-label="Article language" className={field} value={t.language ?? ""} disabled={disabled || busy}
          onChange={(e) => { const language = e.target.value; const { language: ignored, ...rest } = t; if (language === "ne" || language === "en") onChange({ ...value, technical: { ...rest, language } }); else onChange({ ...value, technical: rest }); }}>
          <option value="">Automatic</option><option value="ne">Nepali</option><option value="en">English</option></select></label>
        {edit("home_label", "Breadcrumb home label", "होमपेज")}{post.categories && edit("category_label", "Breadcrumb category label", post.categories.name_np)}
        {edit("og_title", "Open Graph title", title)}{edit("og_description", "Open Graph description", meta("description"))}
        {edit("twitter_title", "Twitter title", title)}{edit("twitter_description", "Twitter description", meta("description"))}
      </div>
      <Button type="button" variant="ghost" size="sm" disabled={disabled || busy} onClick={() => { const { technical: ignored, ...rest } = value; onChange(rest); }}><RotateCcw className="mr-2 h-4 w-4" />Reset technical overrides</Button>
    </>}
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="min-w-0 space-y-1 border-l-2 border-primary pl-3"><p className="text-xs font-semibold uppercase text-muted-foreground">Google preview</p>
        <p className="truncate text-xs text-muted-foreground">{url}</p><p className="text-lg font-semibold text-primary">{title}</p><p className="text-muted-foreground">{meta("description")}</p></div>
      <div className="min-w-0"><p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Social previews</p>
        <div className="flex gap-3 border-y border-border py-3">{post.image_url && <img src={post.image_url} alt="Featured image preview" className="h-20 w-28 shrink-0 rounded-md object-cover" />}
          <div className="min-w-0"><p className="font-semibold">{meta("og:title")}</p><p className="text-muted-foreground">{meta("og:description")}</p></div></div>
        <p className="mt-2 font-semibold">Twitter: {meta("twitter:title")}</p><p className="text-muted-foreground">{meta("twitter:description")}</p>
      </div>
    </div>
    <dl className="grid gap-2 text-xs sm:grid-cols-2"><div><dt className="font-semibold">Published</dt><dd>{post.published_at || "Assigned on publication"}</dd></div><div><dt className="font-semibold">Last modified</dt><dd>{post.updated_at || "Assigned on save"}</dd></div></dl>
    <CodePanel title="Server-rendered meta tags" code={tags} />
    <CodePanel title={`JSON-LD: ${value?.schema_type ?? "NewsArticle"} + BreadcrumbList`} code={schema} />
    <p className="text-xs text-muted-foreground">Preview uses current unsaved values. Author, publisher and source edits must remain factual. Canonical, image, dates and breadcrumb URLs follow the actual story; publication timestamps are not AI-invented.</p>
    <div className="space-y-2 border-t border-border pt-3"><p><a className="text-primary underline" href="/sitemap-posts.xml" target="_blank" rel="noreferrer">Post sitemap</a>: {status === "published" ? "Eligible (published)" : "Not listed until publication"}</p>
      <p><a className="text-primary underline" href="/news-sitemap.xml" target="_blank" rel="noreferrer">News sitemap</a>: {newsEligible ? "Eligible (published within 48 hours)" : "Not eligible (unpublished or older than 48 hours)"}</p></div>
  </>;
}
