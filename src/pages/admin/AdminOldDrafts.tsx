import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, ExternalLink, Loader2, Pencil, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "@/lib/router-compat";
import { useAuth } from "@/hooks/useAuth";
import { useAllCategories } from "@/hooks/useNews";
import { confirmDialog } from "@/components/ConfirmDialog";

const PAGE = 50;
type Row = { id: string; title: string; source_name: string | null; source_url: string | null; created_at: string; is_sample: boolean; categories: { name_np: string } | null };
type F = { q: string; source: string; category: string; before: string };

/** Old drafts = imported (has source link) or sample drafts. New newsroom drafts are never listed here. */
function base(f: F, cols: string) {
  let q = supabase.from("posts").select(cols, { count: "exact" }).eq("status", "draft").or("source_url.not.is.null,is_sample.eq.true");
  if (f.source === "sample") q = q.eq("is_sample", true);
  else if (f.source !== "all") q = q.eq("source_name", f.source);
  if (f.category !== "all") q = q.eq("category_id", f.category);
  if (f.before) q = q.lt("created_at", new Date(f.before + "T23:59:59").toISOString());
  if (f.q.trim()) q = q.ilike("title", `%${f.q.trim()}%`);
  return q;
}

const AdminOldDrafts = () => {
  const { isAdmin } = useAuth();
  const qc = useQueryClient();
  const { data: categories = [] } = useAllCategories();
  const [f, setF] = useState<F>({ q: "", source: "all", category: "all", before: "" });
  const [page, setPage] = useState(0);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState<string | null>(null);
  const set = (k: keyof F, v: string) => { setF((o) => ({ ...o, [k]: v })); setPage(0); setSel(new Set()); };

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "old-drafts", f, page],
    enabled: isAdmin,
    queryFn: async () => {
      const r = await base(f, "id,title,source_name,source_url,created_at,is_sample,categories(name_np)")
        .order("created_at", { ascending: true }).range(page * PAGE, page * PAGE + PAGE - 1);
      if (r.error) throw r.error;
      return { rows: (r.data ?? []) as unknown as Row[], total: r.count ?? 0 };
    },
  });
  const rows = data?.rows ?? [], total = data?.total ?? 0;

  const del = async (ids: string[]) => {
    let done = 0;
    for (let i = 0; i < ids.length; i += 100) {
      const r = await supabase.from("posts").delete().in("id", ids.slice(i, i + 100)).select("id");
      if (r.error) { toast.error(r.error.message); break; }
      done += r.data?.length ?? 0;
      setBusy(`Deleting… ${done} of ${ids.length}`);
    }
    return done;
  };
  const finish = (n: number) => {
    setBusy(null); setSel(new Set());
    toast.success(`${n} draft${n === 1 ? "" : "s"} deleted.`);
    qc.invalidateQueries({ queryKey: ["admin"] });
  };
  const deleteSelected = async () => {
    const ids = [...sel];
    if (!ids.length || !await confirmDialog(`${ids.length} draft${ids.length > 1 ? "s" : ""} will be deleted permanently and can't be restored.`, { title: "Delete selected drafts?", confirmLabel: "Delete" })) return;
    setBusy("Deleting…"); finish(await del(ids));
  };
  const deleteAllMatching = async () => {
    if (!total || !await confirmDialog(`All ${total} drafts matching these filters will be deleted permanently and can't be restored. Published stories are never affected.`, { title: `Delete ${total} drafts?`, confirmLabel: `Delete ${total}` })) return;
    setBusy("Collecting drafts…");
    const ids: string[] = [];
    for (let o = 0; ; o += 1000) {
      const r = await base(f, "id").order("id").range(o, o + 999);
      if (r.error) { toast.error(r.error.message); setBusy(null); return; }
      ids.push(...((r.data ?? []) as unknown as { id: string }[]).map((x) => x.id));
      if ((r.data?.length ?? 0) < 1000) break;
    }
    finish(await del(ids));
  };

  if (!isAdmin) return <div className="ok-surface p-10 text-center text-muted-foreground">Only administrators can review old drafts.</div>;
  const allOnPage = rows.length > 0 && rows.every((r) => sel.has(r.id));
  const field = "rounded-lg border border-border bg-card px-3 py-2.5 text-sm";

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground">Old Drafts</h1>
        <p className="mt-1 text-sm text-muted-foreground">Imported and sample drafts that were never published. Review them, then delete the outdated ones. Your own newsroom drafts are not listed here.</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input value={f.q} onChange={(e) => set("q", e.target.value)} placeholder="Search titles…" aria-label="Search titles" className={`${field} w-full pl-9`} />
        </div>
        <select value={f.source} onChange={(e) => set("source", e.target.value)} aria-label="Source" className={field}>
          <option value="all">All sources</option>
          {["रातोपाटी", "अनलाइनखबर", "सेतोपाटी", "RONB Updates"].map((s) => <option key={s} value={s}>{s}</option>)}
          <option value="sample">Sample (demo) drafts</option>
        </select>
        <select value={f.category} onChange={(e) => set("category", e.target.value)} aria-label="Category" className={field}>
          <option value="all">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name_np}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">Imported on or before
          <input type="date" value={f.before} onChange={(e) => set("before", e.target.value)} className={field} />
        </label>
      </div>

      <div className="sticky top-2 z-20 flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 shadow-card">
        <span className="mr-auto text-sm font-semibold text-foreground">{busy ?? `${total.toLocaleString("en-US")} drafts match${sel.size ? ` · ${sel.size} selected` : ""}`}</span>
        {busy && <Loader2 className="h-4 w-4 animate-spin text-accent" />}
        <button disabled={!!busy || !sel.size} onClick={deleteSelected} className="inline-flex items-center gap-1 rounded-md border border-destructive/40 px-3 py-1.5 text-sm font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-40"><Trash2 className="h-3.5 w-3.5" />Delete selected</button>
        <button disabled={!!busy || !total} onClick={deleteAllMatching} className="rounded-md bg-destructive px-3 py-1.5 text-sm font-semibold text-destructive-foreground hover:bg-destructive/90 disabled:opacity-40">Delete all {total.toLocaleString("en-US")} matching</button>
      </div>

      <div className="ok-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-secondary text-left text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="w-10 pl-4 py-3"><input type="checkbox" checked={allOnPage} aria-label="Select page" className="h-4 w-4 accent-accent"
                  onChange={() => setSel((s) => { const n = new Set(s); rows.forEach((r) => (allOnPage ? n.delete(r.id) : n.add(r.id))); return n; })} /></th>
                <th className="px-3 py-3">Title</th><th className="px-3 py-3">Source</th><th className="px-3 py-3">Category</th><th className="px-3 py-3">Imported</th><th className="px-4 py-3 text-right">Open</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading && <tr><td colSpan={6} className="p-10 text-center"><Loader2 className="mx-auto h-5 w-5 animate-spin text-accent" /></td></tr>}
              {!isLoading && !rows.length && <tr><td colSpan={6} className="p-10 text-center text-muted-foreground">No old drafts match.</td></tr>}
              {rows.map((r) => (
                <tr key={r.id} className={sel.has(r.id) ? "bg-accent-soft/60" : "hover:bg-secondary/50"}>
                  <td className="pl-4 py-3"><input type="checkbox" checked={sel.has(r.id)} aria-label={`Select ${r.title}`} className="h-4 w-4 accent-accent"
                    onChange={() => setSel((s) => { const n = new Set(s); if (n.has(r.id)) n.delete(r.id); else n.add(r.id); return n; })} /></td>
                  <td className="max-w-[420px] px-3 py-3 font-semibold text-foreground"><span className="line-clamp-2">{r.title}</span></td>
                  <td className="px-3 py-3 text-muted-foreground">{r.is_sample ? "Sample" : r.source_name ?? "—"}</td>
                  <td className="px-3 py-3 text-muted-foreground">{r.categories?.name_np ?? "—"}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-muted-foreground">{new Date(r.created_at).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</td>
                  <td className="px-4 py-3"><div className="flex justify-end gap-1">
                    <Link to={`/admin/posts/${r.id}`} className="rounded-md p-2 text-muted-foreground hover:bg-secondary hover:text-accent" title="Open in editor" aria-label="Open in editor"><Pencil className="h-4 w-4" /></Link>
                    {r.source_url && <a href={r.source_url} target="_blank" rel="noopener noreferrer" className="rounded-md p-2 text-muted-foreground hover:bg-secondary hover:text-accent" title="Original article" aria-label="Original article"><ExternalLink className="h-4 w-4" /></a>}
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {total > PAGE && (
          <div className="flex items-center justify-between border-t border-border px-4 py-3 text-sm text-muted-foreground">
            <span>{page * PAGE + 1}–{Math.min(total, page * PAGE + PAGE)} of {total.toLocaleString("en-US")}</span>
            <div className="flex gap-1">
              <button disabled={page === 0} onClick={() => setPage(page - 1)} className="rounded-md border border-border p-1.5 disabled:opacity-40" aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></button>
              <button disabled={(page + 1) * PAGE >= total} onClick={() => setPage(page + 1)} className="rounded-md border border-border p-1.5 disabled:opacity-40" aria-label="Next page"><ChevronRight className="h-4 w-4" /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOldDrafts;
