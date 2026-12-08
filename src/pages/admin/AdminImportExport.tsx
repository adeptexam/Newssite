import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, Upload, FileUp, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAllCategories } from "@/hooks/useNews";
import { useAuth } from "@/hooks/useAuth";
import { useBrand } from "@/hooks/useBrand";
import { slugify } from "@/lib/news";
import { sanitizeHtml } from "@/components/RichTextEditor";
import {
  buildBloggerXml, buildWordPressXml, matchCategory, parseImport, uniqueSlug,
  type ParsedImport, type PortablePost,
} from "@/lib/postPortability";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";

type Staff = { id: string; name: string; role: string };
const STAFF_ROLES = ["superadmin", "admin", "editor", "writer", "reporter"];
const field = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm";
const label = "mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground";

function useStaff() {
  return useQuery({
    queryKey: ["admin", "staff-list"],
    queryFn: async (): Promise<Staff[]> => {
      const [{ data: roles }, { data: profiles }] = await Promise.all([
        supabase.from("user_roles").select("user_id, role"),
        supabase.from("profiles").select("id, full_name, email"),
      ]);
      const out = new Map<string, Staff>();
      (roles ?? []).filter((r) => STAFF_ROLES.includes(r.role)).forEach((r) => {
        const p = (profiles ?? []).find((x) => x.id === r.user_id);
        const prev = out.get(r.user_id);
        if (!prev || STAFF_ROLES.indexOf(r.role) < STAFF_ROLES.indexOf(prev.role))
          out.set(r.user_id, { id: r.user_id, name: p?.full_name || p?.email?.split("@")[0] || "Staff", role: r.role });
      });
      return [...out.values()].sort((a, b) => a.name.localeCompare(b.name));
    },
  });
}

