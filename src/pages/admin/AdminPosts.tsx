import { TableRowsSkeleton } from "@/components/Skeletons";
import { adminTimeAgo, POST_STATUS_LABEL } from "@/lib/adminLanguage";
import { Link, useSearchParams } from "@/lib/router-compat";
import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { PlusCircle, Pencil, Trash2, ExternalLink, Search, Eye, ChevronLeft, ChevronRight, BarChart3 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAdminPosts } from "@/hooks/useNews";
import { useAuth } from "@/hooks/useAuth";
import { useAllCategories } from "@/hooks/useNews";
import { totalViews } from "@/lib/news";
import { confirmDialog } from "@/components/ConfirmDialog";
import AdminOldDrafts from "@/pages/admin/AdminOldDrafts";
import { prepareArticleForPublication } from "@/lib/article-optimization.functions";
import { useServerFn } from "@tanstack/react-start";

const PAGE = 25;
const fmtDate = (d?: string | null | undefined) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—");


const AdminPosts = () => {
  const { data: allPosts = [], isLoading } = useAdminPosts();
  const { user, isAdmin, isReporter, isWriter } = useAuth();
  const ownOnly = isReporter || isWriter;
  // Editors and reporters only ever see their own posts; admins see everything.
  const posts = useMemo(() => (isAdmin ? allPosts : allPosts.filter((p) => p.author_id === user?.id)), [allPosts, isAdmin, user?.id]);
  const qc = useQueryClient();
  const preparePublication = useServerFn(prepareArticleForPublication);
  const publishOne = async (id: string) => {
    const { updated_at, ...optimization } = await preparePublication({ data: { id } });
    const { data, error } = await supabase.from("posts").update({ ...optimization, status: "published", published_at: new Date().toISOString(), scheduled_at: null })
      .eq("id", id).eq("updated_at", updated_at).select("id").maybeSingle();
    if (error) throw error;
    if (!data) throw new Error("Article changed during optimization. Reload and try again.");
  };
  const [filter, setFilter] = useState("");
  const [status, setStatus] = useState<"all" | "review" | "published" | "scheduled" | "draft">("all");

  const [params, setParams] = useSearchParams();
  const author = params.get("author") ?? "all";
  const category = params.get("category") ?? "all";
  const [page, setPage] = useState(0);
  const { data: categories = [] } = useAllCategories();
  const authorKey = (p: { author_id?: string | null | undefined; author_name?: string | null | undefined }) => p.author_id ?? `name:${p.author_name ?? ""}`;
  /** Who wrote how many posts, split by status, for the author filter. */
  const authors = useMemo(() => {
    const m = new Map<string, { key: string; name: string; total: number; published: number; drafts: number }>();
    posts.forEach((p) => {
      const k = authorKey(p);
      const a = m.get(k) ?? { key: k, name: p.author_name || "Unknown", total: 0, published: 0, drafts: 0 };
      a.total++;
      if (p.status === "published") a.published++; else a.drafts++;
      m.set(k, a);
    });
    return [...m.values()].sort((a, b) => b.total - a.total);
  }, [posts]);
  const setParam = (k: string, v: string) => { const n = new URLSearchParams(params); if (v === "all") n.delete(k); else n.set(k, v); setParams(n, { replace: true }); setPage(0); };
  const setAuthor = (v: string) => setParam("author", v);

  const visible = posts.filter(
    (p) =>
      (author === "all" || authorKey(p) === author) &&
      (category === "all" || p.category_id === category) &&
      (!ownOnly || p.author_id === user?.id) &&
      (status === "all" || p.status === status) &&
      p.title.toLowerCase().includes(filter.trim().toLowerCase()),
  );

  const remove = async (id: string, title: string) => {
    if (!await confirmDialog(`"${title}" will be deleted permanently and can't be restored.`, { title: "Delete this post?", confirmLabel: "Delete" })) return;
    const { error } = await supabase.from("posts").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Post deleted.");
    qc.invalidateQueries({ queryKey: ["admin", "posts"] });
    qc.invalidateQueries({ queryKey: ["posts"] });
  };

  const togglePublish = async (id: string, current: string) => {
    const next = current === "published" ? "draft" : "published";
    if (next === "published") {
      try { await publishOne(id); toast.success("Post optimized and published."); }
      catch (error) { toast.error((error as Error).message); }
      qc.invalidateQueries({ queryKey: ["admin", "posts"] }); qc.invalidateQueries({ queryKey: ["posts"] }); return;
    }
    const { error } = await supabase
      .from("posts")
      .update({ status: next, published_at: null })
      .eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Post moved to draft.");
    qc.invalidateQueries({ queryKey: ["admin", "posts"] });
    qc.invalidateQueries({ queryKey: ["posts"] });
  };

  const canBulk = !isReporter;
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const pageRows = visible.slice(page * PAGE, page * PAGE + PAGE);
  const allVisibleSelected = visible.length > 0 && visible.every((p) => selected.has(p.id));
  const toggleOne = (id: string) => setSelected((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const toggleAll = () => setSelected(allVisibleSelected ? new Set() : new Set(visible.map((p) => p.id)));
  // Only act on selected posts that match the current filters, so hidden selections are never changed.
  const chosen = visible.filter((p) => selected.has(p.id));

  const bulk = async (action: "publish" | "draft" | "delete") => {
    const ids = chosen.map((p) => p.id);
    if (!ids.length) return;
    const n = ids.length;
    if (action === "delete" && !await confirmDialog(`${n} post${n > 1 ? "s" : ""} will be deleted permanently and can't be restored.`, { title: `Delete ${n} post${n > 1 ? "s" : ""}?`, confirmLabel: "Delete" })) return;
    if (action === "publish" && !await confirmDialog(`${n} post${n > 1 ? "s" : ""} will go live on the website now.`, { title: `Publish ${n} post${n > 1 ? "s" : ""}?`, confirmLabel: "Publish" })) return;
    setBusy(true);
    let error: { message: string } | null = null;
    let changed = n;
    if (action === "delete") { const r = await supabase.from("posts").delete().in("id", ids).select("id"); error = r.error; changed = r.data?.length ?? 0; }
    else if (action === "draft") { const r = await supabase.from("posts").update({ status: "draft", published_at: null }).in("id", ids).select("id"); error = r.error; changed = r.data?.length ?? 0; }
    else {
      // Keep the original publish time for posts that were already live.
      const fresh = chosen.filter((p) => p.status !== "published").map((p) => p.id);
      changed = n - fresh.length;
      for (const id of fresh) {
        try { await publishOne(id); changed++; }
        catch (failure) { error = { message: `${changed} of ${n} published. ${(failure as Error).message}` }; break; }
      }
    }
    setBusy(false);
    if (error) { toast.error(error.message); qc.invalidateQueries({ queryKey: ["admin", "posts"] }); qc.invalidateQueries({ queryKey: ["posts"] }); return; }
    if (changed < n) { qc.invalidateQueries({ queryKey: ["admin", "posts"] }); { toast.error(`Only ${changed} of ${n} posts could be changed. You may not have permission for the rest.`); return; } }
    toast.success(action === "delete" ? `${n} post${n > 1 ? "s" : ""} deleted.` : action === "draft" ? `${n} post${n > 1 ? "s" : ""} moved to draft.` : `${n} post${n > 1 ? "s" : ""} published.`);
    setSelected(new Set());
    // Update the list immediately; the full refetch of every post can take several seconds.
    const idSet = new Set(ids), stamp = new Date().toISOString();
    qc.setQueryData<typeof posts>(["admin", "posts"], (old) => old && (action === "delete"
      ? old.filter((p) => !idSet.has(p.id))
      : old.map((p) => !idSet.has(p.id) ? p : action === "draft" ? { ...p, status: "draft", published_at: null }
        : p.status === "published" ? p : { ...p, status: "published", published_at: stamp, scheduled_at: null })));
    qc.invalidateQueries({ queryKey: ["admin", "posts"] });
    qc.invalidateQueries({ queryKey: ["posts"] });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold text-foreground">{ownOnly ? "My Posts" : "All Posts"}</h1>
        <Link
          to="/admin/posts/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent text-accent-foreground font-semibold hover:bg-accent/90 transition-colors"
        >
          <PlusCircle className="w-4 h-4" /> Add New Post
        </Link>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={filter}
            onChange={(e) => { setFilter(e.target.value); setPage(0); }}
            placeholder="Search posts…"
            aria-label="Search posts"
            className="w-full rounded-lg border border-border bg-card pl-9 pr-3 py-2.5 text-sm focus:outline-hidden focus:ring-2 focus:ring-accent/40"
          />
        </div>
        {!ownOnly && (
          <select value={author} onChange={(e) => setAuthor(e.target.value)} aria-label="Filter by author"
            className="rounded-lg border border-border bg-card px-3 py-2.5 text-sm focus:outline-hidden focus:ring-2 focus:ring-accent/40">
            <option value="all">All authors</option>
            {authors.map((a) => <option key={a.key} value={a.key}>{a.name} ({a.total})</option>)}
          </select>
        )}
        <select value={category} onChange={(e) => setParam("category", e.target.value)} aria-label="Filter by category"
          className="rounded-lg border border-border bg-card px-3 py-2.5 text-sm focus:outline-hidden focus:ring-2 focus:ring-accent/40">
          <option value="all">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name_np}</option>)}
        </select>
        <div className="flex rounded-lg border border-border overflow-hidden bg-card">
          {(["all", "review", "published", "scheduled", "draft"] as const).map((s) => (
            <button
              key={s}
              onClick={() => { setStatus(s); setPage(0); }}
              className={`px-4 py-2.5 text-sm font-medium transition-colors ${
                status === s ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"
              }`}
            >
              {s === "all" ? "All" : POST_STATUS_LABEL[s]}
            </button>
          ))}
        </div>
      </div>

      {status === "draft" && isAdmin ? <AdminOldDrafts embedded /> : <>
      {canBulk && chosen.length > 0 && (
        <div role="toolbar" aria-label="Bulk actions" className="sticky top-2 z-20 flex flex-wrap items-center gap-2 rounded-lg border border-accent/30 bg-accent-soft px-4 py-2.5 shadow-card">
          <span className="mr-auto text-sm font-semibold text-foreground">{chosen.length} selected
            {!allVisibleSelected && visible.length > chosen.length && <button onClick={toggleAll} className="ml-3 text-accent underline-offset-2 hover:underline">Select all {visible.length}</button>}
          </span>
          <button disabled={busy} onClick={() => bulk("publish")} className="rounded-md bg-accent px-3 py-1.5 text-sm font-semibold text-accent-foreground hover:bg-accent/90 disabled:opacity-50">Publish</button>
          <button disabled={busy} onClick={() => bulk("draft")} className="rounded-md border border-border bg-card px-3 py-1.5 text-sm font-semibold text-foreground hover:bg-secondary disabled:opacity-50">Move to Draft</button>
          {isAdmin && <button disabled={busy} onClick={() => bulk("delete")} className="inline-flex items-center gap-1 rounded-md border border-destructive/40 bg-card px-3 py-1.5 text-sm font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-50"><Trash2 className="h-3.5 w-3.5" />Delete</button>}
          <button disabled={busy} onClick={() => setSelected(new Set())} className="rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:text-foreground">Clear</button>
        </div>
      )}

      <div className="ok-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="whitespace-nowrap bg-secondary text-left text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr>
                {canBulk && <th className="w-10 pl-4 py-3"><input type="checkbox" checked={allVisibleSelected} onChange={toggleAll} aria-label="Select all posts" className="h-4 w-4 accent-accent" /></th>}
                <th className="w-14 px-4 py-3">SN</th>
                <th className="px-3 py-3">Post Title</th>
                <th className="px-3 py-3">Category</th>
                <th className="px-3 py-3">Publish Date</th>
                <th className="px-3 py-3">Author</th>
                <th className="px-3 py-3 text-right">Total Views</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading && <TableRowsSkeleton cols={canBulk ? 9 : 8} />}
              {!isLoading && !visible.length && <tr><td colSpan={canBulk ? 9 : 8} className="p-10 text-center text-muted-foreground">No posts found.</td></tr>}
              {pageRows.map((post, i) => (
                <tr key={post.id} className={`group transition-colors hover:bg-secondary/50 ${selected.has(post.id) ? "bg-accent-soft/60" : ""}`}>
                  {canBulk && <td className="pl-4 py-3"><input type="checkbox" checked={selected.has(post.id)} onChange={() => toggleOne(post.id)} aria-label={`Select ${post.title}`} className="h-4 w-4 accent-accent" /></td>}
                  <td className="px-4 py-3 tabular-nums text-muted-foreground">{page * PAGE + i + 1}</td>
                  <td className="max-w-[420px] px-3 py-3">
                    <div className="flex items-center gap-3">
                      {post.image_url ? <img src={post.image_url} alt="" loading="lazy" className="h-10 w-14 shrink-0 rounded-sm object-cover" /> : <span className="h-10 w-14 shrink-0 rounded-sm bg-muted" />}
                      <div className="min-w-0">
                        <Link to={`/admin/posts/${post.id}`} className="line-clamp-2 font-semibold leading-snug text-foreground hover:text-accent">{post.title}</Link>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3"><span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent">{post.categories?.name_np ?? "Uncategorized"}</span></td>
                  <td className="whitespace-nowrap px-3 py-3 text-muted-foreground">
                    {post.status === "scheduled" && post.scheduled_at ? <>Scheduled<br /><span className="text-xs">{fmtDate(post.scheduled_at)}</span></> : post.published_at ? fmtDate(post.published_at) : <span title={`Updated ${adminTimeAgo(post.updated_at)}`}>Not published</span>}
                  </td>
                  <td className="px-3 py-3 text-foreground">{post.author_name || "Unknown"}</td>
                  <td className="px-3 py-3 text-right tabular-nums font-semibold text-foreground"><span className="inline-flex items-center gap-1"><Eye className="h-3.5 w-3.5 text-muted-foreground" />{totalViews(post).toLocaleString("en-US")}</span></td>
                  <td className="px-3 py-3"><div className="flex flex-wrap items-center gap-1.5">
                          <button disabled={isReporter || (!isAdmin && post.author_id !== user?.id)} onClick={() => togglePublish(post.id, post.status)} title="Change status"
                            className={`rounded-sm px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${post.status === "published" ? "bg-accent text-accent-foreground" : post.status === "scheduled" ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"}`}>
                            {POST_STATUS_LABEL[post.status] ?? post.status}
                          </button>
                        </div></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {post.status === "published" && (
                        <Link to={`/post/${post.slug}`} target="_blank" className="rounded-md p-2 text-muted-foreground hover:bg-secondary hover:text-accent" title="View" aria-label="View"><ExternalLink className="h-4 w-4" /></Link>
                      )}
                      {(isAdmin || post.author_id === user?.id) && <Link to={`/admin/posts/${post.id}`} className="rounded-md p-2 text-muted-foreground hover:bg-secondary hover:text-accent" title="Edit" aria-label="Edit"><Pencil className="h-4 w-4" /></Link>}
                      {isAdmin && (
                        <button onClick={() => remove(post.id, post.title)} className="rounded-md p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive" title="Delete" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {visible.length > PAGE && (
          <div className="flex items-center justify-between border-t border-border px-4 py-3 text-sm text-muted-foreground">
            <span>{page * PAGE + 1}–{Math.min(visible.length, page * PAGE + PAGE)} of {visible.length}</span>
            <div className="flex gap-1">
              <button disabled={page === 0} onClick={() => setPage(page - 1)} className="rounded-md border border-border p-1.5 disabled:opacity-40 hover:bg-secondary" aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></button>
              <button disabled={(page + 1) * PAGE >= visible.length} onClick={() => setPage(page + 1)} className="rounded-md border border-border p-1.5 disabled:opacity-40 hover:bg-secondary" aria-label="Next page"><ChevronRight className="h-4 w-4" /></button>
            </div>
          </div>
        )}
      </div>
      </>}
    </div>
  );
};

export default AdminPosts;