import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, ExternalLink, Loader2, Pencil, Plus, RefreshCw, Rss, Trash2, X, XCircle } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useRefreshFeed } from "@/hooks/useReadAnalytics";
import { confirmDialog } from "@/components/ConfirmDialog";
import { testFeed } from "@/lib/news-sources.functions";
import AiKeysPanel from "@/components/admin/AiKeysPanel";
import { TableRowsSkeleton } from "@/components/Skeletons";

type ImageMode = "keep" | "ai" | "default";
type Source = { id: string; name: string; feed_url: string; site_url: string | null; category_id: string | null; is_active: boolean; image_mode: string; last_fetched_at: string | null; last_status: string | null };
type Form = { id?: string; name: string; site_url: string; feed_url: string; category_id: string; is_active: boolean; image_mode: ImageMode };
const EMPTY: Form = { name: "", site_url: "", feed_url: "", category_id: "", is_active: true, image_mode: "ai" };
const IMAGE_MODES: Record<ImageMode, string> = {
  keep: "Keep source photo (with credit)",
  ai: "New AI illustration (no watermark)",
  default: "RONB default image",
};
const field = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-hidden focus:border-accent focus:ring-2 focus:ring-accent/20";
const isUrl = (v: string) => { try { return /^https?:$/.test(new URL(v).protocol); } catch { return false; } };