const download = (text: string, name: string) => {
  const url = URL.createObjectURL(new Blob([text], { type: "application/xml;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

function ExportPanel({ staff }: { staff: Staff[] }) {
  const { data: categories = [] } = useAllCategories();
  const brand = useBrand();
  const [format, setFormat] = useState<"wordpress" | "blogger">("wordpress");
  const [categoryId, setCategoryId] = useState("");
  const [authorId, setAuthorId] = useState("");
  const [status, setStatus] = useState<"all" | "published" | "draft">("published");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [busy, setBusy] = useState(false);

  const applyFilters = <Q extends { eq: (c: string, v: string) => Q; neq: (c: string, v: boolean) => Q; gte: (c: string, v: string) => Q; lte: (c: string, v: string) => Q }>(q: Q) => {
    q = q.neq("is_sample", true);
    if (categoryId) q = q.eq("category_id", categoryId);
    if (authorId) q = q.eq("author_id", authorId);
    if (status !== "all") q = q.eq("status", status);
    if (from) q = q.gte("created_at", `${from}T00:00:00`);
    if (to) q = q.lte("created_at", `${to}T23:59:59.999`);
    return q;
  };

  const { data: count, isFetching } = useQuery({
    queryKey: ["export-count", categoryId, authorId, status, from, to],
    queryFn: async () => {
      const { count } = await applyFilters(supabase.from("posts").select("id", { count: "exact", head: true }) as never) as unknown as { count: number | null };
      return count ?? 0;
    },
  });

  const run = async () => {
    setBusy(true);
    try {
      const rows: Record<string, unknown>[] = [];
      for (let page = 0; ; page++) {
        const q = applyFilters(supabase.from("posts")
          .select("title, slug, content, excerpt, status, published_at, updated_at, author_name, image_url, video_url, audio_url, seo_keywords, categories(name, name_np, slug)") as never) as unknown as {
          order: (c: string, o: object) => { range: (a: number, b: number) => Promise<{ data: Record<string, unknown>[] | null; error: Error | null }> };
        };
        const { data, error } = await q.order("published_at", { ascending: false, nullsFirst: false }).range(page * 500, page * 500 + 499);
        if (error) throw error;
        rows.push(...(data ?? []));
        if (!data || data.length < 500) break;
      }
      const posts: PortablePost[] = rows.map((r) => {
        const c = r["categories"] as { name: string; name_np: string; slug: string } | null;
        return {
          title: String(r["title"] ?? ""), slug: String(r["slug"] ?? ""), content: String(r["content"] ?? ""), excerpt: String(r["excerpt"] ?? ""),
          status: r["status"] === "published" ? "published" : "draft",
          published_at: (r["published_at"] as string) ?? null, updated_at: (r["updated_at"] as string) ?? null,
          author: String(r["author_name"] || brand.name),
          categories: c ? [{ name: c.name_np || c.name, slug: c.slug }] : [],
          tags: ((r["seo_keywords"] as string[]) ?? []).filter(Boolean),
          image_url: (r["image_url"] as string) ?? null, video_url: (r["video_url"] as string) ?? null, audio_url: (r["audio_url"] as string) ?? null,
        };
      });
      if (!posts.length) { toast.error("No posts match these filters"); return; }
      const site = { title: brand.name, url: window.location.origin, description: brand.description };
      const stamp = new Date().toISOString().slice(0, 10);
      download(format === "wordpress" ? buildWordPressXml(posts, site) : buildBloggerXml(posts, site),
        `${slugify(brand.name)}-${format}-${stamp}.xml`);
      toast.success(`Exported ${posts.length} posts`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Export failed");
    } finally { setBusy(false); }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-5 rounded-lg border bg-card p-5">
        <div>
          <span className={label}>File format</span>
          <div className="grid gap-3 sm:grid-cols-2">
            {([["wordpress", "WordPress (WXR .xml)", "Import in WordPress via Tools → Import → WordPress"], ["blogger", "Blogger (Atom .xml)", "Import in Blogger via Settings → Manage blog → Import content"]] as const).map(([v, t, d]) => (
              <button key={v} type="button" onClick={() => setFormat(v)}
                className={`rounded-md border p-3 text-left transition-colors ${format === v ? "border-primary bg-primary/5 ring-1 ring-primary" : "hover:border-primary/50"}`}>
                <div className="text-sm font-semibold">{t}</div>
                <div className="mt-1 text-xs text-muted-foreground">{d}</div>
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <label><span className={label}>Category</span>
            <select className={field} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">All categories</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.parent_id ? "— " : ""}{c.name} ({c.name_np})</option>)}
            </select></label>
          <label><span className={label}>Author</span>
            <select className={field} value={authorId} onChange={(e) => setAuthorId(e.target.value)}>
              <option value="">All authors</option>
              {staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select></label>
          <label><span className={label}>Status</span>
            <select className={field} value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
              <option value="published">Published</option><option value="draft">Drafts</option><option value="all">All statuses</option>
            </select></label>
          <label><span className={label}>From</span><Input type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} /></label>
          <label><span className={label}>To</span><Input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} /></label>
        </div>
      </div>
      <aside className="h-fit space-y-4 rounded-lg border bg-card p-5 lg:sticky lg:top-20">
        <div className="text-sm text-muted-foreground">Posts selected</div>
        <div className="text-3xl font-bold">{isFetching ? "…" : (count ?? 0).toLocaleString()}</div>
        <p className="text-xs text-muted-foreground">Includes title, content, summary, slug, dates, status, author, category, tags, featured photo, video and audio links.</p>
        <Button className="w-full" onClick={run} disabled={busy || !count}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} Download export file
        </Button>
      </aside>
    </div>
  );
}

type Result = { created: number; skipped: number; failed: string[] };

function ImportPanel({ staff }: { staff: Staff[] }) {
  const { user } = useAuth();
  const { data: categories = [] } = useAllCategories();
  const qc = useQueryClient();
  const [fileName, setFileName] = useState("");
  const [parsed, setParsed] = useState<ParsedImport | null>(null);
  const [authorMap, setAuthorMap] = useState<Record<string, string>>({});
  const [catMap, setCatMap] = useState<Record<string, string>>({});
  const [dupes, setDupes] = useState<"skip" | "rename">("skip");
  const [asDraft, setAsDraft] = useState(true);
  const [progress, setProgress] = useState<number | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  const authors = useMemo(() => [...new Set((parsed?.posts ?? []).map((p) => p.author || "(no author)"))], [parsed]);
  const importCats = useMemo(() => {
    const m = new Map<string, { name: string; slug: string }>();
    (parsed?.posts ?? []).forEach((p) => p.categories.forEach((c) => m.set(c.name, c)));
    return [...m.values()];
  }, [parsed]);

  const onFile = async (f: File | undefined) => {
    setResult(null); setParsed(null);
    if (!f) return;
    if (f.size > 50 * 1024 * 1024) { toast.error("File is larger than 50 MB. Split the export and try again."); return; }
    setFileName(f.name);
    try {
      const doc = new DOMParser().parseFromString(await f.text(), "application/xml");
      const p = parseImport(doc);
      if (!p.posts.length) { toast.error("No posts found in this file"); return; }
      setParsed(p);
      const me = user?.id ?? staff[0]?.id ?? "";
      const am: Record<string, string> = {};
      p.posts.forEach((x) => {
        const name = x.author || "(no author)";
        am[name] = staff.find((s) => s.name.toLowerCase() === name.toLowerCase())?.id ?? me;
      });
      setAuthorMap(am);
      const cm: Record<string, string> = {};
      p.posts.forEach((x) => x.categories.forEach((c) => { cm[c.name] = matchCategory(c, categories)?.id ?? "__new"; }));
      setCatMap(cm);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not read this file");
    }
  };

  const run = async () => {
    if (!parsed) return;
    setProgress(0);
    const res: Result = { created: 0, skipped: 0, failed: [] };
    try {
      // Create missing categories first.
      const finalCat: Record<string, string | null> = { ...catMap };
      for (const c of importCats) {
        if (finalCat[c.name] !== "__new") continue;
        const slug = slugify(c.slug || c.name);
        const existing = categories.find((x) => x.slug === slug);
        if (existing) { finalCat[c.name] = existing.id; continue; }
        const { data, error } = await supabase.from("categories")
          .insert({ name: c.name, name_np: c.name, slug, color: "blue", sort_order: categories.length + 1 }).select("id").single();
        if (error) { res.failed.push(`Category “${c.name}”: ${error.message}`); finalCat[c.name] = null; } else finalCat[c.name] = data.id;
      }
      const slugs = parsed.posts.map((p) => slugify(p.slug || p.title));
      const taken = new Set<string>();
      for (let i = 0; i < slugs.length; i += 200) {
        const { data } = await supabase.from("posts").select("slug").in("slug", slugs.slice(i, i + 200));
        (data ?? []).forEach((r) => taken.add(r.slug));
      }
      const staffName = (id: string) => staff.find((s) => s.id === id)?.name ?? null;
      const rows: Record<string, unknown>[] = [];
      for (const p of parsed.posts) {
        const base = slugify(p.slug || p.title);
        if (taken.has(base) && dupes === "skip") { res.skipped++; continue; }
        const authorId = authorMap[p.author || "(no author)"] || user?.id || null;
        const published = !asDraft && p.status === "published";
        rows.push({
          title: p.title.slice(0, 300) || "(untitled)", slug: uniqueSlug(base, taken),
          content: sanitizeHtml(p.content), excerpt: p.excerpt.replace(/<[^>]*>/g, "").slice(0, 600) || null,
          image_url: p.image_url, video_url: p.video_url ?? null, audio_url: p.audio_url ?? null,
          category_id: p.categories[0] ? finalCat[p.categories[0].name] ?? null : null,
          author_id: authorId, author_name: authorId ? staffName(authorId) : null,
          status: published ? "published" : "draft",
          published_at: published ? p.published_at ?? new Date().toISOString() : null,
          seo_keywords: p.tags.slice(0, 20), is_sample: false,
        });
      }
      for (let i = 0; i < rows.length; i += 20) {
        const chunk = rows.slice(i, i + 20);
        const { error } = await supabase.from("posts").insert(chunk as never);
        if (error) {
          // Retry one by one so a single bad row doesn't sink the batch.
          for (const r of chunk) {
            const { error: e1 } = await supabase.from("posts").insert(r as never);
            if (e1) res.failed.push(`“${String(r["title"]).slice(0, 60)}”: ${e1.message}`); else res.created++;
          }
        } else res.created += chunk.length;
        setProgress(Math.round(((i + chunk.length) / rows.length) * 100));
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

  return (
    <div className="space-y-5">
      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed bg-card p-8 text-center hover:border-primary/60">
        <FileUp className="h-8 w-8 text-primary" />
        <span className="text-sm font-semibold">{fileName || "Choose a WordPress or Blogger export file (.xml)"}</span>
        <span className="text-xs text-muted-foreground">WordPress: Tools → Export → Posts. Blogger: Settings → Back up content.</span>
        <input type="file" accept=".xml,application/xml,text/xml,.atom" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} disabled={running} />
      </label>

      {parsed && (
        <>
          <div className="rounded-lg border bg-card p-4 text-sm">
            <b>{parsed.format === "wordpress" ? "WordPress" : "Blogger"} file</b> · {parsed.posts.length} posts ·{" "}
            {parsed.posts.filter((p) => p.status === "published").length} published · {authors.length} authors · {importCats.length} categories
            {parsed.skippedNonPosts > 0 && <> · {parsed.skippedNonPosts} pages, comments or attachments ignored</>}
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <section className="rounded-lg border bg-card p-4">
              <h3 className="mb-3 font-semibold">1. Assign authors</h3>
              <div className="space-y-2">
                {authors.map((a) => (
                  <div key={a} className="grid grid-cols-[1fr_1fr] items-center gap-3">
                    <span className="truncate text-sm">{a}</span>
                    <select className={field} value={authorMap[a] ?? ""} onChange={(e) => setAuthorMap({ ...authorMap, [a]: e.target.value })}>
                      {staff.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.role})</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </section>
            <section className="rounded-lg border bg-card p-4">
              <h3 className="mb-3 font-semibold">2. Match categories</h3>
              {importCats.length === 0 && <p className="text-sm text-muted-foreground">No categories in this file; posts import uncategorised.</p>}
              <div className="space-y-2">
                {importCats.map((c) => (
                  <div key={c.name} className="grid grid-cols-[1fr_1fr] items-center gap-3">
                    <span className="truncate text-sm">{c.name}</span>
                    <select className={field} value={catMap[c.name] ?? ""} onChange={(e) => setCatMap({ ...catMap, [c.name]: e.target.value })}>
                      <option value="__new">+ Create new category</option>
                      <option value="">Uncategorised</option>
                      {categories.map((x) => <option key={x.id} value={x.id}>{x.name} ({x.name_np})</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <section className="rounded-lg border bg-card p-4">
            <h3 className="mb-3 font-semibold">3. Options</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <label><span className={label}>If a post link already exists</span>
                <select className={field} value={dupes} onChange={(e) => setDupes(e.target.value as typeof dupes)}>
                  <option value="skip">Skip it</option><option value="rename">Import with a new link (-2, -3…)</option>
                </select></label>
              <label><span className={label}>Status after import</span>
                <select className={field} value={asDraft ? "draft" : "keep"} onChange={(e) => setAsDraft(e.target.value === "draft")}>
                  <option value="draft">Save everything as Draft for review</option><option value="keep">Keep original status</option>
                </select></label>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">Photos keep their original web addresses. Content is cleaned of unsafe code before saving.</p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button onClick={run} disabled={running || !!result}>
                {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} Import {parsed.posts.length} posts
              </Button>
              {progress !== null && <div className="min-w-[200px] flex-1"><Progress value={progress} /></div>}
            </div>
          </section>
        </>
      )}

      {result && (
        <div className="rounded-lg border bg-card p-4 text-sm">
          <div className="flex items-center gap-2 font-semibold"><CheckCircle2 className="h-4 w-4 text-primary" /> Import finished</div>
          <p className="mt-1">{result.created} imported · {result.skipped} skipped as duplicates · {result.failed.length} failed</p>
          {result.failed.length > 0 && (
            <ul className="mt-2 max-h-48 space-y-1 overflow-auto text-xs text-destructive">
              {result.failed.map((f, i) => <li key={i} className="flex gap-1"><AlertTriangle className="h-3 w-3 shrink-0" />{f}</li>)}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default function AdminImportExport() {
  const { data: staff = [] } = useStaff();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Import &amp; Export</h1>
        <p className="text-sm text-muted-foreground">Move posts to and from WordPress or Blogger using their standard XML files.</p>
      </div>
      <Tabs defaultValue="export">
        <TabsList><TabsTrigger value="export">Export</TabsTrigger><TabsTrigger value="import">Import</TabsTrigger></TabsList>
        <TabsContent value="export" className="mt-4"><ExportPanel staff={staff} /></TabsContent>
        <TabsContent value="import" className="mt-4"><ImportPanel staff={staff} /></TabsContent>
      </Tabs>
    </div>
  );
}
