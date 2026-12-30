import { confirmDialog } from "@/components/ConfirmDialog";
import { Fragment, useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Loader2, GripVertical, ChevronUp, ChevronDown, ExternalLink, X, FolderPlus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAllCategories, useCategoryTree } from "@/hooks/useNews";
import { toast } from "sonner";
import type { Category } from "@/lib/news";
import { categorySlug } from "@/lib/categoryWorkflow";

type Draft = {
  id?: string | undefined;
  name: string;
  name_np: string;
  slug: string;
  color: string;
  parent_id: string | null;
  sort_order: number;
};

const emptyDraft = (parent_id: string | null = null): Draft => ({
  name: "",
  name_np: "",
  slug: "",
  color: "#2260bf",
  parent_id,
  sort_order: 0,
});

const slugify = categorySlug;

const AdminCategories = () => {
  const { data: tree = [], isLoading } = useCategoryTree();
  const { data: all = [] } = useAllCategories();
  // Lightweight: only category ids, not full story bodies.
  const { data: counts = {} } = useQuery({
    queryKey: ["admin", "category-counts"],
    queryFn: async () => {
      const { data, error } = await supabase.from("posts").select("category_id");
      if (error) throw error;
      const m: Record<string, number> = {};
      for (const r of data ?? []) if (r.category_id) m[r.category_id] = (m[r.category_id] ?? 0) + 1;
      return m;
    },
    staleTime: 60_000,
  });
  const qc = useQueryClient();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);

  const parents = all.filter((c) => !c.parent_id);
  const countFor = (id: string) => counts[id] ?? 0;

  // On small screens bring the form into view; on desktop it is sticky beside the list.
  const draftId = draft?.id ?? null;
  const hasDraft = draft !== null;
  useEffect(() => {
    if (hasDraft && window.innerWidth < 1024) {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [draftId, hasDraft]);

  const openEdit = (c: Category) =>
    setDraft({
      id: c.id,
      name: c.name,
      name_np: c.name_np,
      slug: c.slug,
      color: c.color || "#2260bf",
      parent_id: c.parent_id ?? null,
      sort_order: c.sort_order ?? 0,
    });

  const siblingsOf = (parentId: string | null): Category[] =>
    parentId ? tree.find((p) => p.id === parentId)?.children ?? [] : tree;

  const persistOrder = async (list: Category[], parentId: string | null) => {
    // Optimistic: update the cached list instantly, then save only rows that changed.
    const prev = qc.getQueryData<Category[]>(["categories"]) ?? [];
    const changes = list
      .map((c, i) => ({ c, sort_order: i + 1 }))
      .filter(({ c, sort_order }) => c.sort_order !== sort_order || (c.parent_id ?? null) !== parentId);
    if (!changes.length) return;
    const patch = new Map(changes.map(({ c, sort_order }) => [c.id, sort_order]));
    qc.setQueryData<Category[]>(["categories"], (old = []) =>
      old
        .map((c) => (patch.has(c.id) ? { ...c, sort_order: patch.get(c.id)!, parent_id: parentId } : c))
        .sort((a, b) => a.sort_order - b.sort_order),
    );
    setReordering(true);
    const results = await Promise.all(
      changes.map(({ c, sort_order }) =>
        supabase.from("categories").update({ sort_order, parent_id: parentId }).eq("id", c.id),
      ),
    );
    setReordering(false);
    const err = results.find((r) => r.error)?.error;
    if (err) {
      qc.setQueryData(["categories"], prev);
      toast.error(err.message);
      qc.invalidateQueries({ queryKey: ["categories"] });
    } else toast.success("Order saved.");
  };

  const move = (c: Category, dir: -1 | 1) => {
    const list = [...siblingsOf(c.parent_id ?? null)];
    const i = list.findIndex((x) => x.id === c.id);
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j]!, list[i]!];
    persistOrder(list, c.parent_id ?? null);
  };

  const handleDrop = (target: Category) => {
    const dragged = all.find((c) => c.id === dragId);
    setDragId(null);
    setOverId(null);
    if (!dragged || dragged.id === target.id) return;
    const draggedHasChildren = tree.find((p) => p.id === dragged.id)?.children.length;
    const newParent = target.parent_id ?? null;
    if (newParent && draggedHasChildren) {
      toast.error("A parent category with subcategories cannot be moved inside another category.");
      return;
    }
    const list = siblingsOf(newParent).filter((c) => c.id !== dragged.id);
    const idx = list.findIndex((c) => c.id === target.id);
    list.splice(idx, 0, dragged);
    persistOrder(list, newParent);
  };

  const save = async () => {
    if (!draft) return;
    const payload = {
      name: draft.name.trim() || draft.name_np.trim(),
      name_np: draft.name_np.trim() || draft.name.trim(),
      slug: slugify(draft.slug || draft.name || draft.name_np),
      color: draft.color,
      parent_id: draft.parent_id,
      sort_order: draft.id ? Number(draft.sort_order) || 0 : siblingsOf(draft.parent_id).length + 1,
    };
    if (!payload.name || !payload.slug) {
      toast.error("Name and slug are required.");
      return;
    }
    if (draft.parent_id && tree.some((c) => c.id === draft.id && c.children.length > 0)) {
      toast.error("Move this category's subcategories first before changing it to a subcategory.");
      return;
    }
    setSaving(true);
    const { error } = draft.id
      ? await supabase.from("categories").update(payload).eq("id", draft.id)
      : await supabase.from("categories").insert(payload);
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Category saved.");
    setDraft(null);
    qc.invalidateQueries({ queryKey: ["categories"] });
  };

  const remove = async (c: Category) => {
    if (!await confirmDialog(`"${c.name_np}" Delete permanently?`)) return;
    const { error } = await supabase.from("categories").delete().eq("id", c.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Category deleted.");
    if (draft?.id === c.id) setDraft(null);
    qc.invalidateQueries({ queryKey: ["categories"] });
  };

  const Row = ({ c, child, index, total }: { c: Category; child?: boolean | undefined; index: number; total: number }) => {
    const selected = draft?.id === c.id;
    return (
      <div
        draggable
        onDragStart={(e) => {
          setDragId(c.id);
          e.dataTransfer.effectAllowed = "move";
        }}
        onDragEnd={() => {
          setDragId(null);
          setOverId(null);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (overId !== c.id) setOverId(c.id);
        }}
        onDrop={(e) => {
          e.preventDefault();
          handleDrop(c);
        }}
        className={`group flex items-center gap-2 sm:gap-3 rounded-lg border px-2 sm:px-3 py-2.5 transition-all ${
          child ? "ml-6 sm:ml-10" : ""
        } ${selected ? "border-accent bg-accent/10 ring-1 ring-accent" : "border-border bg-card hover:border-accent/50"} ${
          dragId === c.id ? "opacity-40" : ""
        } ${overId === c.id && dragId !== c.id ? "border-t-4 border-t-accent" : ""}`}
      >
        <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab active:cursor-grabbing shrink-0 hidden sm:block" />
        <span className="w-3 h-3 rounded-full shrink-0" style={{ background: c.color || "#2260bf" }} />
        <button onClick={() => openEdit(c)} className="flex-1 min-w-0 text-left">
          <p className={`text-sm truncate ${child ? "font-medium" : "font-bold"} text-foreground`}>{c.name_np}</p>
          <p className="text-xs text-muted-foreground truncate">
            {c.name} · /{c.slug}
          </p>
        </button>
        <span className="hidden md:inline text-xs text-muted-foreground whitespace-nowrap rounded-full bg-secondary px-2 py-0.5">
          {countFor(c.id)} Posts
        </span>
        <div className="flex items-center">
          <button onClick={() => move(c, -1)} disabled={index === 0 || reordering} className="p-1.5 rounded-sm hover:bg-secondary text-muted-foreground disabled:opacity-30" aria-label="Move up">
            <ChevronUp className="w-4 h-4" />
          </button>
          <button onClick={() => move(c, 1)} disabled={index === total - 1 || reordering} className="p-1.5 rounded-sm hover:bg-secondary text-muted-foreground disabled:opacity-30" aria-label="Move down">
            <ChevronDown className="w-4 h-4" />
          </button>
          {!child && (
            <button onClick={() => setDraft(emptyDraft(c.id))} className="p-1.5 rounded-sm hover:bg-secondary text-muted-foreground" aria-label="Add subcategory" title="Add subcategory">
              <FolderPlus className="w-4 h-4" />
            </button>
          )}
          <a href={`/category/${c.slug}`} target="_blank" rel="noreferrer" className="hidden sm:inline-flex p-1.5 rounded-sm hover:bg-secondary text-muted-foreground" aria-label="View on site">
            <ExternalLink className="w-4 h-4" />
          </a>
          <button onClick={() => openEdit(c)} className="p-1.5 rounded-sm hover:bg-secondary text-muted-foreground" aria-label="Edit">
            <Pencil className="w-4 h-4" />
          </button>
          <button onClick={() => remove(c)} className="p-1.5 rounded-sm hover:bg-destructive/10 text-destructive" aria-label="Remove">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  };

  const input = "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">Categories ({all.length})</h1>
          <p className="text-sm text-muted-foreground">Reorder categories by dragging or using the arrow controls. Select a category to edit it.</p>
        </div>
        <button
          onClick={() => setDraft(emptyDraft())}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent text-accent-foreground font-semibold hover:bg-accent/90 transition-colors"
        >
          <Plus className="w-4 h-4" /> Add New Category
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] items-start">
        <div className="order-2 lg:order-1 min-w-0 ok-surface p-3 sm:p-4 space-y-2">
          {reordering && (
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="w-3 h-3 animate-spin" /> Saving order…
            </p>
          )}
          {isLoading &&
            Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-14 rounded-lg bg-secondary animate-pulse" />)}
          {tree.map((parent, pi) => (
            <div key={parent.id} className="space-y-2 pb-2">
              {Row({ c: parent, index: pi, total: tree.length })}
              {parent.children.map((child, ci) => (
                <Fragment key={child.id}>{Row({ c: child, child: true, index: ci, total: parent.children.length })}</Fragment>
              ))}
            </div>
          ))}
        </div>

        <div ref={formRef} className="order-1 lg:order-2 min-w-0 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto scroll-mt-20">
          {draft ? (
            <div className="ok-surface p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-foreground">
                  {draft.id ? `Edit: ${draft.name_np || draft.name}` : "Add New Category"}
                </h2>
                <button onClick={() => setDraft(null)} className="p-1.5 rounded-sm hover:bg-secondary text-muted-foreground" aria-label="Disabled">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <label className="block text-sm space-y-1.5">
                <span className="font-medium text-foreground">Name (Nepali)</span>
                <input value={draft.name_np} onChange={(e) => setDraft({ ...draft, name_np: e.target.value })} className={input} />
              </label>
              <label className="block text-sm space-y-1.5">
                <span className="font-medium text-foreground">Name (English)</span>
                <input
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value, slug: draft.id ? draft.slug : slugify(e.target.value) })}
                  className={input}
                />
              </label>
              <label className="block text-sm space-y-1.5">
                <span className="font-medium text-foreground">Slug</span>
                <input value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: slugify(e.target.value) })} className={input} />
              </label>
              <label className="block text-sm space-y-1.5">
                <span className="font-medium text-foreground">Parent Category</span>
                <select value={draft.parent_id ?? ""} onChange={(e) => setDraft({ ...draft, parent_id: e.target.value || null })} className={input}>
                  <option value="">— None —</option>
                  {parents
                    .filter((p) => p.id !== draft.id)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name_np}
                      </option>
                    ))}
                </select>
              </label>
              <label className="block text-sm space-y-1.5">
                <span className="font-medium text-foreground">Color</span>
                <div className="flex items-center gap-3">
                  <input type="color" value={draft.color} onChange={(e) => setDraft({ ...draft, color: e.target.value })} className="h-10 w-14 rounded-lg border border-border bg-background p-1" />
                  <span className="text-xs text-muted-foreground font-mono">{draft.color}</span>
                </div>
              </label>
              <div className="flex gap-3 pt-1">
                <button onClick={save} disabled={saving} className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold disabled:opacity-60">
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />} Save Changes
                </button>
                <button onClick={() => setDraft(null)} className="px-4 py-2.5 rounded-lg bg-secondary text-foreground font-semibold">
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="ok-surface p-5 text-center space-y-3 hidden lg:block">
              <p className="text-sm text-muted-foreground">Select a category to edit.</p>
              <button onClick={() => setDraft(emptyDraft())} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary text-foreground font-semibold">
                <Plus className="w-4 h-4" /> Add New Category
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminCategories;