/** Admin management of the RSS feeds used by the bounded automatic import. */
export default function NewsSourcesPanel() {
  const qc = useQueryClient();
  const refresh = useRefreshFeed();
  const runTest = useServerFn(testFeed);
  const [form, setForm] = useState<Form | null>(null);
  const [busy, setBusy] = useState(false);
  const [test, setTest] = useState<{ ok: boolean; message: string } | null>(null);
  const [testing, setTesting] = useState(false);
  const { data: importPause } = useQuery({
    queryKey: ["admin", "news-import-pause"],
    queryFn: async () => {
      const { data } = await supabase.from("site_settings").select("value").eq("key", "news_import_ai_pause").maybeSingle();
      if (!data?.value) return null;
      const pause = JSON.parse(data.value) as { reason?: string; until?: number };
      return pause.until && pause.until <= Date.now() ? null : pause;
    },
  });

  const { data: sources = [], isLoading } = useQuery({
    queryKey: ["admin", "news-sources-full"],
    queryFn: async () => {
      const { data, error } = await supabase.from("news_sources").select("id,name,feed_url,site_url,category_id,is_active,image_mode,last_fetched_at,last_status").order("name");
      if (error) throw error;
      return (data ?? []) as Source[];
    },
  });
  const { data: counts = {} } = useQuery({
    queryKey: ["admin", "news-source-counts", sources.map((s) => s.name).join("|")],
    enabled: sources.length > 0,
    queryFn: async () => {
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const out: Record<string, { total: number; today: number }> = {};
      await Promise.all(sources.map(async (s) => {
        const [t, d] = await Promise.all([
          supabase.from("posts").select("id", { count: "exact", head: true }).ilike("source_name", `%${s.name}%`),
          supabase.from("posts").select("id", { count: "exact", head: true }).ilike("source_name", `%${s.name}%`).gte("created_at", today.toISOString()),
        ]);
        out[s.name] = { total: t.count ?? 0, today: d.count ?? 0 };
      }));
      return out;
    },
  });
  const { data: cats = [] } = useQuery({
    queryKey: ["admin", "cats-min"],
    queryFn: async () => ((await supabase.from("categories").select("id,name,name_np").order("sort_order")).data ?? []) as Array<{ id: string; name: string; name_np: string }>,
  });
  const catName = (id: string | null) => cats.find((c) => c.id === id)?.name_np ?? "Auto";
  const reload = () => { qc.invalidateQueries({ queryKey: ["admin", "news-sources-full"] }); qc.invalidateQueries({ queryKey: ["admin", "news-source-counts"] }); qc.invalidateQueries({ queryKey: ["admin", "news-import-pause"] }); };

  const open = (s?: Source) => {
    setTest(null);
    setForm(s ? { id: s.id, name: s.name, site_url: s.site_url ?? "", feed_url: s.feed_url, category_id: s.category_id ?? "", is_active: s.is_active, image_mode: (s.image_mode as ImageMode) || "keep" } : { ...EMPTY });
  };
  const doTest = async () => {
    if (!form || !isUrl(form.feed_url)) { toast.error("Enter a valid feed link first"); return; }
    setTesting(true);
    try { setTest(await runTest({ data: { url: form.feed_url.trim() } })); }
    catch (e) { setTest({ ok: false, message: e instanceof Error ? e.message : "Test failed" }); }
    finally { setTesting(false); }
  };
  const save = async () => {
    if (!form) return;
    if (!form.name.trim()) { toast.error("Enter a source name"); return; }
    if (!isUrl(form.feed_url.trim())) { toast.error("Enter a valid feed link (https://…)"); return; }
    if (form.site_url.trim() && !isUrl(form.site_url.trim())) { toast.error("Enter a valid website link"); return; }
    setBusy(true);
    const row = { name: form.name.trim(), feed_url: form.feed_url.trim(), site_url: form.site_url.trim() || null, category_id: form.category_id || null, is_active: form.is_active, image_mode: form.image_mode };
    const { error } = form.id ? await supabase.from("news_sources").update(row).eq("id", form.id) : await supabase.from("news_sources").insert(row);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success(form.id ? "Source updated" : "Source added");
    setForm(null); reload();
  };
  const toggle = async (s: Source) => {
    const { error } = await supabase.from("news_sources").update({ is_active: !s.is_active }).eq("id", s.id);
    if (error) toast.error(error.message); else reload();
  };
  const remove = async (s: Source) => {
    if (!(await confirmDialog(`Remove ${s.name}? Existing stories stay; new stories will no longer be imported from this feed.`, { title: "Remove source", confirmLabel: "Remove", destructive: true }))) return;
    const { error } = await supabase.from("news_sources").delete().eq("id", s.id);
    if (error) toast.error(error.message); else { toast.success("Source removed"); reload(); }
  };
  const runNow = () => refresh.mutate(undefined, {
    onSuccess: (d) => { toast.success(`Import finished: ${d.inserted} new stories`); reload(); },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Import failed"),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-bold text-foreground"><Rss className="h-4 w-4 text-accent" /> News Sources</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Feeds are checked every 5 minutes. Full source text and documents are retained. When AI is unavailable, complete stories can still publish with article-based metadata.
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => open()} className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-secondary"><Plus className="h-4 w-4" /> Add source</button>
          <button onClick={runNow} disabled={refresh.isPending} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60">
            {refresh.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Fetch now
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border">
        {importPause && <div role="status" className="border-b border-border bg-secondary p-3 text-sm text-foreground">AI rewriting paused: {importPause.reason ?? "AI review required"}. Source news updates remain active.{importPause.until ? ` Next eligible AI check: ${new Date(importPause.until).toLocaleString()}.` : " Resolve the AI issue before resuming AI rewriting."}</div>}
        <table className="w-full min-w-[900px] text-sm">
          <thead className="bg-secondary text-left text-xs uppercase text-muted-foreground">
            <tr><th className="px-3 py-2">Source</th><th className="px-3 py-2">Category</th><th className="px-3 py-2">Photos</th><th className="px-3 py-2 text-right">Today / Total</th><th className="px-3 py-2">Last check</th><th className="px-3 py-2">Active</th><th className="px-3 py-2" /></tr>
          </thead>
          <tbody>
            {isLoading && <TableRowsSkeleton cols={7} />}
            {!isLoading && !sources.length && <tr><td colSpan={7} className="px-3 py-6 text-center text-muted-foreground">No sources yet. Add one to start importing news.</td></tr>}
            {sources.map((s) => (
              <tr key={s.id} className="border-t border-border align-top">
                <td className="px-3 py-2.5">
                  <p className="font-semibold text-foreground">{s.name}</p>
                  <div className="mt-0.5 flex flex-wrap gap-x-3 text-xs">
                    {s.site_url && <a href={s.site_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent hover:underline">Website <ExternalLink className="h-3 w-3" /></a>}
                    <a href={s.feed_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-muted-foreground hover:text-accent" title={s.feed_url}>Feed <ExternalLink className="h-3 w-3" /></a>
                  </div>
                </td>
                <td className="px-3 py-2.5 text-muted-foreground">{catName(s.category_id)}</td>
                <td className="px-3 py-2.5 text-xs text-muted-foreground">{IMAGE_MODES[(s.image_mode as ImageMode) || "keep"]}</td>
                <td className="px-3 py-2.5 text-right tabular-nums">{counts[s.name]?.today ?? "–"} / {counts[s.name]?.total ?? "–"}</td>
                <td className="px-3 py-2.5 text-xs">
                  <p className="whitespace-nowrap text-muted-foreground">{s.last_fetched_at ? new Date(s.last_fetched_at).toLocaleString() : "Never"}</p>
                  <p className={s.last_status?.startsWith("error") ? "text-destructive" : "text-muted-foreground"}>{s.last_status ?? "—"}</p>
                </td>
                <td className="px-3 py-2.5">
                  <button role="switch" aria-checked={s.is_active} aria-label={`Toggle ${s.name}`} onClick={() => toggle(s)}
                    className={`relative h-6 w-11 rounded-full transition ${s.is_active ? "bg-accent" : "bg-muted"}`}>
                    <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-background shadow transition ${s.is_active ? "left-5" : "left-0.5"}`} />
                  </button>
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-right">
                  <button onClick={() => open(s)} aria-label={`Edit ${s.name}`} className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-accent"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => remove(s)} aria-label={`Remove ${s.name}`} className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {form && (
        <div className="fixed inset-0 z-50 flex justify-end bg-foreground/30" onClick={() => setForm(null)}>
          <aside role="dialog" aria-label={form.id ? "Edit source" : "Add source"} onClick={(e) => e.stopPropagation()} className="flex h-full w-full max-w-md flex-col bg-card shadow-xl">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h3 className="font-bold text-foreground">{form.id ? "Edit source" : "Add source"}</h3>
              <button onClick={() => setForm(null)} aria-label="Close" className="rounded p-1.5 hover:bg-secondary"><X className="h-4 w-4" /></button>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              <label className="block text-sm font-medium">Name<input className={`${field} mt-1`} value={form.name} placeholder="कान्तिपुर" onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
              <label className="block text-sm font-medium">Website link<input className={`${field} mt-1`} value={form.site_url} placeholder="https://ekantipur.com" onChange={(e) => setForm({ ...form, site_url: e.target.value })} /></label>
              <div>
                <label className="block text-sm font-medium">Feed (RSS) link<input className={`${field} mt-1`} value={form.feed_url} placeholder="https://ekantipur.com/rss" onChange={(e) => { setForm({ ...form, feed_url: e.target.value }); setTest(null); }} /></label>
                <button onClick={doTest} disabled={testing} className="mt-2 inline-flex items-center gap-2 rounded-md border border-border px-3 py-1.5 text-xs font-semibold hover:bg-secondary disabled:opacity-60">
                  {testing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />} Test feed
                </button>
                {test && <p className={`mt-2 flex items-start gap-1.5 text-xs ${test.ok ? "text-accent" : "text-destructive"}`}>{test.ok ? <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" /> : <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />}{test.message}</p>}
              </div>
              <label className="block text-sm font-medium">Default category
                <select className={`${field} mt-1`} value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
                  <option value="">Auto (from the feed)</option>
                  {cats.map((c) => <option key={c.id} value={c.id}>{c.name_np || c.name}</option>)}
                </select>
              </label>
              <fieldset>
                <legend className="text-sm font-medium">Featured photo</legend>
                <p className="text-xs text-muted-foreground">For outlets that stamp their logo on photos, use a new AI illustration instead of their photo.</p>
                <div className="mt-2 space-y-1.5">
                  {(Object.keys(IMAGE_MODES) as ImageMode[]).map((m) => (
                    <label key={m} className="flex items-center gap-2 text-sm"><input type="radio" name="image_mode" checked={form.image_mode === m} onChange={() => setForm({ ...form, image_mode: m })} className="accent-accent" />{IMAGE_MODES[m]}</label>
                  ))}
                </div>
              </fieldset>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="h-4 w-4 accent-accent" /> Import from this source</label>
            </div>
            <div className="flex justify-end gap-2 border-t border-border px-5 py-3">
              <button onClick={() => setForm(null)} className="rounded-lg px-4 py-2 text-sm hover:bg-secondary">Cancel</button>
              <button onClick={save} disabled={busy} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60">{busy && <Loader2 className="h-4 w-4 animate-spin" />}{form.id ? "Save changes" : "Add source"}</button>
            </div>
          </aside>
        </div>
      )}
      <AiKeysPanel />
    </div>
  );
}
