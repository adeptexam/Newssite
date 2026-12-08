import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, Eye, EyeOff, GripVertical, Loader2, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useCategories } from "@/hooks/useNews";
import { useHomepageSections } from "@/hooks/useHomepageSections";
import { Button } from "@/components/ui/button";
import { SECTION_LAYOUT_META, LAYOUT_GROUPS } from "@/components/CategorySection";
import LayoutPreview, { LayoutThumb } from "@/components/admin/LayoutPreview";

const LAYOUTS = SECTION_LAYOUT_META;

type Row = { key: string; id?: string | undefined; category_id: string; title: string; layout_type: string; post_limit: number; is_active: boolean };

/** Homepage section order: loads what's live, drag to reorder, then Save. */
const AdminHomepage = () => {
  const qc = useQueryClient();
  const { data: cats = [], isLoading: catsLoading } = useCategories();
  const { data: sections = [], isLoading } = useHomepageSections();
  const [rows, setRows] = useState<Row[]>([]);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const [newCat, setNewCat] = useState("");
  const [pos, setPos] = useState("end");
  const [preview, setPreview] = useState<Row | null>(null);

  const usingDefaults = !sections.length;

  const load = () => {
    if (sections.length) {
      setRows(sections.map((s) => ({ key: s.id, id: s.id, category_id: s.category_id, title: s.title ?? "", layout_type: s.layout_type, post_limit: s.post_limit, is_active: s.is_active })));
    } else {
      // Same order the homepage uses when nothing is configured.
      setRows(cats.map((c, i) => ({ key: c.id, category_id: c.id, title: "", layout_type: i === 1 ? "mixed" : "grid", post_limit: 8, is_active: true })));
    }
    setDirty(false);
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (!isLoading && !catsLoading) load(); }, [isLoading, catsLoading, sections, cats.length]);

  const catName = (id: string) => cats.find((c) => c.id === id)?.name_np ?? "—";
  const unused = useMemo(() => cats.filter((c) => !rows.some((r) => r.category_id === c.id)), [cats, rows]);

  const update = (next: Row[]) => { setRows(next); setDirty(true); };
  const patch = (i: number, p: Partial<Row>) => update(rows.map((r, j) => (j === i ? { ...r, ...p } : r)));
  const moveTo = (from: number, to: number) => {
    if (from === to || to < 0 || to >= rows.length) return;
    const next = [...rows];
    const [it] = next.splice(from, 1);
    if (!it) return;
    next.splice(to, 0, it);
    update(next);
  };

  const add = () => {
    if (!newCat) return;
    const row: Row = { key: `new-${newCat}`, category_id: newCat, title: "", layout_type: "grid", post_limit: 8, is_active: true };
    const at = pos === "start" ? 0 : pos === "end" ? rows.length : Number(pos) + 1;
    const next = [...rows];
    next.splice(at, 0, row);
    update(next);
    setNewCat("");
    toast.success(`Section added at position ${at + 1}. Click Save Changes to publish.`);
  };

  const save = async () => {
    setSaving(true);
    try {
      const keep = rows.filter((r) => r.id).map((r) => r.id as string);
      const removed = sections.filter((s) => !keep.includes(s.id)).map((s) => s.id);
      if (removed.length) {
        const { error } = await supabase.from("homepage_sections").delete().in("id", removed);
        if (error) throw error;
      }
      const payload = rows.map((r, i) => ({ category_id: r.category_id, title: r.title.trim() || null, layout_type: r.layout_type, post_limit: Math.min(16, Math.max(2, r.post_limit || 8)), is_active: r.is_active, sort_order: i }));
      const existing = rows.map((r, i) => (r.id ? { id: r.id, ...payload[i] } : null)).filter(Boolean) as (typeof payload[number] & { id: string })[];
      const fresh = rows.map((r, i) => (r.id ? null : payload[i])).filter(Boolean) as typeof payload;
      const results = await Promise.all([
        existing.length ? supabase.from("homepage_sections").upsert(existing) : Promise.resolve({ error: null }),
        fresh.length ? supabase.from("homepage_sections").insert(fresh) : Promise.resolve({ error: null }),
      ]);
      const err = results.find((r) => r.error)?.error;
      if (err) throw err;
      toast.success("Homepage sections saved.");
      setDirty(false);
      qc.invalidateQueries({ queryKey: ["homepage-sections"] });
    } catch {
      toast.error("Unable to save. Check your permissions.");
    } finally {
      setSaving(false);
    }
  };

  const cell = "rounded-md border border-border bg-background px-2 py-1.5 text-sm";

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">Homepage Sections</h1>
          <p className="text-sm text-muted-foreground">Drag sections to change their order on the homepage, then click Save Changes.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={load} disabled={!dirty || saving}><RotateCcw className="h-4 w-4" /> Discard</Button>
          <Button onClick={save} disabled={!dirty || saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save Changes</Button>
        </div>
      </header>

      {usingDefaults && !isLoading && (
        <p className="rounded-lg border border-accent/30 bg-accent/5 px-4 py-2.5 text-sm text-foreground">
          These are the sections currently shown by default. Reorder or edit them and save to take control of the layout.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card p-4">
        <span className="text-sm font-semibold">Add section</span>
        <select value={newCat} onChange={(e) => setNewCat(e.target.value)} className={`${cell} min-w-[180px] flex-1`} aria-label="Category">
          <option value="">Select a category…</option>
          {unused.map((c) => <option key={c.id} value={c.id}>{c.name_np}</option>)}
        </select>
        <select value={pos} onChange={(e) => setPos(e.target.value)} className={`${cell} min-w-[180px]`} aria-label="Position">
          <option value="start">At the top</option>
          {rows.map((r, i) => <option key={r.key} value={i}>After {catName(r.category_id)}</option>)}
          <option value="end">At the bottom</option>
        </select>
        <Button onClick={add} disabled={!newCat}><Plus className="h-4 w-4" /> Add</Button>
      </div>

      {(isLoading || catsLoading) && <div className="h-40 animate-pulse rounded-lg bg-muted" />}
      <ol className="space-y-2">
        {rows.map((r, i) => (
          <li key={r.key} draggable
            onDragStart={(e) => { setDrag(i); e.dataTransfer.effectAllowed = "move"; }}
            onDragOver={(e) => { e.preventDefault(); setOver(i); }}
            onDragLeave={() => setOver((o) => (o === i ? null : o))}
            onDrop={(e) => { e.preventDefault(); if (drag !== null) moveTo(drag, i); setDrag(null); setOver(null); }}
            onDragEnd={() => { setDrag(null); setOver(null); }}
            className={`flex flex-wrap items-center gap-3 rounded-lg border bg-card p-3 transition-all ${over === i && drag !== i ? "border-accent ring-2 ring-accent/30" : "border-border"} ${drag === i ? "opacity-40" : ""} ${r.is_active ? "" : "opacity-60"}`}>
            <GripVertical className="h-5 w-5 cursor-grab text-muted-foreground active:cursor-grabbing" aria-hidden />
            <span className="w-6 text-center text-xs font-bold text-muted-foreground">{i + 1}</span>
            <div className="flex flex-col">
              <button aria-label="Move up" disabled={i === 0} onClick={() => moveTo(i, i - 1)} className="disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
              <button aria-label="Move down" disabled={i === rows.length - 1} onClick={() => moveTo(i, i + 1)} className="disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
            </div>
            <span className="min-w-[110px] flex-1 font-bold">{catName(r.category_id)}{!r.id && dirty && <span className="ml-2 rounded-sm bg-accent/10 px-1.5 py-0.5 text-[10px] font-semibold text-accent">Unsaved</span>}</span>
            <input value={r.title} onChange={(e) => patch(i, { title: e.target.value })} placeholder="Custom title (optional)" className={`${cell} w-44`} />
            <LayoutThumb id={r.layout_type} />
            <select value={r.layout_type} onChange={(e) => patch(i, { layout_type: e.target.value })} className={cell} aria-label="Layout" title={LAYOUTS.find((l) => l.id === r.layout_type)?.desc}>
              {LAYOUT_GROUPS.map((g) => (
                <optgroup key={g} label={g}>
                  {LAYOUTS.filter((l) => l.group === g).map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
                </optgroup>
              ))}
            </select>
            <Button size="sm" variant="outline" onClick={() => setPreview(r)}><Eye className="h-4 w-4" /> Preview</Button>
            <label className="flex items-center gap-1 text-sm">Posts
              <input type="number" min={2} max={16} value={r.post_limit} onChange={(e) => patch(i, { post_limit: Number(e.target.value) })} className={`${cell} w-16`} />
            </label>
            <button title={r.is_active ? "Hide section" : "Show section"} aria-label={r.is_active ? "Hide" : "Show"} onClick={() => patch(i, { is_active: !r.is_active })}>
              {r.is_active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </button>
            <button title="Remove section" aria-label="Remove" className="text-destructive" onClick={() => update(rows.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></button>
          </li>
        ))}
      </ol>
      <LayoutPreview
        row={preview}
        categoryName={preview ? catName(preview.category_id) : ""}
        categorySlug={preview ? cats.find((c) => c.id === preview.category_id)?.slug : undefined}
        onClose={() => setPreview(null)}
        onApply={(layout) => { if (!preview) return; const i = rows.findIndex((x) => x.key === preview.key); if (i >= 0) patch(i, { layout_type: layout }); setPreview(null); }}
      />
    </div>
  );
};

export default AdminHomepage;
