import { TableRowsSkeleton } from "@/components/Skeletons";
import { confirmDialog } from "@/components/ConfirmDialog";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ExternalLink, Loader2, Plus, RotateCcw, Save, Search, Trash2 } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import RichTextEditor from "@/components/RichTextEditor";
import { Button } from "@/components/ui/button";
import { STATIC_DEFAULTS, STATIC_PAGE_SLUGS, type StaticSlug } from "@/lib/staticPages";
import { pagePath, PAGE_STATUSES, slugifyPage, type PageStatus } from "@/lib/pages";
import FeaturedImageField from "@/components/admin/FeaturedImageField";
import { useAuth } from "@/hooks/useAuth";

const field = "w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-hidden focus:border-accent focus:ring-2 focus:ring-accent/20";
const fmt = (d?: string | null | undefined) => (d ? new Date(d).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "—");
const isStatic = (slug: string) => (STATIC_PAGE_SLUGS as readonly string[]).includes(slug);

type Row = { id?: string | undefined; slug: string; title: string; content: string; seo_description: string | null; featured_image: string | null; status: string; scheduled_at: string | null; updated_at: string | null; saved: boolean; view_count?: number | undefined; manual_views?: number | undefined };
type Form = { slug: string; title: string; content: string; seo_description: string; featured_image: string; status: PageStatus; scheduled_at: string; manual_views: number };
const TABS: { key: "all" | PageStatus; label: string }[] = [
  { key: "all", label: "All" }, { key: "pending", label: "Pending Review" }, { key: "published", label: "Published" },
  { key: "scheduled", label: "Scheduled" }, { key: "draft", label: "Draft" }, { key: "trash", label: "Trash" },
];
const badge: Record<string, string> = { published: "bg-accent/10 text-accent", scheduled: "bg-secondary text-primary", pending: "bg-secondary text-foreground", draft: "bg-muted text-muted-foreground", trash: "bg-destructive/10 text-destructive" };
const toLocalInput = (iso: string | null) => (iso ? new Date(new Date(iso).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "");

/** WordPress-style Pages: status tabs, search, bulk actions and a full editor with a Publish box. */
const AdminPages = () => {
  const qc = useQueryClient();
  const { isAdmin, can } = useAuth();
  const canEditFooter = isAdmin || can("settings.edit") || can("settings.manage");
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [form, setForm] = useState<Form>({ slug: "", title: "", content: "", seo_description: "", featured_image: "", status: "draft", scheduled_at: "", manual_views: 0 });
  const [imageBusy, setImageBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("all");
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  const { data: saved = [], isLoading } = useQuery({
    queryKey: ["admin", "site-pages"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_pages").select("*").order("updated_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  // Standard pages always appear, even before the newsroom has saved its own text.
  const rows: Row[] = useMemo(() => {
    const list: Row[] = saved.map((r) => ({ ...r, saved: true }));
    STATIC_PAGE_SLUGS.forEach((s) => {
      if (!list.some((r) => r.slug === s)) list.push({ slug: s, title: STATIC_DEFAULTS[s].title, content: STATIC_DEFAULTS[s].content, seo_description: STATIC_DEFAULTS[s].description, featured_image: null, status: "published", scheduled_at: null, updated_at: null, saved: false });
    });
    return list;
  }, [saved]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: 0 };
    rows.forEach((r) => { c[r.status] = (c[r.status] ?? 0) + 1; if (r.status !== "trash") c["all"] = (c["all"] ?? 0) + 1; });
    return c;
  }, [rows]);
  const visible = rows
    .filter((r) => (tab === "all" ? r.status !== "trash" : r.status === tab))
    .filter((r) => !q.trim() || `${r.title} ${r.slug}`.toLowerCase().includes(q.trim().toLowerCase()));

  const open = (r: Row | "new") => {
    setEditing(r);
    setForm(r === "new"
      ? { slug: "", title: "", content: "", seo_description: "", featured_image: "", status: "draft", scheduled_at: "", manual_views: 0 }
      : { slug: r.slug, title: r.title, content: r.content, seo_description: r.seo_description ?? "", featured_image: r.featured_image ?? "", status: (r.status as PageStatus) || "published", scheduled_at: toLocalInput(r.scheduled_at), manual_views: r.manual_views ?? 0 });
    setDirty(false);
  };
  useEffect(() => { setSelected([]); }, [tab]);

  const set = (patch: Partial<Form>) => { setForm((f) => ({ ...f, ...patch })); setDirty(true); };
  const refresh = () => { qc.invalidateQueries({ queryKey: ["admin", "site-pages"] }); qc.invalidateQueries({ queryKey: ["site-page"] }); qc.invalidateQueries({ queryKey: ["site-pages-public"] }); };

  const save = async (statusOverride?: PageStatus) => {
    const status = statusOverride ?? form.status;
    const slug = slugifyPage(form.slug || form.title);
    if (!form.title.trim()) { toast.error("A title is required."); return; }
    if (!slug) { toast.error("Add a web address (slug) using English letters or numbers."); return; }
    if (status === "scheduled" && !form.scheduled_at) { toast.error("Choose a date and time to schedule this page."); return; }
    const isNew = editing === "new";
    if (isNew && rows.some((r) => r.slug === slug)) { toast.error("Another page already uses this address."); return; }
    setSaving(true);
    const { data: u } = await supabase.auth.getUser();
    const payload = { slug, title: form.title.trim(), content: form.content, seo_description: form.seo_description, featured_image: form.featured_image, status, scheduled_at: status === "scheduled" ? new Date(form.scheduled_at).toISOString() : null, manual_views: Math.max(0, Math.floor(form.manual_views || 0)), updated_at: new Date().toISOString() };
    const current = editing !== "new" ? editing : null;
    const { error } = current?.id
      ? await supabase.from("site_pages").update(payload).eq("id", current.id)
      : await supabase.from("site_pages").insert({ ...payload, author_id: u.user?.id ?? null });
    setSaving(false);
    if (error) { toast.error(error.message.includes("duplicate") ? "Another page already uses this address." : "Unable to save. Check your permissions."); return; }
    toast.success(status === "published" ? "Page published." : "Page saved.");
    setDirty(false); refresh(); setEditing(null);
  };

  const setStatus = async (targets: Row[], status: PageStatus) => {
    for (const r of targets) {
      const { error } = r.id
        ? await supabase.from("site_pages").update({ status, updated_at: new Date().toISOString() }).eq("id", r.id)
        : await supabase.from("site_pages").insert({ slug: r.slug, title: r.title, content: r.content, seo_description: r.seo_description, status });
      if (error) { toast.error("Unable to update some pages."); break; }
    }
    toast.success(`${targets.length} page${targets.length > 1 ? "s" : ""} updated.`);
    setSelected([]); refresh();
  };

  const deleteForever = async (targets: Row[]) => {
    const custom = targets.filter((r) => r.id && !isStatic(r.slug));
    if (!custom.length) { toast.error("Standard pages can't be deleted — move them to Draft instead."); return; }
    if (!await confirmDialog(`Permanently delete ${custom.length} page(s)? This can't be undone.`, { title: "Delete permanently?", confirmLabel: "Delete", destructive: true })) return;
    const { error } = await supabase.from("site_pages").delete().in("id", custom.map((r) => r.id!));
    if (error) { toast.error("Unable to delete."); return; }
    toast.success("Deleted."); setSelected([]); refresh();
  };

  if (!editing) {
    const chosen = visible.filter((r) => selected.includes(r.slug));
    return (
      <div className="space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-foreground">Pages</h1>
            <p className="text-sm text-muted-foreground">Create and manage site pages. Add them to menus from Settings → Header, Footer & Menus.</p>
          </div>
          <Button onClick={() => open("new")}><Plus className="h-4 w-4" /> Add New Page</Button>
        </header>

        {canEditFooter && (
          <div className="rounded-lg border border-border bg-secondary/50 p-4 text-sm text-foreground">
            Social links and the footer copyright line are edited in <a href="/admin/settings" className="font-semibold text-accent underline">Settings → Social Media</a>.
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav className="flex flex-wrap gap-1 text-sm" aria-label="Page status">
            {TABS.map((t) => (
              <button key={t.key} onClick={() => setTab(t.key)} className={`rounded-md px-3 py-1.5 font-semibold ${tab === t.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"}`}>
                {t.label} <span className="opacity-70">({counts[t.key] ?? 0})</span>
              </button>
            ))}
          </nav>
          <label className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search pages" aria-label="Search pages" className={`${field} pl-9`} />
          </label>
        </div>

        {chosen.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-secondary/50 px-3 py-2 text-sm">
            <b>{chosen.length} selected</b>
            {tab === "trash" ? (
              <>
                <Button size="sm" variant="outline" onClick={() => setStatus(chosen, "draft")}><RotateCcw className="h-3.5 w-3.5" /> Restore</Button>
                <Button size="sm" variant="destructive" onClick={() => deleteForever(chosen)}><Trash2 className="h-3.5 w-3.5" /> Delete Permanently</Button>
              </>
            ) : (
              <>
                <Button size="sm" onClick={() => setStatus(chosen, "published")}>Publish</Button>
                <Button size="sm" variant="outline" onClick={() => setStatus(chosen, "draft")}>Move to Draft</Button>
                <Button size="sm" variant="outline" onClick={() => setStatus(chosen, "trash")}><Trash2 className="h-3.5 w-3.5" /> Move to Trash</Button>
              </>
            )}
          </div>
        )}

        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-secondary/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="w-10 px-4 py-3"><input type="checkbox" aria-label="Select all" checked={visible.length > 0 && chosen.length === visible.length} onChange={(e) => setSelected(e.target.checked ? visible.map((r) => r.slug) : [])} /></th>
                <th className="px-4 py-3">Title</th><th className="px-4 py-3">Address</th><th className="px-4 py-3 text-right">Real Views</th><th className="px-4 py-3 text-right">Manual Views</th><th className="px-4 py-3 text-right">Total Views</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Date</th><th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading && <TableRowsSkeleton cols={9} />}
              {!isLoading && visible.length === 0 && <tr><td colSpan={9} className="px-4 py-10 text-center text-muted-foreground">No pages found.</td></tr>}
              {!isLoading && visible.map((r) => (
                <tr key={r.slug} className="hover:bg-muted/40">
                  <td className="px-4 py-3"><input type="checkbox" aria-label={`Select ${r.title}`} checked={selected.includes(r.slug)} onChange={(e) => setSelected((s) => e.target.checked ? [...s, r.slug] : s.filter((x) => x !== r.slug))} /></td>
                  <td className="px-4 py-3">
                    <Button variant="link" className="h-auto p-0 font-bold" onClick={() => open(r)}>{r.title}</Button>
                    {isStatic(r.slug) && <span className="ml-2 text-xs text-muted-foreground">Standard page</span>}
                    {!r.saved && <span className="ml-2 text-xs text-muted-foreground">· Default text</span>}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{pagePath(r.slug)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{(r.view_count ?? 0).toLocaleString()}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">{(r.manual_views ?? 0).toLocaleString()}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">{((r.view_count ?? 0) + (r.manual_views ?? 0)).toLocaleString()}</td>
                  <td className="px-4 py-3"><span className={`rounded-sm px-2 py-0.5 text-xs font-semibold ${badge[r.status] ?? badge["draft"]}`}>{TABS.find((t) => t.key === r.status)?.label ?? r.status}</span></td>
                  <td className="px-4 py-3 text-muted-foreground">{r.status === "scheduled" ? fmt(r.scheduled_at) : fmt(r.updated_at)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      {r.status === "trash" ? (
                        <>
                          <Button variant="ghost" size="sm" onClick={() => setStatus([r], "draft")}>Restore</Button>
                          {!isStatic(r.slug) && <Button variant="ghost" size="sm" className="text-destructive" onClick={() => deleteForever([r])}>Delete</Button>}
                        </>
                      ) : (
                        <>
                          <Button asChild variant="ghost" size="sm"><Link to={pagePath(r.slug)} target="_blank">View</Link></Button>
                          <Button variant="outline" size="sm" onClick={() => open(r)}>Edit</Button>
                          <Button variant="ghost" size="sm" aria-label={`Trash ${r.title}`} className="text-destructive" onClick={() => setStatus([r], "trash")}><Trash2 className="h-3.5 w-3.5" /></Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  const staticPage = editing !== "new" && isStatic(editing.slug);
  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center gap-3">
        <button onClick={async () => { if (!dirty || await confirmDialog("Your edits on this page haven't been saved. Leave without saving?", { title: "Discard unsaved changes?", confirmLabel: "Discard changes", cancelLabel: "Keep editing", destructive: true })) setEditing(null); }} className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-primary">
          <ArrowLeft className="h-4 w-4" /> All Pages
        </button>
        <h1 className="text-2xl font-extrabold text-foreground">{editing === "new" ? "Add New Page" : "Edit Page"}</h1>
      </header>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-4">
          <input aria-label="Page title" className={`${field} py-3 text-lg font-bold`} value={form.title} onChange={(e) => set({ title: e.target.value })} maxLength={120} placeholder="Add title" />
          <label className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            Address: <span>{window.location.origin}{staticPage ? "/" : "/page/"}</span>
            <input aria-label="Page address" disabled={staticPage} value={form.slug} onChange={(e) => set({ slug: e.target.value })} onBlur={() => set({ slug: slugifyPage(form.slug || form.title) })} placeholder="page-address" className={`${field} h-8 w-56 py-1 text-xs disabled:opacity-60`} />
          </label>
          <RichTextEditor key={editing === "new" ? "new" : editing.slug} label="Page Content" value={form.content} onChange={(content) => set({ content })} />
        </div>
        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <section className="rounded-lg border border-border bg-card">
            <h2 className="border-b border-border px-4 py-2.5 text-sm font-bold">Publish</h2>
            <div className="space-y-3 px-4 py-3 text-sm">
              <label className="block"><span className="mb-1 block text-xs font-semibold text-muted-foreground">Status</span>
                <select className={field} value={form.status} onChange={(e) => set({ status: e.target.value as PageStatus })}>
                  {PAGE_STATUSES.filter((s) => s !== "trash").map((s) => <option key={s} value={s}>{TABS.find((t) => t.key === s)?.label}</option>)}
                </select>
              </label>
              {form.status === "scheduled" && (
                <label className="block"><span className="mb-1 block text-xs font-semibold text-muted-foreground">Publish on</span>
                  <input type="datetime-local" className={field} value={form.scheduled_at} onChange={(e) => set({ scheduled_at: e.target.value })} />
                </label>
              )}
              <label className="block"><span className="mb-1 block text-xs font-semibold text-muted-foreground">Manual Views</span>
                <input type="number" min={0} className={field} value={form.manual_views} onChange={(e) => set({ manual_views: Number(e.target.value) || 0 })} />
                <span className="mt-1 block text-xs text-muted-foreground">Real views: {editing !== "new" ? (editing.view_count ?? 0).toLocaleString() : 0} · Total: {((editing !== "new" ? editing.view_count ?? 0 : 0) + (form.manual_views || 0)).toLocaleString()}</span>
              </label>
              {editing !== "new" && <p className="text-xs text-muted-foreground">Last updated: {fmt(editing.updated_at)}</p>}
              {dirty && <p className="text-xs font-semibold text-accent">You have unsaved changes.</p>}
              <div className="flex flex-wrap gap-2">
                {editing !== "new" && <Button asChild variant="outline" size="sm"><Link to={pagePath(editing.slug)} target="_blank"><ExternalLink className="h-3.5 w-3.5" /> View</Link></Button>}
                {staticPage && <Button variant="ghost" size="sm" onClick={async () => { if (typeof editing === "object" && await confirmDialog("Replace the editor content with the original default text? Save to apply.")) { const d = STATIC_DEFAULTS[editing.slug as StaticSlug]; set({ title: d.title, seo_description: d.description, content: d.content }); } }}><RotateCcw className="h-3.5 w-3.5" /> Reset</Button>}
              </div>
            </div>
            <div className="flex justify-between gap-2 border-t border-border bg-secondary/40 px-4 py-3">
              <Button variant="outline" size="sm" onClick={() => save("draft")} disabled={saving || imageBusy}>Save Draft</Button>
              <Button size="sm" onClick={() => save(form.status === "draft" ? "published" : form.status)} disabled={saving || imageBusy}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} {form.status === "scheduled" ? "Schedule" : form.status === "pending" ? "Submit for Review" : "Publish"}</Button>
            </div>
          </section>
          <section className="rounded-lg border border-border bg-card p-4"><h2 className="mb-3 text-sm font-bold">Featured Image</h2><FeaturedImageField value={form.featured_image} onChange={(featured_image) => set({ featured_image })} onBusyChange={setImageBusy} /></section>
          <section className="rounded-lg border border-border bg-card">
            <h2 className="border-b border-border px-4 py-2.5 text-sm font-bold">Search Engine Description</h2>
            <div className="space-y-1 px-4 py-3">
              <textarea className={field} rows={4} value={form.seo_description} onChange={(e) => set({ seo_description: e.target.value })} maxLength={300} />
              <p className="text-right text-xs text-muted-foreground">{form.seo_description.length}/300</p>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default AdminPages;
